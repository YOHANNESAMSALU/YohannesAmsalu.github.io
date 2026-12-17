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
