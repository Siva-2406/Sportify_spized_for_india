CREATE TABLE IF NOT EXISTS `catalog_products` (
    `product_id` VARCHAR(150) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `sport_slug` VARCHAR(100) NOT NULL,
    `garment_type` VARCHAR(100) NOT NULL,
    `price` DECIMAL(10,2) NOT NULL,
    `is_active` TINYINT(1) NOT NULL DEFAULT 1,
    `product_data` JSON NOT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`product_id`),
    KEY `idx_catalog_sport` (`sport_slug`),
    KEY `idx_catalog_active` (`is_active`),

    CONSTRAINT `catalog_products_chk_1`
        CHECK (`price` >= 0)

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;