package db

import (
	"path/filepath"
	"strings"
	"testing"
)

// Every request reads the org's last audit entry, so that lookup must not sort
// the whole log: throughput would fall as the log grows.
func TestLastAuditEntryQueryDoesNotSort(t *testing.T) {
	d, err := Open(filepath.Join(t.TempDir(), "audit.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer d.Close()

	rows, err := d.Query(`EXPLAIN QUERY PLAN SELECT `+auditColumns+` FROM audit_log WHERE org_id = ? ORDER BY rowid DESC LIMIT 1`, "org_1")
	if err != nil {
		t.Fatal(err)
	}
	defer rows.Close()

	var plan []string
	for rows.Next() {
		var id, parent, unused int
		var detail string
		if err := rows.Scan(&id, &parent, &unused, &detail); err != nil {
			t.Fatal(err)
		}
		plan = append(plan, detail)
	}
	if err := rows.Err(); err != nil {
		t.Fatal(err)
	}
	got := strings.Join(plan, "; ")
	if !strings.Contains(got, "idx_audit_org ") || strings.Contains(got, "TEMP B-TREE") {
		t.Fatalf("last audit entry lookup is not served by idx_audit_org: %s", got)
	}
}
