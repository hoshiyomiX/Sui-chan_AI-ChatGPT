CREATE TABLE conversation_contexts (
  scope TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  dialog_id TEXT NOT NULL REFERENCES dialogs(id),
  last_activity INTEGER NOT NULL
);
ALTER TABLE jobs ADD COLUMN delivery_target TEXT;
ALTER TABLE jobs ADD COLUMN context_scope TEXT;
