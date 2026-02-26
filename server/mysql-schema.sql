-- Note:
-- 1) `npm run db:init` prepends CREATE DATABASE + USE automatically.
-- 2) For phpMyAdmin/manual import, select the target DB first, then import this file.

CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ipos (
  id CHAR(36) PRIMARY KEY,
  company_name VARCHAR(255) NOT NULL,
  price_band VARCHAR(255) NOT NULL,
  issue_size VARCHAR(255) NOT NULL,
  open_date DATE NOT NULL,
  close_date DATE NOT NULL,
  listing_date DATE NULL,
  allotment_date DATE NULL,
  status ENUM('upcoming', 'ongoing', 'closing_today', 'allotment', 'allotted', 'listing_today', 'listed', 'closed') NOT NULL,
  subscription_status VARCHAR(255) NULL,
  exchange VARCHAR(255) NULL,
  lot_size INT NULL,
  estimated_listing VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ipo_gmp_history (
  id CHAR(36) PRIMARY KEY,
  ipo_id CHAR(36) NOT NULL,
  gmp_value DECIMAL(10,2) NOT NULL,
  date DATE NOT NULL,
  trend ENUM('up', 'down', 'stable') NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ipo_gmp_history_ipo FOREIGN KEY (ipo_id) REFERENCES ipos(id) ON DELETE CASCADE,
  CONSTRAINT uq_ipo_gmp_history_ipo_date UNIQUE (ipo_id, date)
);

CREATE TABLE IF NOT EXISTS news (
  id CHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  summary TEXT NOT NULL,
  content LONGTEXT NULL,
  category VARCHAR(100) NOT NULL,
  author VARCHAR(255) NOT NULL,
  publish_date DATE NOT NULL,
  image_url TEXT NULL,
  status ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'published',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS jobs (
  id CHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  company VARCHAR(255) NOT NULL,
  salary_range VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  employment_type ENUM('Full-time', 'Part-time', 'Contract', 'Internship', 'Remote') NOT NULL,
  apply_link TEXT NOT NULL,
  description LONGTEXT NULL,
  posted_date DATE NOT NULL,
  image_url TEXT NULL,
  video_url TEXT NULL,
  status ENUM('active', 'closed', 'draft') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS referrals (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  referral_code VARCHAR(64) NOT NULL UNIQUE,
  earnings DECIMAL(10,2) NOT NULL DEFAULT 0,
  joined_users INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_referrals_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS affiliate_links (
  id CHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  type ENUM('text', 'banner') NOT NULL,
  image_url TEXT NULL,
  target_url TEXT NOT NULL,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  show_on_pages JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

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

CREATE TABLE IF NOT EXISTS dashboard_stats (
  id CHAR(36) PRIMARY KEY,
  total_ipos INT NOT NULL DEFAULT 0,
  active_ipos INT NOT NULL DEFAULT 0,
  total_news INT NOT NULL DEFAULT 0,
  total_jobs INT NOT NULL DEFAULT 0,
  total_referrals INT NOT NULL DEFAULT 0,
  total_earnings DECIMAL(10,2) NOT NULL DEFAULT 0,
  last_updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_profiles (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL UNIQUE,
  role ENUM('user', 'admin', 'super_admin') NOT NULL DEFAULT 'user',
  full_name VARCHAR(255) NULL,
  avatar_url TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS market_tickers (
  id CHAR(36) PRIMARY KEY,
  symbol VARCHAR(100) NOT NULL,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  `change` DECIMAL(12,2) NOT NULL,
  change_percent DECIMAL(8,2) NOT NULL,
  last_updated DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS mock_ticker_data (
  id CHAR(36) PRIMARY KEY,
  symbol VARCHAR(100) NOT NULL,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  `change` DECIMAL(12,2) NOT NULL,
  change_percent DECIMAL(8,2) NOT NULL,
  last_updated DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_ipos_status ON ipos(status);
CREATE INDEX idx_ipos_open_close_date ON ipos(open_date, close_date);
CREATE INDEX idx_ipo_gmp_history_ipo_id_date ON ipo_gmp_history(ipo_id, date);
CREATE INDEX idx_news_category ON news(category);
CREATE INDEX idx_news_publish_date ON news(publish_date);
CREATE INDEX idx_jobs_category ON jobs(category);
CREATE INDEX idx_jobs_location ON jobs(location);
CREATE INDEX idx_jobs_posted_date ON jobs(posted_date);
CREATE INDEX idx_referrals_user_id ON referrals(user_id);
CREATE INDEX idx_referrals_referral_code ON referrals(referral_code);

INSERT IGNORE INTO dashboard_stats (
  id,
  total_ipos,
  active_ipos,
  total_news,
  total_jobs,
  total_referrals,
  total_earnings,
  last_updated
)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  0, 0, 0, 0, 0, 0, NOW()
);
