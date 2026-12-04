package api

import (
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"
	"vaultkey/internal/config"
	"vaultkey/internal/db"
	"vaultkey/internal/email"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/filesystem"
	"github.com/gofiber/fiber/v2/middleware/limiter"
	"github.com/gofiber/fiber/v2/middleware/recover"
)

type Server struct {
	App          *fiber.App
	DB           *db.DB
	Config       *config.Config
	Email        email.Service
	ActiveMutex  sync.Mutex
	lastActivity map[string]time.Time
	stopAutoLock chan struct{}
	auditLocks   map[string]*sync.Mutex
	auditLocksMu sync.Mutex
	// requireEmailVerification makes signup a two-step flow (code by email).
	// On outside dev mode, where the console email provider is rejected.
	requireEmailVerification bool
}

// NewServer builds the API server. The frontend is served from cfg.StaticDir
// on disk (default "web/dist", overridable via VAULTKEY_STATIC_DIR), so the
// web UI and this binary can be built and deployed fully independently.
// If StaticDir is empty, the server runs in API-only mode (no web UI routes).
func NewServer(cfg *config.Config, database *db.DB) *Server {
	fiberCfg := fiber.Config{
		DisableStartupMessage: true,
		ReadTimeout:           15 * time.Second,
		WriteTimeout:          15 * time.Second,
		IdleTimeout:           60 * time.Second,
		BodyLimit:             1 * 1024 * 1024,
	}
	if cfg.TrustedProxies != "" {
		// Behind Caddy every request arrives from the proxy's address; read the
		// client IP from X-Forwarded-For (only when the peer is a trusted proxy)
		// so rate limits, lockouts and audit entries are per real client.
		fiberCfg.EnableTrustedProxyCheck = true
		fiberCfg.TrustedProxies = splitTrimmed(cfg.TrustedProxies)
		fiberCfg.ProxyHeader = fiber.HeaderXForwardedFor
		fiberCfg.EnableIPValidation = true
	}
	app := fiber.New(fiberCfg)

	s := &Server{
		App:          app,
		DB:           database,
		Config:       cfg,
		Email:        email.NewService(cfg.Email),
		lastActivity: map[string]time.Time{},
		stopAutoLock: make(chan struct{}),
		auditLocks:   map[string]*sync.Mutex{},

		requireEmailVerification: !cfg.IsDev(),
	}

	s.setupRoutes()
	return s
}

