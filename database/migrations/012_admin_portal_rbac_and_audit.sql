-- Additive Migration 012: RBAC roles, active flag, audit logs, security events,
-- inventory variants/adjustments, and admin settings.
-- 100% additive: zero dropped tables, zero dropped columns, zero data loss.

-- 1. Extend users.role to support all 5 roles (existing users keep their role)
ALTER TABLE users
    MODIFY COLUMN role ENUM('customer', 'admin', 'production', 'team', 'support')
        NOT NULL DEFAULT 'customer';

-- 2. Add is_active flag (run once on MySQL 8.0+ / 9.x if column doesn't exist)
ALTER TABLE users
    ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1;

-- 3. Audit logs for admin/staff actions & role promotions
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(64) PRIMARY KEY,
    actor_user_id INT NULL,
    actor_email VARCHAR(255) NULL,
    action VARCHAR(120) NOT NULL,
    entity_type VARCHAR(80) NOT NULL,
    entity_id VARCHAR(150) NULL,
    before_summary JSON NULL,
    after_summary JSON NULL,
    ip_address VARCHAR(64) NULL,
    user_agent VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_actor (actor_user_id),
    INDEX idx_audit_entity (entity_type, entity_id),
    INDEX idx_audit_created (created_at),
    CONSTRAINT fk_audit_actor FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 4. Security events (rejected admin Google sign-ins, etc. — never store tokens!)
CREATE TABLE IF NOT EXISTS security_events (
    id VARCHAR(64) PRIMARY KEY,
    event_type VARCHAR(80) NOT NULL,
    email VARCHAR(255) NULL,
    ip_address VARCHAR(64) NULL,
    detail VARCHAR(500) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_security_type (event_type, created_at),
    INDEX idx_security_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 5. Product variants (sizes & stock per product)
CREATE TABLE IF NOT EXISTS product_variants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id VARCHAR(150) NOT NULL,
    size VARCHAR(32) NOT NULL,
    sku VARCHAR(120) NULL,
    price_override DECIMAL(10,2) NULL,
    stock_qty INT NOT NULL DEFAULT 25,
    low_stock_threshold INT NOT NULL DEFAULT 5,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_product_size (product_id, size),
    INDEX idx_variants_stock (stock_qty, low_stock_threshold),
    CONSTRAINT fk_variant_product FOREIGN KEY (product_id) REFERENCES catalog_products(product_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 6. Stock adjustment history
CREATE TABLE IF NOT EXISTS stock_adjustments (
    id VARCHAR(64) PRIMARY KEY,
    product_id VARCHAR(150) NOT NULL,
    variant_id INT NULL,
    size VARCHAR(32) NOT NULL,
    delta INT NOT NULL,
    previous_qty INT NOT NULL,
    new_qty INT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    admin_user_id INT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_stock_adj_product (product_id, created_at),
    CONSTRAINT fk_stock_adj_admin FOREIGN KEY (admin_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 7. Seed default admin-configurable settings (idempotent — preserves existing values)
INSERT INTO app_settings (setting_key, setting_value) VALUES
    ('shipping_free_threshold', '2000'),
    ('shipping_standard_fee', '99'),
    ('name_print_fee', '100'),
    ('number_print_fee', '50'),
    ('low_stock_threshold', '5'),
    ('store_name', 'DISEK - Spized for India'),
    ('store_support_email', 'support@disek.in')
ON DUPLICATE KEY UPDATE
    setting_key = setting_key;

-- Rollback note:
--   To roll back new tables (only if empty/unneeded):
--     DROP TABLE IF EXISTS stock_adjustments, product_variants, security_events, audit_logs;
--   Do NOT shrink users.role ENUM while any user has role production/team/support.
