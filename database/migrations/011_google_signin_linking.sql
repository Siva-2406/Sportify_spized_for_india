-- Additive Migration 011: Google Sign-In Account Linking Compatibility
-- No data loss, no dropped columns, safe for existing local and production databases.
--
-- Column mapping in existing DISEK / Sportify users table (already present in database/schema.sql):
--   google_sub     VARCHAR(255) NULL UNIQUE    -> stores verified Google "sub" ID (equivalent to google_id)
--   picture_url    VARCHAR(512) NULL           -> stores verified Google avatar URL (equivalent to avatar_url)
--   email_verified BOOLEAN NOT NULL DEFAULT 0  -> TRUE when verified by Google
--   auth_provider  ENUM('local','google','hybrid') NOT NULL DEFAULT 'local'
--   password_hash  VARCHAR(255) NULL           -> NULL for Google-only accounts
--
-- Note: We intentionally reuse google_sub and picture_url instead of adding duplicate
-- google_id / avatar_url columns so all existing rows, queries, and indexes stay intact.
--
-- Safety check (run once on MySQL 8.0+ / 9.x only if an older database still had NOT NULL password_hash):
ALTER TABLE users
    MODIFY COLUMN password_hash VARCHAR(255) NULL;

-- Rollback note:
--   To unlink Google accounts without losing users:
--     UPDATE users SET google_sub = NULL, auth_provider = 'local' WHERE auth_provider = 'hybrid';
--   Do NOT revert password_hash to NOT NULL while any Google-only user (password_hash IS NULL) exists.
