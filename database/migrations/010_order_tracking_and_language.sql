-- Additive Migration 010: Order tracking history, payments ledger, and user preferred language
-- Ported from Repo B migrations 001 & 002 without overwriting Repo A tables.
-- Run each ALTER statement once on standard MySQL 8.0 (MySQL 8.0 does not support ADD COLUMN IF NOT EXISTS).
-- All CREATE TABLE statements are safely idempotent.

-- 1. User preferred language (en, ta, hi, bn, mr, te)
-- Skip if column already exists.
ALTER TABLE users
    ADD COLUMN preferred_language VARCHAR(8) NOT NULL DEFAULT 'en';

-- 2. Extend orders table for tracking, delivery, and pricing breakdown
-- Skip any column that already exists.
ALTER TABLE orders
    ADD COLUMN order_reference VARCHAR(64) NULL,
    ADD COLUMN discount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    ADD COLUMN tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    ADD COLUMN courier_partner VARCHAR(100) NULL,
    ADD COLUMN tracking_number VARCHAR(100) NULL,
    ADD COLUMN expected_delivery_date DATE NULL,
    ADD COLUMN cancellation_reason VARCHAR(255) NULL,
    ADD COLUMN updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- 3. Order status audit history table (powers the multi-stage tracking timeline)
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 4. Normalized payments table (ready for Phase D Razorpay test mode + COD)
CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(50) NOT NULL,
    provider VARCHAR(40) NOT NULL,
    provider_order_id VARCHAR(120) NULL,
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
