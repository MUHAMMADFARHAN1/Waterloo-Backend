-- ============================================
-- Cafe WatSPEED - Database Schema
-- ============================================

-- Create the database (run this separately if needed):
-- CREATE DATABASE cafe_watspeed;

-- Drop tables if they exist (in reverse dependency order)
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS reservations;
DROP TABLE IF EXISTS tables;
DROP TABLE IF EXISTS shops;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS users;

-- ============================================
-- 1. Users
-- ============================================
CREATE TABLE users (
    id       SERIAL PRIMARY KEY,
    name     VARCHAR(100) NOT NULL,
    email    VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);

-- ============================================
-- 2. Shops
-- ============================================
CREATE TABLE shops (
    id   SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

-- ============================================
-- 3. Tables (belongs to a shop)
-- ============================================
CREATE TABLE tables (
    id       SERIAL PRIMARY KEY,
    shop_id  INT NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
    capacity INT NOT NULL
);

-- ============================================
-- 4. Menu Items
-- ============================================
CREATE TABLE menu_items (
    id    SERIAL PRIMARY KEY,
    type  VARCHAR(50) NOT NULL,
    size  VARCHAR(50) NOT NULL,
    price NUMERIC(5,2) NOT NULL
);

-- ============================================
-- 5. Orders
-- ============================================
CREATE TABLE orders (
    id          SERIAL PRIMARY KEY,
    shop_id     INT REFERENCES shops(id) ON DELETE SET NULL,
    pickup_time VARCHAR(10) NOT NULL,
    status      VARCHAR(20) NOT NULL DEFAULT 'ORDERED',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- 6. Order Items (belongs to an order)
-- ============================================
CREATE TABLE order_items (
    id       SERIAL PRIMARY KEY,
    order_id INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    type     VARCHAR(50) NOT NULL,
    size     VARCHAR(50) NOT NULL,
    price    NUMERIC(5,2) NOT NULL
);

-- ============================================
-- 7. Reservations
-- ============================================
CREATE TABLE reservations (
    id               SERIAL PRIMARY KEY,
    shop_id          INT NOT NULL REFERENCES shops(id),
    table_id         INT NOT NULL REFERENCES tables(id),
    customer_name    VARCHAR(100) NOT NULL,
    reservation_time VARCHAR(30) NOT NULL,
    status           VARCHAR(20) NOT NULL DEFAULT 'CONFIRMED'
);
