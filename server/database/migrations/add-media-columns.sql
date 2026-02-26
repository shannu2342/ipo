-- Add image_url and video_url columns to all tables
-- Legacy migration script; prefer server/mysql-schema.sql for MySQL setup

-- Add image_url column to jobs table if it doesn't exist
ALTER TABLE jobs 
ADD COLUMN IF NOT EXISTS image_url TEXT NULL;

-- Add video_url column to jobs table if it doesn't exist  
ALTER TABLE jobs 
ADD COLUMN IF NOT EXISTS video_url TEXT NULL;

-- Add image_url column to news table if it doesn't exist
ALTER TABLE news 
ADD COLUMN IF NOT EXISTS image_url TEXT NULL;

-- Add video_url column to news table if it doesn't exist
ALTER TABLE news 
ADD COLUMN IF NOT EXISTS video_url TEXT NULL;

-- Add image_url column to learning table if it doesn't exist
ALTER TABLE learning 
ADD COLUMN IF NOT EXISTS image_url TEXT NULL;

-- Add video_url column to learning table if it doesn't exist
ALTER TABLE learning 
ADD COLUMN IF NOT EXISTS video_url TEXT NULL;

-- Verify columns were added
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name IN ('jobs', 'news', 'learning') 
  AND column_name IN ('image_url', 'video_url')
ORDER BY table_name, column_name;
