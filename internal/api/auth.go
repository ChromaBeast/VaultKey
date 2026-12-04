package api

import (
	"vaultkey/internal/crypto"
	"vaultkey/internal/db"
	"vaultkey/internal/version"

	"github.com/gofiber/fiber/v2"
)

func (s *Server) handleLock(c *fiber.Ctx) error {
	orgID, ok := c.Locals("org_id").(string)
	if !ok || orgID == "" {
		return c.Status(400).JSON(fiber.Map{"error": "org_id context missing"})
	}

	p, _ := c.Locals("permissions").(string)
	if p != "admin" {
		return c.Status(403).JSON(fiber.Map{"error": "admin access required to lock the vault"})
	}

	// Seal first: tokens may reopen idle-locked vaults, but not sealed ones.
	if err := s.DB.SetVaultSealed(orgID, true); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "failed to seal vault"})
	}
	if crypto.Global.IsLocked(orgID) {
		return c.JSON(fiber.Map{"status": "already locked"})
	}

	crypto.Global.Lock(orgID)
	actor, _ := c.Locals("actor").(string)
	_ = s.LogAuditOrg(orgID, "LOCK", nil, nil, actor, c.IP(), c.Get("User-Agent"))

	return c.JSON(fiber.Map{"status": "locked"})
}

func (s *Server) handleStatus(c *fiber.Ctx) error {
	orgID, _ := c.Locals("org_id").(string)
	if orgID == "" {
		return c.Status(401).JSON(fiber.Map{"error": "unauthorized"})
	}

	return c.JSON(fiber.Map{
		"org_id":  orgID,
		"locked":  crypto.Global.IsLocked(orgID),
		"version": version.Version,
	})
}

// handleLogout ends the calling login session and nothing else. It does not
// lock or seal the vault, so machine tokens (CI, agent-gateway) and the
// user's other sessions keep working. Locking is a separate, explicit action
// (POST /v1/vault/lock).
func (s *Server) handleLogout(c *fiber.Ctx) error {
	orgID, _ := c.Locals("org_id").(string)
	actor, _ := c.Locals("actor").(string)
	if c.Locals("key_kind") != db.KeyKindSession {
		return c.Status(400).JSON(fiber.Map{"error": "logout is for login sessions; revoke API keys with DELETE /v1/api-keys/:id"})
	}
	if _, err := s.DB.RevokeAPIKey(orgID, actor); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "failed to end session"})
	}
	_ = s.LogAuditOrg(orgID, "LOGOUT", nil, nil, actor, c.IP(), c.Get("User-Agent"))
	return c.JSON(fiber.Map{"status": "logged out"})
}
