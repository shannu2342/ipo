-- Test GMP Data in Database
-- Run this to check if GMP data actually exists in your database

-- Test 1: Check if GMP table has data
SELECT 
  'GMP Data Check' as test_name,
  COUNT(*) as total_entries,
  COUNT(DISTINCT ipo_id) as unique_ipos,
  MIN(date) as earliest_date,
  MAX(date) as latest_date
FROM ipo_gmp_history;

-- Test 2: Show recent GMP entries
SELECT 
  'Recent GMP Entries' as test_name,
  ipo_id,
  gmp_value,
  date,
  trend
FROM ipo_gmp_history 
ORDER BY date DESC 
LIMIT 10;

-- Test 3: Check IPOs with GMP
SELECT 
  'IPOs with GMP' as test_name,
  i.company_name,
  g.gmp_value as current_gmp
FROM ipos i
LEFT JOIN ipo_gmp_history g ON i.id = g.ipo_id 
WHERE g.date = (
  SELECT MAX(date) FROM ipo_gmp_history WHERE ipo_id = i.id
)
LIMIT 5;
