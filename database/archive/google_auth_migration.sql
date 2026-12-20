USE sportify_studio;

ALTER TABLE users
    MODIFY COLUMN password_hash VARCHAR(255) NULL,
    ADD COLUMN google_sub VARCHAR(255) NULL UNIQUE,
    ADD COLUMN picture_url VARCHAR(512) NULL,
    ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN auth_provider ENUM('local', 'google', 'hybrid')
        NOT NULL DEFAULT 'local',
    ADD COLUMN last_login_at TIMESTAMP NULL;