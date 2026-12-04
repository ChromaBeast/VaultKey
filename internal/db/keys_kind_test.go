package db

import (
	"testing"
	"time"
)

// Existing session rows were told apart only by name. Migration 10 must
// mark them as sessions so they stop counting toward plan limits.
func TestMigrationMarksExistingSessions(t *testing.T) {
	d, err := Open("file:keys_kind_migration?mode=memory&cache=shared")
	if err != nil {
		t.Fatal(err)
	}
	defer d.Close()
	if err := d.CreateOrganization(Organization{ID: "org_k", Name: "K", Slug: "k", Argon2Salt: "s", Plan: "free"}); err != nil {
		t.Fatal(err)
	}
	// Rows as an older server wrote them: no kind, so the column default.
	for _, row := range []struct{ id, name string }{{"vk_s1", "Session: a@k.local"}, {"vk_a1", "ci"}} {
		if _, err := d.Exec(`INSERT INTO api_keys (id, org_id, name, key_hash, permissions, active) VALUES (?, 'org_k', ?, ?, 'read', 1)`, row.id, row.name, "h_"+row.id); err != nil {
			t.Fatal(err)
		}
	}
	if n, _ := d.CountAPIKeys("org_k"); n != 2 {
		t.Fatalf("before the backfill both rows look like API keys, got %d", n)
	}
	for _, m := range migrations {
		if m.version == 10 {
			if err := m.fn(d.DB); err != nil {
				t.Fatal(err)
			}
		}
	}
	if n, _ := d.CountAPIKeys("org_k"); n != 1 {
		t.Fatalf("after the backfill only the API key should count, got %d", n)
	}
	k, _ := d.FindAPIKeyByID("vk_s1")
	if k == nil || k.Kind != KeyKindSession {
		t.Fatalf("session row should be marked as a session, got %+v", k)
	}
}

func TestCountAPIKeysSkipsExpiredAndRevoked(t *testing.T) {
	d, err := Open("file:keys_kind_count?mode=memory&cache=shared")
	if err != nil {
		t.Fatal(err)
	}
	defer d.Close()
	if err := d.CreateOrganization(Organization{ID: "org_c", Name: "C", Slug: "c", Argon2Salt: "s", Plan: "free"}); err != nil {
		t.Fatal(err)
	}
	past, future := time.Now().Add(-time.Hour), time.Now().Add(time.Hour)
	keys := []APIKey{
		{ID: "vk_live", Name: "live", KeyHash: "h1", Active: true},
		{ID: "vk_future", Name: "future", KeyHash: "h2", Active: true, ExpiresAt: &future},
		{ID: "vk_expired", Name: "expired", KeyHash: "h3", Active: true, ExpiresAt: &past},
		{ID: "vk_revoked", Name: "revoked", KeyHash: "h4", Active: false},
		{ID: "vk_session", Name: "Session: x", KeyHash: "h5", Active: true, Kind: KeyKindSession, ExpiresAt: &future},
	}
	for _, k := range keys {
		k.OrgID, k.Permissions = "org_c", "read"
		if err := d.CreateAPIKey(k); err != nil {
			t.Fatal(err)
		}
	}
	if n, err := d.CountAPIKeys("org_c"); err != nil || n != 2 {
		t.Fatalf("want 2 usable API keys, got %d (%v)", n, err)
	}
}
