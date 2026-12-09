-- Additive Migration 002: Multilingual User Preference + Verified Reviews & Moderation
-- Does not alter or drop existing tables in schema.sql.

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS preferred_language VARCHAR(8) NOT NULL DEFAULT 'en';

CREATE TABLE IF NOT EXISTS product_reviews (
  id VARCHAR(64) PRIMARY KEY,
  user_id INT NOT NULL,
  product_id VARCHAR(100) NOT NULL,
  product_name VARCHAR(180) NOT NULL,
  sport_slug VARCHAR(48) NOT NULL,
  sport_name VARCHAR(80) NOT NULL,
  rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title VARCHAR(140) NOT NULL,
  comment TEXT NOT NULL,
  fit_feedback ENUM('runs_small', 'true_to_size', 'runs_large') NULL,
  verified_purchase TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('approved', 'pending', 'hidden', 'rejected') NOT NULL DEFAULT 'approved',
  helpful_count INT NOT NULL DEFAULT 0,
  report_count INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_product_review (user_id, product_id),
  INDEX idx_reviews_sport_status (sport_slug, status, created_at),
  INDEX idx_reviews_product_status (product_id, status, created_at),
  CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS review_photos (
  id VARCHAR(64) PRIMARY KEY,
  review_id VARCHAR(64) NOT NULL,
  image_data LONGTEXT NOT NULL,
  sort_order TINYINT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_review_photos_review FOREIGN KEY (review_id) REFERENCES product_reviews(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS review_helpful_votes (
  review_id VARCHAR(64) NOT NULL,
  user_id INT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (review_id, user_id),
  CONSTRAINT fk_review_votes_review FOREIGN KEY (review_id) REFERENCES product_reviews(id) ON DELETE CASCADE,
  CONSTRAINT fk_review_votes_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS review_reports (
  id VARCHAR(64) PRIMARY KEY,
  review_id VARCHAR(64) NOT NULL,
  reporter_user_id INT NOT NULL,
  reason VARCHAR(200) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_review_reporter (review_id, reporter_user_id),
  CONSTRAINT fk_review_reports_review FOREIGN KEY (review_id) REFERENCES product_reviews(id) ON DELETE CASCADE,
  CONSTRAINT fk_review_reports_user FOREIGN KEY (reporter_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS review_moderation_logs (
  id VARCHAR(64) PRIMARY KEY,
  review_id VARCHAR(64) NOT NULL,
  admin_user_id INT NOT NULL,
  previous_status VARCHAR(24) NOT NULL,
  new_status VARCHAR(24) NOT NULL,
  note VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_review_mod_review FOREIGN KEY (review_id) REFERENCES product_reviews(id) ON DELETE CASCADE,
  CONSTRAINT fk_review_mod_admin FOREIGN KEY (admin_user_id) REFERENCES users(id) ON DELETE CASCADE
);
