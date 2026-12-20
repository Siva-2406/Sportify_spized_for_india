-- Apply once on databases without review_version.
ALTER TABLE custom_designs ADD COLUMN review_version INT UNSIGNED NOT NULL DEFAULT 0;
