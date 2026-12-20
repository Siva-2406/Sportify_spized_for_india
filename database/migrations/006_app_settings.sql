CREATE TABLE IF NOT EXISTS app_settings (
    setting_key VARCHAR(100) PRIMARY KEY,
    setting_value VARCHAR(255) NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO app_settings (
    setting_key,
    setting_value
)
VALUES ('chatbot_enabled', 'true')
ON DUPLICATE KEY UPDATE
    setting_key = setting_key;