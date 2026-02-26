-- Test Simple Query
-- Run this to verify basic database access

-- Test 1: Simple select query
SELECT 'Testing basic query' as status;

-- Test 2: Check if we can read ipos table
SELECT COUNT(*) as ipo_count FROM ipos;

-- Test 3: Try to select one IPO
SELECT company_name, price_band, status FROM ipos LIMIT 1;
