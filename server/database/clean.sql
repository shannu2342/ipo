-- MySQL cleanup script for Finance Hub Dashboard seed tables

SET FOREIGN_KEY_CHECKS = 0;

DELETE FROM ipo_gmp_history;
DELETE FROM affiliate_links;
DELETE FROM referrals;
DELETE FROM jobs;
DELETE FROM news;
DELETE FROM learning;
DELETE FROM mock_ticker_data;
DELETE FROM market_tickers;
DELETE FROM ipos;
DELETE FROM dashboard_stats;

SET FOREIGN_KEY_CHECKS = 1;

-- Recreate default dashboard stats row
INSERT INTO dashboard_stats (id, total_ipos, active_ipos, total_news, total_jobs, total_referrals, total_earnings, last_updated)
VALUES ('00000000-0000-0000-0000-000000000001', 0, 0, 0, 0, 0, 0, NOW())
ON DUPLICATE KEY UPDATE
last_updated = VALUES(last_updated);

SELECT 'MySQL cleanup completed' AS status;
