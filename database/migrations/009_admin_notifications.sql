CREATE TABLE IF NOT EXISTS admin_notification_reads (
    admin_user_id INT NOT NULL,
    notification_id VARCHAR(191) NOT NULL,
    read_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (admin_user_id, notification_id),

    CONSTRAINT fk_notification_admin
        FOREIGN KEY (admin_user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS admin_notification_preferences (
    admin_user_id INT PRIMARY KEY,

    order_alerts BOOLEAN NOT NULL DEFAULT TRUE,
    review_alerts BOOLEAN NOT NULL DEFAULT TRUE,
    design_alerts BOOLEAN NOT NULL DEFAULT TRUE,

    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_notification_preferences_admin
        FOREIGN KEY (admin_user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);