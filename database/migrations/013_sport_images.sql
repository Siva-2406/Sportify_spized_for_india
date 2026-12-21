-- Additive Migration 013: Add nullable image_url and banner_url columns to catalog_sports
-- Zero data loss; does not remove or alter existing sport availability toggles.
-- Run each ALTER statement once on MySQL 8.0+ / 9.x if columns do not exist yet.

ALTER TABLE catalog_sports
    ADD COLUMN image_url VARCHAR(512) NULL,
    ADD COLUMN banner_url VARCHAR(512) NULL;

-- Safe idempotent updates pointing to local AI-generated assets under client/public/images/sports/
-- Only sets URLs for the 11 sports with actual generated files (4 pending sports stay NULL -> UI fallback).
UPDATE catalog_sports SET
    image_url = COALESCE(image_url, CONCAT('/images/sports/', sport_slug, '/hero.jpg')),
    banner_url = COALESCE(banner_url, CONCAT('/images/sports/', sport_slug, '/hero.jpg'))
WHERE sport_slug IN (
    'archery', 'athletics', 'badminton', 'basketball', 'cricket',
    'football', 'hockey', 'kabaddi', 'kho-kho', 'tennis', 'volleyball'
);

-- Rollback note:
--   UPDATE catalog_sports SET image_url = NULL, banner_url = NULL;
