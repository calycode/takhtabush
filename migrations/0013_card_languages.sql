-- Per-card pronunciation languages (BCP-47). NULL falls back to the reader's
-- default speech language in the webapp; this keeps existing cards voice-ready
-- without a backfill.
ALTER TABLE cards ADD COLUMN front_language TEXT;
ALTER TABLE cards ADD COLUMN back_language TEXT;
