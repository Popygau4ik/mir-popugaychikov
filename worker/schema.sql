CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  description TEXT NOT NULL,
  page TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL,
  reviewed_at TEXT,
  review_note TEXT
);

CREATE INDEX IF NOT EXISTS reports_status_created
ON reports (status, created_at DESC);
