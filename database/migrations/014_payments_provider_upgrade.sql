-- Additive Migration 014: Payment status history for Phase D PaymentProvider layer
-- Zero data loss; compatible with MySQL 8.0+ / 9.x / TiDB Cloud.

CREATE TABLE IF NOT EXISTS payment_status_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    payment_id INT NOT NULL,
    order_id VARCHAR(50) NOT NULL,
    provider VARCHAR(40) NOT NULL,
    status VARCHAR(30) NOT NULL,
    note VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_pay_hist_order (order_id),
    INDEX idx_pay_hist_payment (payment_id),
    CONSTRAINT fk_pay_hist_payment
        FOREIGN KEY (payment_id) REFERENCES payments(id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Rollback note:
--   DROP TABLE IF EXISTS payment_status_history;
