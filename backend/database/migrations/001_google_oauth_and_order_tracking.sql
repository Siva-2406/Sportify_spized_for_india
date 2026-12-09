-- SPORTIFY INDIA – ADDITIVE MIGRATION 001
-- Adds Google OAuth user fields and full Order Tracking / History tables
-- Non-destructive: preserves existing teammates' users and orders tables.

USE sportify_studio;

-- 1. Extend users table for Google OAuth (and nullable password_hash for OAuth-only users)
ALTER TABLE users
  MODIFY COLUMN password_hash VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS google_sub VARCHAR(255) NULL UNIQUE,
  ADD COLUMN IF NOT EXISTS picture_url VARCHAR(512) NULL,
  ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS auth_provider ENUM('local', 'google', 'hybrid') NOT NULL DEFAULT 'local',
  ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP NULL;

-- 2. Extend orders table for tracking, delivery, and pricing breakdown
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS order_reference VARCHAR(64) NULL,
  ADD COLUMN IF NOT EXISTS discount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS courier_partner VARCHAR(100) NULL,
  ADD COLUMN IF NOT EXISTS tracking_number VARCHAR(100) NULL,
  ADD COLUMN IF NOT EXISTS expected_delivery_date DATE NULL,
  ADD COLUMN IF NOT EXISTS cancellation_reason VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- 3. Order status audit history table (used for the 9-stage customer tracking timeline)
CREATE TABLE IF NOT EXISTS order_status_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(50) NOT NULL,
  stage VARCHAR(50) NOT NULL,
  status VARCHAR(30) NOT NULL,
  note VARCHAR(255) NULL,
  changed_by_user_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_order_history_order_id (order_id),
  CONSTRAINT fk_order_history_order
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
    ON DELETE CASCADE
);

-- 4. Optional normalized payments table for verified payment transactions
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(50) NOT NULL,
  provider VARCHAR(40) NOT NULL,
  transaction_id VARCHAR(120) NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  paid_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_payments_order_id (order_id),
  CONSTRAINT fk_payments_order
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
    ON DELETE CASCADE
);
