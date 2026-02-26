-- MySQL data-access verification script

-- 1) Row counts for core tables
SELECT 'ipos' AS table_name, COUNT(*) AS row_count FROM ipos
UNION ALL
SELECT 'news', COUNT(*) FROM news
UNION ALL
SELECT 'jobs', COUNT(*) FROM jobs
UNION ALL
SELECT 'learning', COUNT(*) FROM learning
UNION ALL
SELECT 'affiliate_links', COUNT(*) FROM affiliate_links
UNION ALL
SELECT 'ipo_gmp_history', COUNT(*) FROM ipo_gmp_history
UNION ALL
SELECT 'mock_ticker_data', COUNT(*) FROM mock_ticker_data
UNION ALL
SELECT 'dashboard_stats', COUNT(*) FROM dashboard_stats;

-- 2) Table existence check in current schema
SELECT table_name
FROM information_schema.tables
WHERE table_schema = DATABASE()
  AND table_name IN (
    'ipos',
    'ipo_gmp_history',
    'news',
    'jobs',
    'learning',
    'affiliate_links',
    'dashboard_stats',
    'user_profiles',
    'users',
    'market_tickers',
    'mock_ticker_data',
    'referrals'
  )
ORDER BY table_name;

-- 3) Index check on key tables
SELECT table_name, index_name, column_name, seq_in_index
FROM information_schema.statistics
WHERE table_schema = DATABASE()
  AND table_name IN ('ipos', 'ipo_gmp_history', 'news', 'jobs', 'referrals')
ORDER BY table_name, index_name, seq_in_index;
