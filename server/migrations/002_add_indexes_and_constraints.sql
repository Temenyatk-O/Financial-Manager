CREATE INDEX idx_transactions_user_date
    ON transactions (user_id, date DESC, created_at DESC);

CREATE INDEX idx_transactions_user_category
    ON transactions (user_id, category_id);

CREATE INDEX idx_goals_user_created
    ON goals (user_id, created_at DESC);

ALTER TABLE transactions
    ADD CONSTRAINT chk_transactions_amount_pos CHECK (amount > 0);

ALTER TABLE goals
    ADD CONSTRAINT chk_goals_target_amount_pos CHECK (target_amount > 0),
    ADD CONSTRAINT chk_goals_current_amount_nonneg CHECK (current_amount >= 0);

ALTER TABLE users
    ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE transactions
    ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE goals
    ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
