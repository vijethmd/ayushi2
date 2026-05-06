USE ayushi_db;

SET @has_deleted_at = (
  SELECT COUNT(*)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'patients'
    AND COLUMN_NAME = 'deleted_at'
);

SET @sql = IF(
  @has_deleted_at = 0,
  'ALTER TABLE patients ADD COLUMN deleted_at DATETIME NULL AFTER first_visit_date',
  'SELECT ''patients.deleted_at already exists'' AS info'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;
