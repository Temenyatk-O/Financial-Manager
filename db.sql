CREATE DATABASE financial_manager; --Creacion de la base de datos
USE financial_manager;
--Tablas que se va a usar en base de datos


--Usuarios
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categorias
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    type ENUM('income', 'expense') NOT NULL,
    UNIQUE(name, type) -- Ensures unique category names per type
);

-- Trasaciones
CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    description VARCHAR(255),
    date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- Balances de cuentas de usuarios
CREATE TABLE balances (
    user_id INT PRIMARY KEY,
    current_balance DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);



-- Metas de ahorro
CREATE TABLE goals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    target_amount DECIMAL(12,2) NOT NULL,
    current_amount DECIMAL(12,2) DEFAULT 0.00,
    monthly_contribution DECIMAL(12,2),
    deadline DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

--Datos de prueba
INSERT INTO categories (name, type) VALUES
('Salary', 'income'), ('Freelance', 'income'), ('Gift', 'income'), ('Investments Income', 'income'),
('Rent', 'expense'), ('Groceries', 'expense'), ('Utilities', 'expense'), ('Transportation', 'expense'),
('Entertainment', 'expense'), ('Dining Out', 'expense'), ('Shopping', 'expense'), ('Healthcare', 'expense'),
('Education', 'expense');

