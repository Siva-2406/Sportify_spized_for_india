CREATE TABLE IF NOT EXISTS `catalog_sports` (
    `sport_slug` VARCHAR(100) NOT NULL,
    `is_active` TINYINT(1) NOT NULL DEFAULT 1,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`sport_slug`)

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;


INSERT INTO `catalog_sports` (`sport_slug`, `is_active`)
VALUES
    ('archery', 1),
    ('athletics', 1),
    ('badminton', 1),
    ('basketball', 1),
    ('boxing', 1),
    ('chess', 1),
    ('cricket', 1),
    ('football', 1),
    ('handball', 1),
    ('hockey', 1),
    ('kabaddi', 1),
    ('kho-kho', 1),
    ('swimming', 1),
    ('tennis', 1),
    ('volleyball', 1)
ON DUPLICATE KEY UPDATE
    sport_slug = catalog_sports.sport_slug;
    