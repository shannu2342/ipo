-- MySQL seed data for Finance Hub Dashboard
-- Safe to re-run: uses ON DUPLICATE KEY UPDATE for deterministic IDs.

-- IPOs
INSERT INTO ipos (id, company_name, price_band, issue_size, open_date, close_date, listing_date, allotment_date, status, subscription_status, exchange, lot_size, estimated_listing)
VALUES
('11111111-1111-1111-1111-111111111001', 'Reliance Retail Ltd', '870-872', '25000 crore', '2024-12-20', '2024-12-24', '2024-12-30', '2024-12-28', 'upcoming', '-', 'NSE,BSE', 10, '950-980'),
('11111111-1111-1111-1111-111111111002', 'Tata Motors EV', '450-455', '8500 crore', '2024-12-18', '2024-12-22', '2024-12-28', '2024-12-26', 'upcoming', '-', 'NSE,BSE', 30, '480-520'),
('11111111-1111-1111-1111-111111111003', 'HDFC Securities', '1200-1250', '3000 crore', '2024-12-15', '2024-12-19', '2024-12-25', '2024-12-23', 'ongoing', '2.5x', 'NSE,BSE', 5, '1380-1420'),
('11111111-1111-1111-1111-111111111004', 'ICICI Lombard', '650-660', '5200 crore', '2024-12-10', '2024-12-14', '2024-12-20', '2024-12-18', 'closed', '8.2x', 'NSE,BSE', 15, '720-750'),
('11111111-1111-1111-1111-111111111005', 'SBI Cards', '750-755', '10500 crore', '2024-12-08', '2024-12-12', '2024-12-18', '2024-12-16', 'closed', '12.5x', 'NSE,BSE', 12, '820-850')
ON DUPLICATE KEY UPDATE
company_name = VALUES(company_name),
price_band = VALUES(price_band),
issue_size = VALUES(issue_size),
open_date = VALUES(open_date),
close_date = VALUES(close_date),
listing_date = VALUES(listing_date),
allotment_date = VALUES(allotment_date),
status = VALUES(status),
subscription_status = VALUES(subscription_status),
exchange = VALUES(exchange),
lot_size = VALUES(lot_size),
estimated_listing = VALUES(estimated_listing);

