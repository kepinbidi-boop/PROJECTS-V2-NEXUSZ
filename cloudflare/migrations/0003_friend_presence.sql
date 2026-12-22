CREATE TABLE IF NOT EXISTS presence (
  user_id TEXT PRIMARY KEY,
  last_seen INTEGER NOT NULL CHECK(last_seen > 0)
);
CREATE INDEX IF NOT EXISTS presence_last_seen ON presence(last_seen);