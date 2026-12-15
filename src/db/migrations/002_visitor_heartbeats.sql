-- Anonymous active visitor presence tracking (no PII, ephemeral random UUID)
CREATE TABLE IF NOT EXISTS visitor_heartbeats (
  visitor_id UUID PRIMARY KEY,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_visitor_heartbeats_last_seen
  ON visitor_heartbeats (last_seen_at DESC);
