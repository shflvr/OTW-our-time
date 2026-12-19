PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS agent_plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  goal TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'node-api',
  plan_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS agent_proposals (
  id TEXT PRIMARY KEY,
  plan_id INTEGER REFERENCES agent_plans(id) ON DELETE SET NULL,
  tool TEXT NOT NULL,
  label TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  impact TEXT NOT NULL DEFAULT '',
  payload_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  decided_at TEXT
);

CREATE TABLE IF NOT EXISTS agent_audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  proposal_id TEXT REFERENCES agent_proposals(id) ON DELETE SET NULL,
  decision TEXT CHECK (decision IS NULL OR decision IN ('approved', 'rejected')),
  source TEXT NOT NULL DEFAULT 'node-api',
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_proposals_status ON agent_proposals(status);
CREATE INDEX IF NOT EXISTS idx_proposals_plan ON agent_proposals(plan_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON agent_audit_logs(id DESC);