-- News
INSERT INTO news (id, title, summary, content, category, author, publish_date, image_url, status)
VALUES
('22222222-2222-2222-2222-222222222001', 'RBI Maintains Repo Rate at 6.5%', 'RBI keeps repo rate unchanged and focuses on inflation control.', 'The RBI maintained repo rate at 6.5% while balancing growth and inflation concerns.', 'Markets', 'Rajesh Kumar', '2024-12-15', 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800', 'published'),
('22222222-2222-2222-2222-222222222002', 'Sensex Hits New High', 'Sensex and Nifty rallied on positive global cues.', 'Markets rallied strongly with broad participation across sectors.', 'Markets', 'Priya Sharma', '2024-12-14', 'https://images.unsplash.com/photo-1611287432185-1cb9243a09d7?w=800', 'published'),
('22222222-2222-2222-2222-222222222003', 'New FDI Policy for E-commerce', 'Government announces changes to boost investment.', 'Policy changes are expected to increase foreign participation.', 'Economy', 'Amit Singh', '2024-12-13', 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800', 'published'),
('22222222-2222-2222-2222-222222222004', 'Zomato Shares Surge', 'Strong quarterly performance boosted the stock.', 'Company reported revenue growth and margin improvements.', 'Corporate', 'Neha Patel', '2024-12-12', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800', 'published'),
('22222222-2222-2222-2222-222222222005', 'UPI Transactions Grow', 'UPI volumes crossed new milestones.', 'Digital payments continued strong growth momentum.', 'Startups', 'Vikram Mehta', '2024-12-11', 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800', 'published')
ON DUPLICATE KEY UPDATE
summary = VALUES(summary),
content = VALUES(content),
category = VALUES(category),
author = VALUES(author),
publish_date = VALUES(publish_date),
image_url = VALUES(image_url),
status = VALUES(status);

-- Jobs
INSERT INTO jobs (id, title, company, salary_range, location, category, employment_type, apply_link, description, posted_date, image_url, video_url, status)
VALUES
('33333333-3333-3333-3333-333333333001', 'Senior Financial Analyst', 'Goldman Sachs', '15-25 LPA', 'Mumbai', 'Finance', 'Full-time', 'https://goldmansachs.com/careers', 'Financial modeling and valuation for investment banking workflows.', '2024-12-15', NULL, NULL, 'active'),
('33333333-3333-3333-3333-333333333002', 'Investment Banking Associate', 'Morgan Stanley', '20-35 LPA', 'Bangalore', 'Finance', 'Full-time', 'https://morganstanley.com/careers', 'Deal execution, diligence, and client materials.', '2024-12-14', NULL, NULL, 'active'),
('33333333-3333-3333-3333-333333333003', 'Risk Manager', 'HDFC Bank', '12-20 LPA', 'Delhi', 'Banking', 'Full-time', 'https://hdfcbank.com/careers', 'Own risk frameworks for credit, market, and operations.', '2024-12-13', NULL, NULL, 'active'),
('33333333-3333-3333-3333-333333333004', 'Equity Research Analyst', 'ICICI Securities', '10-18 LPA', 'Mumbai', 'Stock Market', 'Full-time', 'https://icicisecurities.com/careers', 'Research listed companies and publish recommendations.', '2024-12-12', NULL, NULL, 'active'),
('33333333-3333-3333-3333-333333333005', 'Product Manager - FinTech', 'Paytm', '18-30 LPA', 'Noida', 'IT', 'Full-time', 'https://paytm.com/careers', 'Drive product roadmap for payments and financial services.', '2024-12-11', NULL, NULL, 'active')
ON DUPLICATE KEY UPDATE
salary_range = VALUES(salary_range),
location = VALUES(location),
category = VALUES(category),
employment_type = VALUES(employment_type),
apply_link = VALUES(apply_link),
description = VALUES(description),
posted_date = VALUES(posted_date),
image_url = VALUES(image_url),
video_url = VALUES(video_url),
status = VALUES(status);

-- Learning
INSERT INTO learning (id, title, description, category, difficulty_level, duration, image_url, video_url, resource_url, instructor, status)
VALUES
('44444444-4444-4444-4444-444444444001', 'IPO Basics', 'Understand how IPOs work, allocation, and listing dynamics.', 'IPO', 'beginner', '45 min', NULL, NULL, 'https://www.investopedia.com/terms/i/ipo.asp', 'Finance Hub Team', 'published'),
('44444444-4444-4444-4444-444444444002', 'Reading GMP Trends', 'Learn how to interpret GMP movements and risk signals.', 'IPO', 'intermediate', '35 min', NULL, NULL, NULL, 'Market Desk', 'published'),
('44444444-4444-4444-4444-444444444003', 'Primary vs Secondary Market', 'Differences between primary issuance and listed market trading.', 'Markets', 'beginner', '30 min', NULL, NULL, NULL, 'Finance Hub Team', 'published')
ON DUPLICATE KEY UPDATE
description = VALUES(description),
category = VALUES(category),
difficulty_level = VALUES(difficulty_level),
duration = VALUES(duration),
image_url = VALUES(image_url),
video_url = VALUES(video_url),
resource_url = VALUES(resource_url),
instructor = VALUES(instructor),
status = VALUES(status);

-- Affiliate links
INSERT INTO affiliate_links (id, title, type, image_url, target_url, status, show_on_pages)
VALUES
('55555555-5555-5555-5555-555555555001', 'Zerodha - Open Demat Account', 'text', NULL, 'https://zerodha.com/open-account', 'active', JSON_ARRAY('home','ipos','ipo-gmp')),
('55555555-5555-5555-5555-555555555002', 'Upstox - Free Account Opening', 'text', NULL, 'https://upstox.com/open-account', 'active', JSON_ARRAY('home','news')),
('55555555-5555-5555-5555-555555555003', 'ICICI Direct - Demat Account', 'text', NULL, 'https://icicidirect.com/open-account', 'active', JSON_ARRAY('home','jobs'))
ON DUPLICATE KEY UPDATE
title = VALUES(title),
type = VALUES(type),
image_url = VALUES(image_url),
target_url = VALUES(target_url),
status = VALUES(status),
show_on_pages = VALUES(show_on_pages);

-- GMP history
INSERT INTO ipo_gmp_history (id, ipo_id, gmp_value, date, trend)
VALUES
('66666666-6666-6666-6666-666666666001', '11111111-1111-1111-1111-111111111001', 78, '2024-12-15', 'up'),
('66666666-6666-6666-6666-666666666002', '11111111-1111-1111-1111-111111111001', 75, '2024-12-14', 'up'),
('66666666-6666-6666-6666-666666666003', '11111111-1111-1111-1111-111111111002', 25, '2024-12-15', 'up'),
('66666666-6666-6666-6666-666666666004', '11111111-1111-1111-1111-111111111003', 130, '2024-12-15', 'up'),
('66666666-6666-6666-6666-666666666005', '11111111-1111-1111-1111-111111111004', 60, '2024-12-15', 'up'),
('66666666-6666-6666-6666-666666666006', '11111111-1111-1111-1111-111111111005', 70, '2024-12-15', 'up')
ON DUPLICATE KEY UPDATE
gmp_value = VALUES(gmp_value),
trend = VALUES(trend);

-- Dashboard stats
INSERT INTO dashboard_stats (id, total_ipos, active_ipos, total_news, total_jobs, total_referrals, total_earnings, last_updated)
VALUES ('00000000-0000-0000-0000-000000000001', 5, 1, 5, 5, 0, 0, NOW())
ON DUPLICATE KEY UPDATE
total_ipos = VALUES(total_ipos),
active_ipos = VALUES(active_ipos),
total_news = VALUES(total_news),
total_jobs = VALUES(total_jobs),
total_referrals = VALUES(total_referrals),
total_earnings = VALUES(total_earnings),
last_updated = VALUES(last_updated);

-- Market ticker seed
INSERT INTO mock_ticker_data (id, symbol, name, price, `change`, change_percent, last_updated)
VALUES
('77777777-7777-7777-7777-777777777001', 'BSE:SENSEX', 'Sensex', 73500.25, 150.75, 0.21, NOW()),
('77777777-7777-7777-7777-777777777002', 'NSE:NIFTY', 'Nifty 50', 22450.80, 85.40, 0.38, NOW()),
('77777777-7777-7777-7777-777777777003', 'NSE:BANKNIFTY', 'Bank Nifty', 48250.60, 125.30, 0.26, NOW()),
('77777777-7777-7777-7777-777777777004', 'FX_IDC:USDINR', 'USD/INR', 87.45, 0.15, 0.17, NOW())
ON DUPLICATE KEY UPDATE
symbol = VALUES(symbol),
name = VALUES(name),
price = VALUES(price),
`change` = VALUES(`change`),
change_percent = VALUES(change_percent),
last_updated = VALUES(last_updated);

SELECT 'MySQL seed data inserted successfully' AS status;
