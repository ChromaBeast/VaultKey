package api

import (
	"testing"
	"time"
	"vaultkey/internal/crypto"
)

// Regression tests for the four account and session bugs found in the
// December 2026 review. Each one reproduces the original failure.

func signupOrg(t *testing.T, server *Server, slug, email, password string) (session, orgID string) {
	t.Helper()
	resp := doJSON(t, server.App, "POST", "/v1/auth/signup", map[string]string{
		"org_name": slug, "org_slug": slug, "email": email, "password": password,
	}, "")
	if resp.StatusCode != 200 {
		t.Fatalf("signup failed: %d", resp.StatusCode)
	}
	body := decode(t, resp)
	return body["token"].(string), body["org"].(map[string]any)["id"].(string)
}

func login(t *testing.T, server *Server, email, password string) (int, string) {
	t.Helper()
	resp := doJSON(t, server.App, "POST", "/v1/auth/login", map[string]string{
		"email": email, "password": password,
	}, "")
	body := decode(t, resp)
	tok, _ := body["token"].(string)
	return resp.StatusCode, tok
}

// startReset creates a verified reset request directly, skipping the emailed
// code, and returns the reset token the last step needs.
func startReset(t *testing.T, server *Server, email string) string {
	t.Helper()
	id := "rst_" + email
	if err := server.DB.CreatePasswordReset(id, email, "hash", "salt", time.Now().Add(10*time.Minute)); err != nil {
		t.Fatal(err)
	}
	token := "vkr_" + email
	if err := server.DB.SetResetToken(id, token); err != nil {
		t.Fatal(err)
	}
	return token
}

// Bug 1: a reset left the org key wrapped with the old password, so neither
// password could open the vault, and old sessions kept working.
func TestPasswordResetKeepsVaultOpenableAndEndsSessions(t *testing.T) {
	server, _ := testServer(t)
	session, orgID := signupOrg(t, server, "reset-org", "owner@reset.local", "old-password-1")
	if resp := doJSON(t, server.App, "POST", "/v1/secrets", map[string]string{"key": "DB_URL", "value": "postgres://x"}, session); resp.StatusCode != 201 {
		t.Fatalf("create secret failed: %d", resp.StatusCode)
	}

	token := startReset(t, server, "owner@reset.local")
	resp := doJSON(t, server.App, "POST", "/v1/auth/reset-password", map[string]string{
		"reset_token": token, "password": "new-password-1",
	}, "")
	if resp.StatusCode != 200 {
		t.Fatalf("reset failed: %d %v", resp.StatusCode, decode(t, resp))
	}

	if resp := doJSON(t, server.App, "GET", "/v1/secrets", nil, session); resp.StatusCode != 401 {
		t.Fatalf("session from before the reset should be revoked, got %d", resp.StatusCode)
	}

	// Lock the vault as after a restart, then open it with the new password.
	crypto.Global.Lock(orgID)
	code, newSession := login(t, server, "owner@reset.local", "new-password-1")
	if code != 200 {
		t.Fatalf("login with the new password should open the vault, got %d", code)
	}
	got := decode(t, doJSON(t, server.App, "GET", "/v1/secrets/DB_URL", nil, newSession))
	if got["value"] != "postgres://x" {
		t.Fatalf("secret should still decrypt after reset, got %v", got)
	}
	if code, _ := login(t, server, "owner@reset.local", "old-password-1"); code != 401 {
		t.Fatalf("old password should stop working, got %d", code)
	}
}

// A reset while the vault is locked can't re-wrap the key, so it must refuse
// rather than leave the vault unopenable, and keep the reset token usable.
func TestPasswordResetRefusedWhileVaultLocked(t *testing.T) {
	server, _ := testServer(t)
	_, orgID := signupOrg(t, server, "reset-locked", "owner@locked.local", "old-password-1")
	crypto.Global.Lock(orgID)

	token := startReset(t, server, "owner@locked.local")
	resp := doJSON(t, server.App, "POST", "/v1/auth/reset-password", map[string]string{
		"reset_token": token, "password": "new-password-1",
	}, "")
	if resp.StatusCode != 423 {
		t.Fatalf("reset with a locked vault should be refused with 423, got %d", resp.StatusCode)
	}
	if code, _ := login(t, server, "owner@locked.local", "old-password-1"); code != 200 {
		t.Fatalf("a refused reset must leave the old password working, got %d", code)
	}
	resp = doJSON(t, server.App, "POST", "/v1/auth/reset-password", map[string]string{
		"reset_token": token, "password": "new-password-1",
	}, "")
	if resp.StatusCode != 200 {
		t.Fatalf("reset should go through once the vault is open, got %d", resp.StatusCode)
	}
}

