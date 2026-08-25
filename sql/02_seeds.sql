-- ============================================================
-- ERP Hotel y Restaurante Rosita
-- Script DML: Datos de prueba para desarrollo
-- Autor: Lidya Julieth Lozano Cruz
-- Fecha: julio 2026
-- IMPORTANTE: Ejecutar DESPUÉS de 01_schema.sql
-- ============================================================

-- ------------------------------------------------------------
-- TIPOS DE HABITACIÓN
-- ------------------------------------------------------------
INSERT INTO tipo_habitacion (nombre, descripcion, precio_noche, capacidad) VALUES
('Sencilla',    'Habitación con una cama individual, baño privado y TV.',            80000,  1),
('Doble',       'Habitación con dos camas individuales, baño privado y TV.',         120000, 2),
('Matrimonial', 'Habitación con cama doble, baño privado, TV y minibar.',            150000, 2),
('Suite',       'Suite con sala de estar, jacuzzi, cama king y vista al jardín.',    250000, 3);

-- ------------------------------------------------------------
-- HABITACIONES
-- ------------------------------------------------------------
INSERT INTO habitaciones (numero, id_tipo, estado, piso) VALUES
('101', 1, 'disponible',   1),
('102', 1, 'disponible',   1),
('103', 2, 'disponible',   1),
('104', 2, 'mantenimiento',1),
('201', 2, 'disponible',   2),
('202', 3, 'disponible',   2),
('203', 3, 'disponible',   2),
('204', 3, 'ocupada',      2),
('301', 4, 'disponible',   3),
('302', 4, 'disponible',   3);

-- ------------------------------------------------------------
-- USUARIOS
-- Contraseñas de prueba (bcrypt hash de "Admin1234")
-- En producción se generan desde el endpoint /auth/register
-- ------------------------------------------------------------
INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES
('Administrador',    'admin@hotelrosita.com',      '$2a$10$example_hash_admin',       'Admin'),
('María Recepción',  'recepcion@hotelrosita.com',  '$2a$10$example_hash_recepcion',   'Recepcionista'),
('Carlos Bodega',    'bodega@hotelrosita.com',      '$2a$10$example_hash_bodega',      'JefeBodega');

-- ------------------------------------------------------------
-- CLIENTES
-- ------------------------------------------------------------
INSERT INTO clientes (nombre, tipo_documento, numero_documento, email, telefono) VALUES
('Pedro Ramírez Gómez',   'CC', '10234567', 'pedro.ramirez@email.com',  '3101234567'),
('Ana Lucía Torres',      'CC', '52890123', 'ana.torres@email.com',      '3209876543'),
('Empresa XYZ SAS',       'NIT','900123456','contacto@empresaxyz.com',   '6013334444'),
('Carlos Moreno Pérez',   'CC', '80567890', NULL,                        '3154567890'),
('Silvia Ortega Ruiz',    'CE', '987654',   'silvia.ortega@email.com',   '3018765432');

-- ------------------------------------------------------------
-- INVENTARIO (productos del restaurante)
-- ------------------------------------------------------------
INSERT INTO inventario (nombre, categoria, precio_costo, precio_venta, stock, stock_minimo, unidad) VALUES
('Agua mineral 500ml',   'Bebidas',    800,    2500,  48, 10, 'unidad'),
('Gaseosa lata 350ml',   'Bebidas',   1200,    3500,  36, 10, 'unidad'),
('Jugo natural naranja', 'Bebidas',   1500,    5000,  20,  5, 'vaso'),
('Cerveza nacional',     'Bebidas',   2000,    6000,  24,  6, 'unidad'),
('Bandeja paisa',        'Platos',    8000,   22000,  30, 10, 'porción'),
('Pollo a la plancha',   'Platos',    7000,   18000,  25,  8, 'porción'),
('Sopa del día',         'Platos',    3000,    9000,  40, 10, 'porción'),
('Ensalada mixta',       'Platos',    2500,    8000,  20,  5, 'porción'),
('Café tinto',           'Bebidas',    300,    1500,  50, 20, 'taza'),
('Desayuno completo',    'Platos',    5000,   14000,  20,  5, 'porción'),
('Papel higiénico x12',  'Suministros',8000,  10000,  15,  3, 'paquete'),
('Jabón de manos 250ml', 'Suministros',3500,   5000,  20,  5, 'unidad');

-- ------------------------------------------------------------
-- RESERVAS (de prueba)
-- ------------------------------------------------------------
INSERT INTO reservas (id_cliente, id_habitacion, id_usuario, fecha_entrada, fecha_salida, estado, total, observaciones) VALUES
(1, 1, 2, '2026-07-28', '2026-07-30', 'confirmada', 160000, 'Cliente solicita cama extra.'),
(2, 3, 2, '2026-07-29', '2026-08-01', 'pendiente',  360000, NULL),
(4, 8, 2, '2026-07-25', '2026-07-27', 'finalizada', 300000, 'Checkout sin novedad.');

-- ------------------------------------------------------------
-- VENTAS (del restaurante)
-- ------------------------------------------------------------
INSERT INTO ventas (id_cliente, id_usuario, tipo, mesa, estado, total) VALUES
(1, 2, 'restaurante',         'M03', 'cerrada', 30500),
(2, 2, 'restaurante',         'M07', 'abierta',     0),
(3, 2, 'servicio_habitacion', NULL,  'cerrada', 22000);

-- ------------------------------------------------------------
-- ITEMS_VENTA
-- ------------------------------------------------------------
INSERT INTO items_venta (id_venta, id_inventario, descripcion, cantidad, precio_unitario) VALUES
(1, 5,  'Bandeja paisa',       2, 22000),
(1, 1,  'Agua mineral 500ml',  2,  2500),
(1, 9,  'Café tinto',          2,  1500),
(3, 6,  'Pollo a la plancha',  1, 18000),
(3, 8,  'Ensalada mixta',      1,  8000);

-- ------------------------------------------------------------
-- CIERRE DE CAJA (ejemplo)
-- ------------------------------------------------------------
INSERT INTO cierre_caja (fecha, id_usuario, total_ventas, total_reservas, observaciones) VALUES
('2026-07-26', 1, 82500, 300000, 'Cierre sin novedades. Efectivo cuadra.');

-- Resumen de datos insertados
SELECT 'tipo_habitacion' AS tabla, COUNT(*) AS registros FROM tipo_habitacion
UNION ALL SELECT 'habitaciones',    COUNT(*) FROM habitaciones
UNION ALL SELECT 'usuarios',        COUNT(*) FROM usuarios
UNION ALL SELECT 'clientes',        COUNT(*) FROM clientes
UNION ALL SELECT 'inventario',      COUNT(*) FROM inventario
UNION ALL SELECT 'reservas',        COUNT(*) FROM reservas
UNION ALL SELECT 'ventas',          COUNT(*) FROM ventas
UNION ALL SELECT 'items_venta',     COUNT(*) FROM items_venta
UNION ALL SELECT 'cierre_caja',     COUNT(*) FROM cierre_caja
ORDER BY tabla;
