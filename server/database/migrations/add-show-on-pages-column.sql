-- Add show_on_pages column to affiliate_links (MySQL)
-- Stores an array of page keys in JSON format.

ALTER TABLE affiliate_links
ADD COLUMN IF NOT EXISTS show_on_pages JSON NULL;

UPDATE affiliate_links
SET show_on_pages = JSON_ARRAY()
WHERE show_on_pages IS NULL;

SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = DATABASE()
  AND table_name = 'affiliate_links'
  AND column_name = 'show_on_pages';
