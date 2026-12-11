-- ==========================================================
-- Expense Tracker Analytics - Esquema de base de datos
-- Compatible con MySQL 8+ y MariaDB 10.4+ (probado en MariaDB/XAMPP)
-- Uso: mysql -u <usuario> -h 127.0.0.1 -p < database/schema.sql
-- ==========================================================

CREATE DATABASE IF NOT EXISTS expense_tracker
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE expense_tracker;

-- ----------------------------------------------------------
-- users: cuentas de usuario (autenticacion via Express/JWT)
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- categories: categorias de ingreso/gasto por usuario
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
    id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id       INT UNSIGNED NOT NULL,
    name          VARCHAR(80) NOT NULL,
    type          ENUM('income', 'expense') NOT NULL,
    monthly_limit DECIMAL(12, 2) NULL,
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_categories_user_name (user_id, name),
    KEY idx_categories_user (user_id),
    CONSTRAINT fk_categories_user
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT chk_categories_monthly_limit
        CHECK (monthly_limit IS NULL OR monthly_limit >= 0)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- transactions: movimientos transaccionales (CRUD via Express)
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS transactions (
    id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id          INT UNSIGNED NOT NULL,
    category_id      INT UNSIGNED NOT NULL,
    amount           DECIMAL(12, 2) NOT NULL,
    type             ENUM('income', 'expense') NOT NULL,
    description      VARCHAR(255) NULL,
    transaction_date DATE NOT NULL,
    created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_transactions_user_date (user_id, transaction_date),
    KEY idx_transactions_category (category_id),
    KEY idx_transactions_date (transaction_date),
    CONSTRAINT fk_transactions_user
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_transactions_category
        FOREIGN KEY (category_id) REFERENCES categories (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT chk_transactions_amount
        CHECK (amount > 0)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- analytics_results: salidas del motor Python (FastAPI)
--   analysis_type = 'anomaly'  -> reference_id = transaccion anomala
--   analysis_type = 'forecast' -> reference_id = NULL
--   payload = JSON con el detalle calculado por pandas/sklearn
-- ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS analytics_results (
    id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id       INT UNSIGNED NOT NULL,
    analysis_type ENUM('anomaly', 'forecast') NOT NULL,
    reference_id  BIGINT UNSIGNED NULL,
    payload       JSON NOT NULL,
    generated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_analytics_user_type (user_id, analysis_type),
    KEY idx_analytics_generated (generated_at),
    KEY idx_analytics_reference (reference_id),
    CONSTRAINT fk_analytics_user
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_analytics_transaction
        FOREIGN KEY (reference_id) REFERENCES transactions (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
