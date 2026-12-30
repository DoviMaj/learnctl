-- One row per person. state is the progress exactly as the page keeps it; version goes up by one with each save.
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  -- WorkOS's fixed id for the person: an email address can change
  workos_id TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  created_at BIGINT NOT NULL,
  state TEXT,
  version INTEGER NOT NULL DEFAULT 0
);
-- Only hashes of what a browser holds, so a copy of the database signs nobody in.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts (id) ON DELETE CASCADE,
  workos_session TEXT,
  expires_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_account ON sessions (account_id);
