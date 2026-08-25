-- ============================================================
-- ERP Hotel y Restaurante Rosita
-- Script DDL: Creación de la base de datos y tablas
-- Autor: Lidya Julieth Lozano Cruz
-- Fecha: julio 2026
-- Motor: PostgreSQL 15
-- ============================================================

-- Crear base de datos (ejecutar conectado a la BD 'postgres')
-- CREATE DATABASE hotel_rosita;
-- \c hotel_rosita

-- ------------------------------------------------------------
-- 1. TIPO_HABITACION
-- Catálogo de tipos de habitación (sencilla, doble, suite…)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tipo_habitacion (
    id               SERIAL PRIMARY KEY,
    nombre           VARCHAR(50)    NOT NULL UNIQUE,
    descripcion      TEXT,
    precio_noche     DECIMAL(10,2)  NOT NULL CHECK (precio_noche > 0),
    capacidad        INTEGER        NOT NULL CHECK (capacidad > 0),
    created_at       TIMESTAMP      DEFAULT NOW()
);

-- ------------------------------------------------------------
-- 2. HABITACIONES
-- Habitaciones físicas del hotel, ligadas a un tipo
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS habitaciones (
    id               SERIAL PRIMARY KEY,
    numero           VARCHAR(10)    NOT NULL UNIQUE,
    id_tipo          INTEGER        REFERENCES tipo_habitacion(id) ON DELETE RESTRICT,
    estado           VARCHAR(20)    NOT NULL DEFAULT 'disponible'
                         CHECK (estado IN ('disponible','ocupada','mantenimiento','reservada')),
    piso             INTEGER        NOT NULL,
    created_at       TIMESTAMP      DEFAULT NOW()
);

-- ------------------------------------------------------------
-- 3. USUARIOS
-- Usuarios del sistema con autenticación JWT y control de rol
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
    id               SERIAL PRIMARY KEY,
    nombre           VARCHAR(100)   NOT NULL,
    email            VARCHAR(100)   NOT NULL UNIQUE,
    password_hash    VARCHAR(255)   NOT NULL,
    rol              VARCHAR(20)    NOT NULL
                         CHECK (rol IN ('Admin','Recepcionista','JefeBodega')),
    activo           BOOLEAN        DEFAULT TRUE,
    created_at       TIMESTAMP      DEFAULT NOW()
);

-- ------------------------------------------------------------
-- 4. CLIENTES
-- Registro de clientes del hotel y del restaurante
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS clientes (
    id               SERIAL PRIMARY KEY,
    nombre           VARCHAR(100)   NOT NULL,
    tipo_documento   VARCHAR(20)    NOT NULL DEFAULT 'CC'
                         CHECK (tipo_documento IN ('CC','CE','PA','NIT')),
    numero_documento VARCHAR(20)    NOT NULL UNIQUE,
    email            VARCHAR(100),
    telefono         VARCHAR(20),
    created_at       TIMESTAMP      DEFAULT NOW()
);

-- ------------------------------------------------------------
-- 5. INVENTARIO
-- Productos del restaurante y suministros del hotel
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS inventario (
    id               SERIAL PRIMARY KEY,
    nombre           VARCHAR(100)   NOT NULL,
    categoria        VARCHAR(50),
    precio_costo     DECIMAL(10,2)  CHECK (precio_costo >= 0),
    precio_venta     DECIMAL(10,2)  NOT NULL CHECK (precio_venta > 0),
    stock            INTEGER        NOT NULL DEFAULT 0 CHECK (stock >= 0),
    stock_minimo     INTEGER        DEFAULT 5,
    unidad           VARCHAR(20)    DEFAULT 'unidad',
    activo           BOOLEAN        DEFAULT TRUE,
    created_at       TIMESTAMP      DEFAULT NOW()
);

