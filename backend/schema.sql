CREATE DATABASE IF NOT EXISTS yohannes_portfolio
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE yohannes_portfolio;

CREATE TABLE IF NOT EXISTS portfolio_content (
  id VARCHAR(32) PRIMARY KEY,
  payload LONGTEXT NOT NULL,
  revision INT UNSIGNED NOT NULL DEFAULT 1,
  CONSTRAINT portfolio_content_json CHECK (JSON_VALID(payload))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS admin_users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(200) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sessions (
  id CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  admin_id BIGINT UNSIGNED NOT NULL,
  expires_at BIGINT NOT NULL,
  credential_version CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  INDEX sessions_expires_at (expires_at),
  INDEX sessions_admin_id (admin_id),
  CONSTRAINT sessions_admin_fk FOREIGN KEY (admin_id)
    REFERENCES admin_users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS inquiries (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(200) NOT NULL,
  service VARCHAR(100) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('new', 'read', 'archived') NOT NULL DEFAULT 'new',
  created_at BIGINT NOT NULL,
  INDEX inquiries_created_at (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rate_limits (
  id CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  hits INT UNSIGNED NOT NULL,
  expires_at BIGINT NOT NULL,
  INDEX rate_limits_expires_at (expires_at)
) ENGINE=InnoDB;

-- Run on the existing portfolio database. This is additive and safe to rerun.
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  admin_id BIGINT UNSIGNED NOT NULL,
  credential_version CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  endpoint TEXT NOT NULL,
  p256dh VARCHAR(128) CHARACTER SET ascii NOT NULL,
  auth VARCHAR(64) CHARACTER SET ascii NOT NULL,
  updated_at BIGINT NOT NULL,
  INDEX push_subscriptions_admin (admin_id),
  CONSTRAINT push_subscriptions_admin_fk FOREIGN KEY (admin_id)
    REFERENCES admin_users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Create or reset an admin account in MySQL Workbench. Replace the two values below.
SET @admin_username = 'admin';
SET @admin_password = 'REPLACE_WITH_A_STRONG_PASSWORD';
SET @admin_salt = LOWER(HEX(RANDOM_BYTES(16)));
INSERT INTO admin_users (username, password_hash)
VALUES (
  @admin_username,
  CONCAT('sha256:', @admin_salt, ':', SHA2(CONCAT(@admin_salt, @admin_password), 256))
)
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash);
SET @admin_password = NULL;
SET @admin_salt = NULL;

