-- ==========================================================
-- Seed de datos de prueba - Expense Tracker Analytics
-- Genera ~4 meses de movimientos para un usuario demo.
-- Incluye 3 gastos anomalos a proposito para el motor de Python.
--
-- Usuario demo:  demo@expense.test
-- Password:      secret123
-- Re-ejecutable: borra y recrea solo los datos del usuario demo.
--
-- Uso: mysql -u expense_user -h 127.0.0.1 -p < database/seed.sql
-- ==========================================================

USE expense_tracker;
SET NAMES utf8mb4;

-- Borrado seguro del usuario demo (hijos primero, por las FKs)
SET @existing_user := (SELECT id FROM users WHERE email = 'demo@expense.test');
DELETE FROM analytics_results WHERE user_id = @existing_user;
DELETE FROM transactions      WHERE user_id = @existing_user;
DELETE FROM categories        WHERE user_id = @existing_user;
DELETE FROM users             WHERE id = @existing_user;

-- Usuario demo
INSERT INTO users (name, email, password_hash)
VALUES ('Demo User', 'demo@expense.test', '$2b$10$b6ww39A26P5Bf8nMQGfHGOYBytcC2iLBlYEsBcCckCytRiq6m/hgC');
SET @user_id := LAST_INSERT_ID();

-- Categorias
INSERT INTO categories (user_id, name, type, monthly_limit) VALUES
  (@user_id, 'Salario', 'income', NULL),
  (@user_id, 'Freelance', 'income', NULL),
  (@user_id, 'Comida', 'expense', 500),
  (@user_id, 'Transporte', 'expense', 200),
  (@user_id, 'Vivienda', 'expense', 800),
  (@user_id, 'Servicios', 'expense', 150),
  (@user_id, 'Ocio', 'expense', 250),
  (@user_id, 'Salud', 'expense', 100);

SET @cat_salario := (SELECT id FROM categories WHERE user_id = @user_id AND name = 'Salario');
SET @cat_freelance := (SELECT id FROM categories WHERE user_id = @user_id AND name = 'Freelance');
SET @cat_comida := (SELECT id FROM categories WHERE user_id = @user_id AND name = 'Comida');
SET @cat_transporte := (SELECT id FROM categories WHERE user_id = @user_id AND name = 'Transporte');
SET @cat_vivienda := (SELECT id FROM categories WHERE user_id = @user_id AND name = 'Vivienda');
SET @cat_servicios := (SELECT id FROM categories WHERE user_id = @user_id AND name = 'Servicios');
SET @cat_ocio := (SELECT id FROM categories WHERE user_id = @user_id AND name = 'Ocio');
SET @cat_salud := (SELECT id FROM categories WHERE user_id = @user_id AND name = 'Salud');

