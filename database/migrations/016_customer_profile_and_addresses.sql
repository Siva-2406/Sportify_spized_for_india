-- Additive migration: Customer Profile Fields, Saved Delivery Addresses, and Order Address Coordinates
-- Safe to run on existing databases; NEVER drops or renames existing columns or tables.

-- 1. Extend users table with customer profile fields
ALTER TABLE users
  ADD COLUMN mobile_number VARCHAR(20) NULL AFTER email,
  ADD COLUMN state VARCHAR(100) NULL AFTER mobile_number,
  ADD COLUMN district VARCHAR(100) NULL AFTER state,
  ADD COLUMN terms_accepted_at TIMESTAMP NULL AFTER district,
  ADD COLUMN updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

-- 2. Saved customer delivery addresses table (with exact map coordinates)
CREATE TABLE IF NOT EXISTS customer_addresses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  address_label ENUM('Home', 'Work', 'Other') NOT NULL DEFAULT 'Home',
  recipient_name VARCHAR(100) NOT NULL,
  mobile_number VARCHAR(20) NOT NULL,
  house_building VARCHAR(150) NOT NULL,
  street_area VARCHAR(200) NOT NULL,
  locality_village VARCHAR(150) NOT NULL,
  landmark VARCHAR(150) NULL,
  state VARCHAR(100) NOT NULL,
  district VARCHAR(100) NOT NULL,
  city_town VARCHAR(100) NOT NULL,
  pincode CHAR(6) NOT NULL,
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  formatted_address VARCHAR(500) NULL,
  map_provider VARCHAR(40) NULL,
  location_accuracy VARCHAR(40) NULL,
  location_selected_at TIMESTAMP NULL,
  is_default TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_customer_addresses_customer (customer_id),
  INDEX idx_customer_addresses_state_district (state, district),
  CONSTRAINT fk_customer_addresses_user FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 3. Immutable delivery-address snapshot coordinates on orders
ALTER TABLE orders
  ADD COLUMN delivery_latitude DECIMAL(10,7) NULL AFTER customer_details,
  ADD COLUMN delivery_longitude DECIMAL(10,7) NULL AFTER delivery_latitude,
  ADD COLUMN delivery_formatted_address VARCHAR(500) NULL AFTER delivery_longitude,
  ADD COLUMN delivery_map_provider VARCHAR(40) NULL AFTER delivery_formatted_address;
