CREATE TABLE IF NOT EXISTS custom_designs (
    design_id VARCHAR(64) PRIMARY KEY,
    user_id INT NOT NULL,
    product_id VARCHAR(150) NOT NULL,
    title VARCHAR(150) NOT NULL,
    design_data JSON NOT NULL,
    preview_data LONGTEXT NULL,
    review_status ENUM('draft','pending','approved','revision_requested') NOT NULL DEFAULT 'draft',
    review_notes VARCHAR(1000) NULL,
    reviewed_by INT NULL,
    submitted_at DATETIME NULL,
    reviewed_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_design_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_design_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_design_user (user_id, updated_at),
    INDEX idx_design_status (review_status, submitted_at),
    INDEX idx_design_product (product_id)
);

CREATE TABLE IF NOT EXISTS design_review_logs (
    id VARCHAR(64) PRIMARY KEY,
    design_id VARCHAR(64) NOT NULL,
    admin_user_id INT NULL,
    previous_status VARCHAR(30) NOT NULL,
    new_status VARCHAR(30) NOT NULL,
    notes VARCHAR(1000) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_design_log_admin FOREIGN KEY (admin_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_design_log (design_id, created_at)
);