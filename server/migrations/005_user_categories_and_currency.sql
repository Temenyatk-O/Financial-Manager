ALTER TABLE users
    ADD COLUMN currency VARCHAR(3) NOT NULL DEFAULT 'USD' AFTER email;

ALTER TABLE categories
    ADD COLUMN user_id INT NULL DEFAULT NULL AFTER id,
    DROP INDEX uq_categories_name_type,
    ADD UNIQUE KEY uq_categories_user_name_type (user_id, name, type),
    ADD INDEX idx_categories_user_type (user_id, type),
    ADD CONSTRAINT fk_categories_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
