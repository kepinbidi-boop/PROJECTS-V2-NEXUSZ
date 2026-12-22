-- Fix conversation uniqueness and per-second rate-limit collision handling.
ALTER TABLE conversations ADD COLUMN pair_key TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS conversations_pair_key ON conversations(pair_key);
ALTER TABLE rate_limits RENAME TO rate_limits_old;
CREATE TABLE rate_limits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  action TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS rate_limits_user_action_time ON rate_limits(user_id,action,created_at);
DROP TABLE rate_limits_old;