-- ------------------------------------------------------------
-- 6. RESERVAS
-- Reservas de habitaciones vinculadas a cliente y usuario
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reservas (
    id               SERIAL PRIMARY KEY,
    id_cliente       INTEGER        REFERENCES clientes(id)    ON DELETE RESTRICT,
    id_habitacion    INTEGER        REFERENCES habitaciones(id) ON DELETE RESTRICT,
    id_usuario       INTEGER        REFERENCES usuarios(id)    ON DELETE SET NULL,
    fecha_entrada    DATE           NOT NULL,
    fecha_salida     DATE           NOT NULL,
    estado           VARCHAR(20)    NOT NULL DEFAULT 'pendiente'
                         CHECK (estado IN ('pendiente','confirmada','activa','finalizada','cancelada')),
    total            DECIMAL(10,2)  CHECK (total >= 0),
    observaciones    TEXT,
    created_at       TIMESTAMP      DEFAULT NOW(),
    CONSTRAINT fechas_validas CHECK (fecha_salida > fecha_entrada)
);

-- ------------------------------------------------------------
-- 7. VENTAS
-- Cabecera de ventas del restaurante o servicio a habitación
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ventas (
    id               SERIAL PRIMARY KEY,
    id_cliente       INTEGER        REFERENCES clientes(id) ON DELETE SET NULL,
    id_usuario       INTEGER        REFERENCES usuarios(id) ON DELETE SET NULL,
    tipo             VARCHAR(20)    NOT NULL DEFAULT 'restaurante'
                         CHECK (tipo IN ('restaurante','servicio_habitacion')),
    mesa             VARCHAR(10),
    estado           VARCHAR(20)    NOT NULL DEFAULT 'abierta'
                         CHECK (estado IN ('abierta','cerrada','anulada')),
    total            DECIMAL(10,2)  NOT NULL DEFAULT 0 CHECK (total >= 0),
    fecha            TIMESTAMP      DEFAULT NOW()
);

-- ------------------------------------------------------------
-- 8. ITEMS_VENTA
-- Detalle de productos/servicios por venta
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS items_venta (
    id               SERIAL PRIMARY KEY,
    id_venta         INTEGER        REFERENCES ventas(id)     ON DELETE CASCADE,
    id_inventario    INTEGER        REFERENCES inventario(id) ON DELETE RESTRICT,
    descripcion      VARCHAR(200)   NOT NULL,
    cantidad         INTEGER        NOT NULL CHECK (cantidad > 0),
    precio_unitario  DECIMAL(10,2)  NOT NULL CHECK (precio_unitario > 0),
    subtotal         DECIMAL(10,2)  GENERATED ALWAYS AS (cantidad * precio_unitario) STORED
);

-- ------------------------------------------------------------
-- 9. CIERRE_CAJA
-- Registro diario de cierres de caja por usuario
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cierre_caja (
    id               SERIAL PRIMARY KEY,
    fecha            DATE           NOT NULL,
    id_usuario       INTEGER        REFERENCES usuarios(id) ON DELETE SET NULL,
    total_ventas     DECIMAL(10,2)  DEFAULT 0,
    total_reservas   DECIMAL(10,2)  DEFAULT 0,
    total_general    DECIMAL(10,2)  GENERATED ALWAYS AS (total_ventas + total_reservas) STORED,
    observaciones    TEXT,
    created_at       TIMESTAMP      DEFAULT NOW()
);

-- ------------------------------------------------------------
-- ÍNDICES para optimizar consultas frecuentes
-- ------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_habitaciones_estado   ON habitaciones(estado);
CREATE INDEX IF NOT EXISTS idx_reservas_fechas       ON reservas(fecha_entrada, fecha_salida);
CREATE INDEX IF NOT EXISTS idx_reservas_habitacion   ON reservas(id_habitacion);
CREATE INDEX IF NOT EXISTS idx_reservas_cliente      ON reservas(id_cliente);
CREATE INDEX IF NOT EXISTS idx_ventas_fecha          ON ventas(fecha);
CREATE INDEX IF NOT EXISTS idx_inventario_categoria  ON inventario(categoria);
CREATE INDEX IF NOT EXISTS idx_cierre_fecha          ON cierre_caja(fecha);

-- Verificación rápida post-creación
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
