-- Add allotment_date support to ipos table (MySQL)

ALTER TABLE ipos
ADD COLUMN IF NOT EXISTS allotment_date DATE NULL;

-- Ensure status column supports all expected values.
ALTER TABLE ipos
MODIFY COLUMN status ENUM('upcoming', 'ongoing', 'closing_today', 'allotment', 'allotted', 'listing_today', 'listed', 'closed') NOT NULL;

SET @idx_status_exists := (
  SELECT COUNT(*)
  FROM information_schema.statistics
  WHERE table_schema = DATABASE()
    AND table_name = 'ipos'
    AND index_name = 'idx_ipos_status'
);
SET @sql_status := IF(@idx_status_exists = 0,
  'CREATE INDEX idx_ipos_status ON ipos(status)',
  'SELECT 1');
PREPARE stmt_status FROM @sql_status;
EXECUTE stmt_status;
DEALLOCATE PREPARE stmt_status;

SET @idx_allotment_exists := (
  SELECT COUNT(*)
  FROM information_schema.statistics
  WHERE table_schema = DATABASE()
    AND table_name = 'ipos'
    AND index_name = 'idx_ipos_allotment_date'
);
SET @sql_allotment := IF(@idx_allotment_exists = 0,
  'CREATE INDEX idx_ipos_allotment_date ON ipos(allotment_date)',
  'SELECT 1');
PREPARE stmt_allotment FROM @sql_allotment;
EXECUTE stmt_allotment;
DEALLOCATE PREPARE stmt_allotment;

SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = DATABASE()
  AND table_name = 'ipos'
  AND column_name IN ('allotment_date', 'status');