func (s *Server) setupRoutes() {
	s.App.Use(recover.New())
	s.App.Use(s.SecurityHeadersMiddleware())
	s.App.Use(cors.New(cors.Config{
		AllowOrigins:     s.Config.AllowedOrigins,
		AllowHeaders:     "Origin, Content-Type, Accept, Authorization",
		AllowMethods:     "GET, POST, PUT, DELETE, OPTIONS",
		AllowCredentials: true,
	}))

	v1 := s.App.Group("/v1")

	authLimiter := limiter.New(limiter.Config{
		Max:        10,
		Expiration: 1 * time.Minute,
		KeyGenerator: func(c *fiber.Ctx) string {
			return c.IP()
		},
		LimitReached: func(c *fiber.Ctx) error {
			return c.Status(429).JSON(fiber.Map{
				"error": "too many requests, please slow down",
			})
		},
	})

	s.App.Get("/healthz", func(c *fiber.Ctx) error {
		if err := s.DB.Ping(); err != nil {
			return c.Status(503).JSON(fiber.Map{"status": "unhealthy"})
		}
		return c.JSON(fiber.Map{"status": "ok"})
	})

	v1.Post("/auth/signup", authLimiter, s.handleSignup)
	v1.Post("/auth/signup/resend", authLimiter, s.handleSignupResend)
	v1.Post("/auth/login", authLimiter, s.handleLogin)
	v1.Get("/auth/config", s.handleAuthConfig)
	v1.Post("/auth/forgot-password", authLimiter, s.handleForgotPassword)
	v1.Post("/auth/verify-otp", authLimiter, s.handleVerifyOTP)
	v1.Post("/auth/reset-password", authLimiter, s.handleResetPassword)
	v1.Post("/vault/unlock", authLimiter, s.handleUnlock)
	v1.Get("/invites/details", s.handleGetInviteDetails)
	v1.Post("/auth/accept-invite", authLimiter, s.handleAcceptInvite)
	v1.Get("/shares/:id", s.handleGetShare)
	v1.Post("/payments/webhook", s.handleRazorpayWebhook)

	authGroup := v1.Group("", s.AuthMiddleware())

	authGroup.Get("/vault/status", s.handleStatus)
	authGroup.Post("/vault/lock", s.handleLock)
	authGroup.Post("/auth/logout", s.handleLogout)
	authGroup.Post("/shares", s.handleCreateShare)

	authGroup.Post("/secrets", s.handleCreateSecret)
	authGroup.Get("/secrets", s.handleListSecrets)
	authGroup.Get("/secrets/values", s.handleBatchGetSecrets)
	authGroup.Get("/secrets/:key/versions", s.handleGetSecretVersions)
	authGroup.Post("/secrets/:key/rollback", s.handleRollbackSecret)
	authGroup.Get("/secrets/:key", s.handleGetSecret)
	authGroup.Put("/secrets/:key", s.handleUpdateSecret)
	authGroup.Delete("/secrets/:key", s.handleDeleteSecret)

	authGroup.Post("/api-keys", s.handleCreateAPIKey)
	authGroup.Get("/api-keys", s.handleListAPIKeys)
	authGroup.Delete("/api-keys/:id", s.handleRevokeAPIKey)

	authGroup.Get("/audit", s.handleListAudit)
	authGroup.Get("/audit/verify", s.handleVerifyAudit)
	authGroup.Get("/projects", s.handleListProjects)

	authGroup.Get("/users", s.handleListUsers)
	authGroup.Post("/users/invite", s.handleInviteUser)
	authGroup.Delete("/users/:id", s.handleDeleteUser)

	authGroup.Post("/account/password", s.handleChangePassword)

	authGroup.Get("/payments/config", s.handleGetRazorpayConfig)
	authGroup.Get("/payments/history", adminOnly, s.handleListPayments)

	authGroup.Post("/subscriptions/create", adminOnly, s.handleCreateSubscription)
	authGroup.Post("/subscriptions/verify", adminOnly, s.handleVerifySubscription)
	authGroup.Post("/subscriptions/cancel", adminOnly, s.handleCancelSubscription)

	// ── Static web UI (optional, served from disk) ──
	// Served after all API routes so /v1/* always wins. When StaticDir is
	// empty or missing on disk, the server runs in API-only mode and only
	// /v1/* + /healthz respond — pair it with the separate web container.
	if dir := strings.TrimSpace(s.Config.StaticDir); dir != "" {
		if info, err := os.Stat(dir); err == nil && info.IsDir() {
			s.App.Get("/", s.serveIndex)
			s.App.Use("/", filesystem.New(filesystem.Config{
				Root:         http.Dir(dir),
				MaxAge:       31536000,
				NotFoundFile: "index.html", // SPA fallback for client-side routes
			}))
			log.Printf("Serving web UI from disk: %s", dir)
		} else {
			log.Printf("API-only mode: static dir %q not found, web UI routes disabled", dir)
		}
	} else {
		log.Printf("API-only mode: static_dir not configured, web UI routes disabled")
	}
}

// serveIndex returns index.html from the configured static directory so the
// SPA can handle client-side routing. Always served fresh (no-cache).
func (s *Server) serveIndex(c *fiber.Ctx) error {
	c.Set("Cache-Control", "no-cache, no-store, must-revalidate")
	c.Set("Content-Type", "text/html; charset=utf-8")
	indexBytes, err := os.ReadFile(filepath.Join(s.Config.StaticDir, "index.html"))
	if err != nil {
		return c.Status(404).SendString("Web UI not deployed (API-only mode)")
	}
	return c.Send(indexBytes)
}

func splitTrimmed(list string) []string {
	var out []string
	for _, part := range strings.Split(list, ",") {
		if p := strings.TrimSpace(part); p != "" {
			out = append(out, p)
		}
	}
	return out
}
