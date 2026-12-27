-- Additive migration: Per-account website colour theme & appearance mode preferences
-- Safe to run on existing databases; NEVER drops or renames existing columns or tables.

ALTER TABLE users
  ADD COLUMN selected_theme VARCHAR(40) NOT NULL DEFAULT 'solar-performance',
  ADD COLUMN appearance_mode VARCHAR(16) NOT NULL DEFAULT 'light';
