package db

import (
	"database/sql"
	"errors"
	"time"
)

const (
	KeyKindAPI     = "api"
	KeyKindSession = "session"
)

type APIKey struct {
	ID          string     `json:"id"`
	OrgID       string     `json:"org_id"`
	Name        string     `json:"name"`
	KeyHash     string     `json:"-"`
	Permissions string     `json:"permissions"`
	Project     *string    `json:"project"`
	LastUsed    *time.Time `json:"last_used"`
	ExpiresAt   *time.Time `json:"expires_at"`
	CreatedAt   time.Time  `json:"created_at"`
	Active      bool       `json:"active"`
	// Kind is KeyKindSession for login sessions and KeyKindAPI for keys an
	// admin created. Only API keys count toward plan limits.
	Kind string `json:"kind"`
	// WrappedOrgKey is the org master key sealed with this token (see
	// crypto.WrapForToken). Nil for keys created before token unwrap existed.
	WrappedOrgKey []byte `json:"-"`
}

func (db *DB) CreateAPIKey(key APIKey) error {
	if key.Kind == "" {
		key.Kind = KeyKindAPI
	}
	query := `
		INSERT INTO api_keys (id, org_id, name, key_hash, permissions, project, last_used, expires_at, created_at, active, wrapped_org_key, kind)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, ?, ?, ?)
	`
	_, err := db.Exec(query, key.ID, key.OrgID, key.Name, key.KeyHash, key.Permissions, key.Project, key.LastUsed, key.ExpiresAt, key.Active, key.WrappedOrgKey, key.Kind)
	return err
}

func (db *DB) FindAPIKeyByID(id string) (*APIKey, error) {
	var k APIKey
	query := `
		SELECT id, org_id, name, key_hash, permissions, project, last_used, expires_at, created_at, active, wrapped_org_key, kind
		FROM api_keys
		WHERE id = ?
	`
	err := db.QueryRow(query, id).Scan(
		&k.ID, &k.OrgID, &k.Name, &k.KeyHash, &k.Permissions, &k.Project, &k.LastUsed, &k.ExpiresAt, &k.CreatedAt, &k.Active, &k.WrappedOrgKey, &k.Kind,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, nil
		}
		return nil, err
	}
	return &k, nil
}

func (db *DB) ListAPIKeys(orgID string) ([]APIKey, error) {
	rows, err := db.Query(`
		SELECT id, org_id, name, permissions, project, last_used, expires_at, created_at, active, kind
		FROM api_keys
		WHERE org_id = ?
		ORDER BY created_at DESC
	`, orgID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var list []APIKey
	for rows.Next() {
		var k APIKey
		err := rows.Scan(&k.ID, &k.OrgID, &k.Name, &k.Permissions, &k.Project, &k.LastUsed, &k.ExpiresAt, &k.CreatedAt, &k.Active, &k.Kind)
		if err != nil {
			return nil, err
		}
		list = append(list, k)
	}
	return list, nil
}

// CountAPIKeys counts the org's usable API keys: active, not expired, and
// not login sessions. This is what plan limits are checked against.
func (db *DB) CountAPIKeys(orgID string) (int, error) {
	rows, err := db.Query("SELECT expires_at FROM api_keys WHERE org_id = ? AND active = 1 AND kind = ?", orgID, KeyKindAPI)
	if err != nil {
		return 0, err
	}
	defer rows.Close()

	now := time.Now()
	count := 0
	for rows.Next() {
		var expiresAt *time.Time
		if err := rows.Scan(&expiresAt); err != nil {
			return 0, err
		}
		if expiresAt == nil || expiresAt.After(now) {
			count++
		}
	}
	return count, rows.Err()
}

func (db *DB) UpdateKeyLastUsed(id string) error {
	_, err := db.Exec("UPDATE api_keys SET last_used = CURRENT_TIMESTAMP WHERE id = ?", id)
	return err
}

func (db *DB) RevokeAPIKey(orgID, id string) (int64, error) {
	res, err := db.Exec("UPDATE api_keys SET active = 0 WHERE id = ? AND org_id = ? AND active = 1", id, orgID)
	if err != nil {
		return 0, err
	}
	n, _ := res.RowsAffected()
	return n, nil
}

func (db *DB) RevokeUserSessions(orgID, email, keepKeyID string) error {
	sessionName := "Session: " + email
	if keepKeyID != "" {
		_, err := db.Exec("UPDATE api_keys SET active = 0 WHERE org_id = ? AND kind = ? AND name = ? AND id != ? AND active = 1", orgID, KeyKindSession, sessionName, keepKeyID)
		return err
	}
	_, err := db.Exec("UPDATE api_keys SET active = 0 WHERE org_id = ? AND kind = ? AND name = ? AND active = 1", orgID, KeyKindSession, sessionName)
	return err
}
