-- Additive Migration 016: Team Pro Subscription (Rs 10 / 30 days, one-time manual renewal)
-- Zero data loss; reuses existing Phase E teams, team_roster_members, and team_quotations tables.

CREATE TABLE IF NOT EXISTS subscription_plans (
    code VARCHAR(40) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    description VARCHAR(500) NULL,
    price_inr DECIMAL(10,2) NOT NULL,
    duration_days INT NOT NULL DEFAULT 30,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO subscription_plans (code, name, description, price_inr, duration_days, currency, is_active)
VALUES (
    'team_pro',
    'Sportify Team Pro',
    'Unlocks Team Builder, CSV roster import, Bulk Orders, and advanced customization tools for 30 days. Garment prices and shipping are separate. One-time payment, no auto-renewal.',
    10.00,
    30,
    'INR',
    1
)
ON DUPLICATE KEY UPDATE code = subscription_plans.code;

CREATE TABLE IF NOT EXISTS customer_subscriptions (
    id VARCHAR(64) PRIMARY KEY,
    user_id INT NOT NULL,
    plan_code VARCHAR(40) NOT NULL DEFAULT 'team_pro',
    amount_inr DECIMAL(10,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    status ENUM('pending', 'active', 'expired', 'failed', 'cancelled') NOT NULL DEFAULT 'pending',
    start_date DATETIME NULL,
    expiry_date DATETIME NULL,
    provider VARCHAR(40) NOT NULL DEFAULT 'razorpay',
    provider_order_id VARCHAR(120) NULL,
    transaction_id VARCHAR(120) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_sub_provider_order (provider_order_id),
    INDEX idx_sub_user_status (user_id, status, expiry_date),
    CONSTRAINT fk_sub_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_sub_plan FOREIGN KEY (plan_code) REFERENCES subscription_plans(code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS subscription_transactions (
    id VARCHAR(64) PRIMARY KEY,
    subscription_id VARCHAR(64) NOT NULL,
    user_id INT NOT NULL,
    provider VARCHAR(40) NOT NULL,
    provider_order_id VARCHAR(120) NULL,
    transaction_id VARCHAR(120) NULL,
    amount_inr DECIMAL(10,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    status VARCHAR(30) NOT NULL,
    note VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_sub_tx_user (user_id, created_at),
    INDEX idx_sub_tx_sub (subscription_id),
    CONSTRAINT fk_sub_tx_sub FOREIGN KEY (subscription_id) REFERENCES customer_subscriptions(id) ON DELETE CASCADE,
    CONSTRAINT fk_sub_tx_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Rollback note (only if dropping empty tables):
--   DROP TABLE IF EXISTS subscription_transactions;
--   DROP TABLE IF EXISTS customer_subscriptions;
--   DROP TABLE IF EXISTS subscription_plans;
