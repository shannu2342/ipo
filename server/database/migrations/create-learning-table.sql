-- Create learning table if missing (MySQL)
-- Canonical schema lives in server/mysql-schema.sql.

CREATE TABLE IF NOT EXISTS learning (
  id CHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description LONGTEXT NULL,
  category VARCHAR(100) NOT NULL,
  difficulty_level ENUM('beginner', 'intermediate', 'advanced') NOT NULL,
  duration VARCHAR(255) NULL,
  image_url TEXT NULL,
  video_url TEXT NULL,
  resource_url TEXT NULL,
  instructor VARCHAR(255) NULL,
  status ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'published',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

SELECT table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = DATABASE()
  AND table_name = 'learning'
ORDER BY column_name;
