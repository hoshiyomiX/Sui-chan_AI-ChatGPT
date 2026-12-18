ALTER TABLE updates ADD COLUMN reply_state TEXT CHECK (reply_state IN ('pending', 'sent'));
ALTER TABLE updates ADD COLUMN reply_text TEXT;
