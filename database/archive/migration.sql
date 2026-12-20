USE sportify_studio;

-- Check existing columns and indexes first.
SHOW COLUMNS FROM orders;
SHOW INDEX FROM orders;

-- Run each statement separately only if
-- the corresponding column or index is missing.

ALTER TABLE orders
ADD COLUMN request_id VARCHAR(64) DEFAULT NULL;

ALTER TABLE orders
ADD COLUMN request_hash CHAR(64) DEFAULT NULL;

ALTER TABLE orders
ADD UNIQUE KEY unique_order_request
(user_id, request_id);