// Bug 2: removing a member left their login sessions working.
func TestRemovedMemberLosesAccessAtOnce(t *testing.T) {
	server, _ := testServer(t)
	owner, _ := signupOrg(t, server, "remove-org", "owner@remove.local", "owner-password-1")
	doJSON(t, server.App, "POST", "/v1/secrets", map[string]string{"key": "API_KEY", "value": "v"}, owner)

	inv := decode(t, doJSON(t, server.App, "POST", "/v1/users/invite", map[string]string{
		"email": "dev@remove.local", "role": "read",
	}, owner))
	accept := doJSON(t, server.App, "POST", "/v1/auth/accept-invite", map[string]string{
		"token": inv["token"].(string), "password": "member-password-1",
	}, "")
	if accept.StatusCode != 201 {
		t.Fatalf("accept invite failed: %d %v", accept.StatusCode, decode(t, accept))
	}
	acc := decode(t, accept)
	member := acc["token"].(string)
	memberID := acc["user"].(map[string]any)["id"].(string)

	if resp := doJSON(t, server.App, "GET", "/v1/secrets/API_KEY", nil, member); resp.StatusCode != 200 {
		t.Fatalf("member should read before removal, got %d", resp.StatusCode)
	}
	if resp := doJSON(t, server.App, "DELETE", "/v1/users/"+memberID, nil, owner); resp.StatusCode != 200 {
		t.Fatalf("remove member failed: %d", resp.StatusCode)
	}
	if resp := doJSON(t, server.App, "GET", "/v1/secrets/API_KEY", nil, member); resp.StatusCode != 401 {
		t.Fatalf("removed member's session should be revoked, got %d", resp.StatusCode)
	}
}

// Bug 3: login sessions counted toward the free plan's API key limit, so
// signup plus one more key used up the allowance.
func TestSessionsDoNotCountTowardAPIKeyLimit(t *testing.T) {
	server, _ := testServer(t)
	enableBilling(server)
	session, _ := signupOrg(t, server, "keys-org", "owner@keys.local", "owner-password-1")
	for i := 0; i < 3; i++ {
		if code, _ := login(t, server, "owner@keys.local", "owner-password-1"); code != 200 {
			t.Fatalf("login failed: %d", code)
		}
	}
	for _, name := range []string{"gateway-read", "gateway-import"} {
		if resp := doJSON(t, server.App, "POST", "/v1/api-keys", map[string]string{"name": name, "permissions": "read"}, session); resp.StatusCode != 201 {
			t.Fatalf("key %q should fit the free plan's 2 keys, got %d", name, resp.StatusCode)
		}
	}
	if resp := doJSON(t, server.App, "POST", "/v1/api-keys", map[string]string{"name": "third", "permissions": "read"}, session); resp.StatusCode != 402 {
		t.Fatalf("third key should hit the free limit, got %d", resp.StatusCode)
	}
}

// Expired API keys stop counting toward the limit too.
func TestExpiredKeysDoNotCountTowardAPIKeyLimit(t *testing.T) {
	server, _ := testServer(t)
	enableBilling(server)
	session, _ := signupOrg(t, server, "expired-org", "owner@expired.local", "owner-password-1")
	past := time.Now().Add(-time.Hour).UTC().Format(time.RFC3339)
	for _, name := range []string{"old-1", "old-2"} {
		if resp := doJSON(t, server.App, "POST", "/v1/api-keys", map[string]string{"name": name, "expires_at": past}, session); resp.StatusCode != 201 {
			t.Fatalf("create %s failed: %d", name, resp.StatusCode)
		}
	}
	if resp := doJSON(t, server.App, "POST", "/v1/api-keys", map[string]string{"name": "fresh"}, session); resp.StatusCode != 201 {
		t.Fatalf("expired keys should not use up the limit, got %d", resp.StatusCode)
	}
}