-- Transacciones (104 movimientos, ago-dic 2026)
INSERT INTO transactions (user_id, category_id, amount, type, description, transaction_date) VALUES
  (@user_id, @cat_salario, 2595.95, 'income', 'Salario mensual', '2026-08-01'),
  (@user_id, @cat_comida, 37.66, 'expense', 'Delivery', '2026-08-01'),
  (@user_id, @cat_vivienda, 800.00, 'expense', 'Alquiler', '2026-08-05'),
  (@user_id, @cat_ocio, 42.84, 'expense', 'Streaming', '2026-08-05'),
  (@user_id, @cat_comida, 15.47, 'expense', 'Panaderia', '2026-08-06'),
  (@user_id, @cat_freelance, 708.73, 'income', 'Consultoria', '2026-08-06'),
  (@user_id, @cat_comida, 43.65, 'expense', 'Panaderia', '2026-08-07'),
  (@user_id, @cat_ocio, 59.52, 'expense', 'Videojuego', '2026-08-07'),
  (@user_id, @cat_comida, 17.02, 'expense', 'Delivery', '2026-08-09'),
  (@user_id, @cat_freelance, 411.21, 'income', 'Consultoria', '2026-08-09'),
  (@user_id, @cat_servicios, 101.33, 'expense', 'Agua', '2026-08-10'),
  (@user_id, @cat_transporte, 12.29, 'expense', 'Metro', '2026-08-10'),
  (@user_id, @cat_comida, 43.23, 'expense', 'Almuerzo', '2026-08-11'),
  (@user_id, @cat_comida, 52.66, 'expense', 'Cena', '2026-08-12'),
  (@user_id, @cat_ocio, 60.16, 'expense', 'Concierto', '2026-08-13'),
  (@user_id, @cat_comida, 13.48, 'expense', 'Cena', '2026-08-16'),
  (@user_id, @cat_comida, 13.73, 'expense', 'Mercado', '2026-08-18'),
  (@user_id, @cat_transporte, 18.17, 'expense', 'Metro', '2026-08-18'),
  (@user_id, @cat_ocio, 64.83, 'expense', 'Salida con amigos', '2026-08-19'),
  (@user_id, @cat_comida, 21.53, 'expense', 'Supermercado', '2026-08-24'),
  (@user_id, @cat_salud, 63.12, 'expense', 'Gimnasio', '2026-08-24'),
  (@user_id, @cat_transporte, 14.03, 'expense', 'Peaje', '2026-08-26'),
  (@user_id, @cat_comida, 51.91, 'expense', 'Almuerzo', '2026-08-28'),
  (@user_id, @cat_transporte, 16.23, 'expense', 'Gasolina', '2026-08-28'),
  (@user_id, @cat_transporte, 7.82, 'expense', 'Peaje', '2026-08-30'),
  (@user_id, @cat_transporte, 18.29, 'expense', 'Bus', '2026-08-31'),
  (@user_id, @cat_salario, 2547.49, 'income', 'Salario mensual', '2026-09-01'),
  (@user_id, @cat_comida, 26.55, 'expense', 'Supermercado', '2026-09-01'),
  (@user_id, @cat_transporte, 6.45, 'expense', 'Peaje', '2026-09-01'),
  (@user_id, @cat_ocio, 70.24, 'expense', 'Videojuego', '2026-09-01'),
  (@user_id, @cat_salud, 80.78, 'expense', 'Gimnasio', '2026-09-01'),
  (@user_id, @cat_transporte, 23.88, 'expense', 'Bus', '2026-09-02'),
  (@user_id, @cat_comida, 51.24, 'expense', 'Supermercado', '2026-09-03'),
  (@user_id, @cat_transporte, 14.47, 'expense', 'Peaje', '2026-09-03'),
  (@user_id, @cat_transporte, 20.63, 'expense', 'Peaje', '2026-09-04'),
  (@user_id, @cat_ocio, 79.44, 'expense', 'Salida con amigos', '2026-09-04'),
  (@user_id, @cat_vivienda, 800.00, 'expense', 'Alquiler', '2026-09-05'),
  (@user_id, @cat_comida, 23.25, 'expense', 'Delivery', '2026-09-07'),
  (@user_id, @cat_transporte, 23.62, 'expense', 'Peaje', '2026-09-07'),
  (@user_id, @cat_ocio, 26.29, 'expense', 'Videojuego', '2026-09-07'),
  (@user_id, @cat_servicios, 120.89, 'expense', 'Telefono', '2026-09-10'),
  (@user_id, @cat_comida, 60.14, 'expense', 'Supermercado', '2026-09-10'),
  (@user_id, @cat_transporte, 24.22, 'expense', 'Taxi', '2026-09-12'),
  (@user_id, @cat_comida, 58.05, 'expense', 'Supermercado', '2026-09-14'),
  (@user_id, @cat_freelance, 364.15, 'income', 'Consultoria', '2026-09-14'),
  (@user_id, @cat_transporte, 20.52, 'expense', 'Taxi', '2026-09-16'),
  (@user_id, @cat_transporte, 19.27, 'expense', 'Taxi', '2026-09-17'),
  (@user_id, @cat_comida, 58.77, 'expense', 'Cafe', '2026-09-18'),
  (@user_id, @cat_comida, 16.96, 'expense', 'Delivery', '2026-09-22'),
  (@user_id, @cat_comida, 21.04, 'expense', 'Almuerzo', '2026-09-23'),
  (@user_id, @cat_transporte, 16.72, 'expense', 'Peaje', '2026-09-24'),
  (@user_id, @cat_ocio, 29.40, 'expense', 'Streaming', '2026-09-24'),
  (@user_id, @cat_comida, 28.05, 'expense', 'Panaderia', '2026-09-25'),
  (@user_id, @cat_comida, 52.44, 'expense', 'Delivery', '2026-09-27'),
  (@user_id, @cat_salario, 2496.40, 'income', 'Salario mensual', '2026-10-01'),
  (@user_id, @cat_salud, 88.50, 'expense', 'Farmacia', '2026-10-02'),
  (@user_id, @cat_comida, 39.35, 'expense', 'Almuerzo', '2026-10-04'),
  (@user_id, @cat_vivienda, 800.00, 'expense', 'Alquiler', '2026-10-05'),
  (@user_id, @cat_comida, 50.05, 'expense', 'Supermercado', '2026-10-05'),
  (@user_id, @cat_servicios, 114.23, 'expense', 'Telefono', '2026-10-10'),
  (@user_id, @cat_transporte, 19.43, 'expense', 'Gasolina', '2026-10-10'),
  (@user_id, @cat_salud, 44.59, 'expense', 'Consulta medica', '2026-10-10'),
  (@user_id, @cat_salud, 50.96, 'expense', 'Gimnasio', '2026-10-11'),
  (@user_id, @cat_comida, 26.55, 'expense', 'Delivery', '2026-10-12'),
  (@user_id, @cat_comida, 51.27, 'expense', 'Almuerzo', '2026-10-16'),
  (@user_id, @cat_comida, 48.35, 'expense', 'Cafe', '2026-10-17'),
  (@user_id, @cat_comida, 16.81, 'expense', 'Supermercado', '2026-10-19'),
  (@user_id, @cat_comida, 37.61, 'expense', 'Supermercado', '2026-10-20'),
  (@user_id, @cat_ocio, 550.00, 'expense', 'Compra de consola (gasto atipico)', '2026-10-20'),
  (@user_id, @cat_comida, 58.58, 'expense', 'Mercado', '2026-10-21'),
  (@user_id, @cat_comida, 18.05, 'expense', 'Panaderia', '2026-10-23'),
  (@user_id, @cat_comida, 48.13, 'expense', 'Cena', '2026-10-24'),
  (@user_id, @cat_transporte, 18.44, 'expense', 'Peaje', '2026-10-26'),
  (@user_id, @cat_comida, 13.87, 'expense', 'Almuerzo', '2026-10-28'),
  (@user_id, @cat_comida, 16.74, 'expense', 'Cafe', '2026-10-31'),
  (@user_id, @cat_transporte, 6.86, 'expense', 'Gasolina', '2026-10-31'),
  (@user_id, @cat_salario, 2591.02, 'income', 'Salario mensual', '2026-11-01'),
  (@user_id, @cat_comida, 56.28, 'expense', 'Supermercado', '2026-11-03'),
  (@user_id, @cat_comida, 12.62, 'expense', 'Panaderia', '2026-11-04'),
  (@user_id, @cat_vivienda, 800.00, 'expense', 'Alquiler', '2026-11-05'),
  (@user_id, @cat_comida, 19.32, 'expense', 'Mercado', '2026-11-08'),
  (@user_id, @cat_transporte, 8.71, 'expense', 'Gasolina', '2026-11-09'),
  (@user_id, @cat_servicios, 88.72, 'expense', 'Agua', '2026-11-10'),
  (@user_id, @cat_comida, 41.56, 'expense', 'Cafe', '2026-11-14'),
  (@user_id, @cat_salud, 55.20, 'expense', 'Farmacia', '2026-11-15'),
  (@user_id, @cat_comida, 480.00, 'expense', 'Cena de aniversario (gasto atipico)', '2026-11-15'),
  (@user_id, @cat_comida, 35.36, 'expense', 'Panaderia', '2026-11-17'),
  (@user_id, @cat_freelance, 630.89, 'income', 'Diseno web', '2026-11-18'),
  (@user_id, @cat_comida, 33.02, 'expense', 'Cafe', '2026-11-21'),
  (@user_id, @cat_ocio, 89.60, 'expense', 'Cine', '2026-11-21'),
  (@user_id, @cat_transporte, 22.66, 'expense', 'Peaje', '2026-11-22'),
  (@user_id, @cat_transporte, 23.88, 'expense', 'Gasolina', '2026-11-25'),
  (@user_id, @cat_comida, 63.58, 'expense', 'Panaderia', '2026-11-27'),
  (@user_id, @cat_ocio, 50.79, 'expense', 'Concierto', '2026-11-27'),
  (@user_id, @cat_salario, 2471.60, 'income', 'Salario mensual', '2026-12-01'),
  (@user_id, @cat_transporte, 8.76, 'expense', 'Taxi', '2026-12-02'),
  (@user_id, @cat_ocio, 20.46, 'expense', 'Concierto', '2026-12-03'),
  (@user_id, @cat_transporte, 280.00, 'expense', 'Reparacion de coche (gasto atipico)', '2026-12-03'),
  (@user_id, @cat_vivienda, 800.00, 'expense', 'Alquiler', '2026-12-05'),
  (@user_id, @cat_comida, 12.41, 'expense', 'Delivery', '2026-12-06'),
  (@user_id, @cat_transporte, 10.36, 'expense', 'Bus', '2026-12-07'),
  (@user_id, @cat_transporte, 8.06, 'expense', 'Metro', '2026-12-08'),
  (@user_id, @cat_servicios, 96.36, 'expense', 'Internet', '2026-12-10'),
  (@user_id, @cat_comida, 56.21, 'expense', 'Mercado', '2026-12-10');
