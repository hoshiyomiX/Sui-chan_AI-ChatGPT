PRAGMA foreign_keys = ON;

CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  dialog_id TEXT NOT NULL,
  model TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'assistant',
  last_activity INTEGER NOT NULL
);

CREATE TABLE dialogs (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  created_at INTEGER NOT NULL
);
CREATE INDEX dialogs_user ON dialogs(user_id, created_at);

CREATE TABLE updates (
  update_id INTEGER PRIMARY KEY,
  admission_id TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE jobs (
  id TEXT PRIMARY KEY,
  update_id INTEGER NOT NULL UNIQUE REFERENCES updates(update_id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  chat_id INTEGER NOT NULL,
  dialog_id TEXT NOT NULL REFERENCES dialogs(id),
  model TEXT NOT NULL,
  mode TEXT NOT NULL,
  prompt TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'processing', 'result', 'completed', 'failed', 'cancelled', 'uncertain')),
  result TEXT,
  result_is_error INTEGER NOT NULL DEFAULT 0 CHECK (result_is_error IN (0, 1)),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 3),
  lease_token TEXT,
  lease_until INTEGER,
  next_attempt_at INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  cancel_requested INTEGER NOT NULL DEFAULT 0 CHECK (cancel_requested IN (0, 1)),
  sent_chunks INTEGER NOT NULL DEFAULT 0 CHECK (sent_chunks >= 0),
  sending INTEGER NOT NULL DEFAULT 0 CHECK (sending IN (0, 1))
);
CREATE UNIQUE INDEX jobs_active_user ON jobs(user_id)
  WHERE status IN ('pending', 'processing', 'result');
CREATE INDEX jobs_recovery ON jobs(status, lease_until, created_at);
CREATE INDEX jobs_retry ON jobs(status, next_attempt_at);
CREATE INDEX jobs_dialog ON jobs(dialog_id, created_at);

CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job_id TEXT NOT NULL REFERENCES jobs(id),
  dialog_id TEXT NOT NULL REFERENCES dialogs(id),
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE(job_id, role)
);
CREATE INDEX messages_history ON messages(dialog_id, id);

CREATE TABLE usage (
  job_id TEXT PRIMARY KEY REFERENCES jobs(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  input_tokens INTEGER CHECK (input_tokens >= 0),
  output_tokens INTEGER CHECK (output_tokens >= 0),
  created_at INTEGER NOT NULL
);
CREATE INDEX usage_user ON usage(user_id);

CREATE TABLE outbox (
  job_id TEXT PRIMARY KEY REFERENCES jobs(id),
  created_at INTEGER NOT NULL,
  published_at INTEGER
);
CREATE INDEX outbox_unpublished ON outbox(created_at) WHERE published_at IS NULL;