// Self-hosted servers have no billing, so nobody can upgrade: plan limits
// must not apply there.
func TestNoPlanLimitsWithoutBilling(t *testing.T) {
	server, _ := testServer(t)
	session, _ := signupOrg(t, server, "selfhost-org", "owner@selfhost.local", "owner-password-1")
	for _, name := range []string{"a", "b", "c"} {
		if resp := doJSON(t, server.App, "POST", "/v1/api-keys", map[string]string{"name": name}, session); resp.StatusCode != 201 {
			t.Fatalf("self-hosted key %q should not be limited, got %d", name, resp.StatusCode)
		}
	}
}

// Bug 4: dashboard logout sealed the vault, which locked out every machine
// token, and left the session token itself working.
func TestLogoutEndsOnlyThatSession(t *testing.T) {
	server, _ := testServer(t)
	session, orgID := signupOrg(t, server, "logout-org", "owner@logout.local", "owner-password-1")
	doJSON(t, server.App, "POST", "/v1/secrets", map[string]string{"key": "K", "value": "v"}, session)
	machine := decode(t, doJSON(t, server.App, "POST", "/v1/api-keys", map[string]string{
		"name": "gateway", "permissions": "read",
	}, session))["token"].(string)
	_, other := login(t, server, "owner@logout.local", "owner-password-1")

	if resp := doJSON(t, server.App, "POST", "/v1/auth/logout", nil, session); resp.StatusCode != 200 {
		t.Fatalf("logout failed: %d", resp.StatusCode)
	}
	if resp := doJSON(t, server.App, "GET", "/v1/secrets", nil, session); resp.StatusCode != 401 {
		t.Fatalf("logged-out session should be revoked, got %d", resp.StatusCode)
	}
	if resp := doJSON(t, server.App, "GET", "/v1/secrets/K", nil, machine); resp.StatusCode != 200 {
		t.Fatalf("machine token should keep working after logout, got %d", resp.StatusCode)
	}
	if resp := doJSON(t, server.App, "GET", "/v1/secrets", nil, other); resp.StatusCode != 200 {
		t.Fatalf("other sessions should keep working after logout, got %d", resp.StatusCode)
	}

	// Idle auto-lock after logout: the machine token can still reopen it,
	// because logout no longer seals the vault.
	crypto.Global.Lock(orgID)
	if resp := doJSON(t, server.App, "GET", "/v1/secrets/K", nil, machine); resp.StatusCode != 200 {
		t.Fatalf("machine token should reopen an idle-locked vault after logout, got %d", resp.StatusCode)
	}
}

// Logout must work even while the vault is locked, and it is only for
// session tokens: an API key can't log itself out.
func TestLogoutWhileLockedAndNotForAPIKeys(t *testing.T) {
	server, _ := testServer(t)
	session, orgID := signupOrg(t, server, "logout-locked", "owner@ll.local", "owner-password-1")
	machine := decode(t, doJSON(t, server.App, "POST", "/v1/api-keys", map[string]string{"name": "ci"}, session))["token"].(string)

	if resp := doJSON(t, server.App, "POST", "/v1/auth/logout", nil, machine); resp.StatusCode != 400 {
		t.Fatalf("logout with an API key should be refused, got %d", resp.StatusCode)
	}
	if resp := doJSON(t, server.App, "POST", "/v1/vault/lock", nil, session); resp.StatusCode != 200 {
		t.Fatalf("lock failed: %d", resp.StatusCode)
	}
	if !crypto.Global.IsLocked(orgID) {
		t.Fatal("vault should be locked")
	}
	if resp := doJSON(t, server.App, "POST", "/v1/auth/logout", nil, session); resp.StatusCode != 200 {
		t.Fatalf("logout should work while the vault is locked, got %d", resp.StatusCode)
	}
}

func enableBilling(server *Server) {
	cfg := server.Config
	cfg.RazorpayKeyID, cfg.RazorpayKeySecret, cfg.RazorpayWebhookSecret = "rzp_test_x", "secret", "whsec"
	cfg.RazorpayPlanProID, cfg.RazorpayPlanEntID = "plan_pro", "plan_ent"
}
