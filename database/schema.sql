CREATE DATABASE IF NOT EXISTS sportify_studio;

USE sportify_studio;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NULL,
    role ENUM('customer', 'admin') DEFAULT 'customer',
    google_sub VARCHAR(255) NULL UNIQUE,
    picture_url VARCHAR(512) NULL,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    auth_provider ENUM('local', 'google', 'hybrid')
        NOT NULL DEFAULT 'local',
    last_login_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(50) UNIQUE NOT NULL,
    user_id INT NOT NULL,
    customer_details JSON NOT NULL,
    items JSON NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    shipping DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(30) NOT NULL,
    payment_status VARCHAR(30) DEFAULT 'Pending',
    status VARCHAR(30) DEFAULT 'Order Placed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    request_id VARCHAR(64) DEFAULT NULL,
    request_hash CHAR(64) DEFAULT NULL,

    UNIQUE KEY unique_order_request (user_id, request_id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);