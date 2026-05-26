-- Migration 002: Link orders to shops
-- Run this against an EXISTING database (do NOT re-run create-tables.sql — it drops all data).
-- Safe to run more than once: IF NOT EXISTS and the WHERE clause prevent errors on re-runs.
-- Adds a nullable shop_id FK to the orders table so orders can be filtered by store.
-- ON DELETE SET NULL preserves historical order data if a shop is removed.
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS shop_id INT REFERENCES shops(id) ON DELETE SET NULL;

-- Backfill: assign any pre-migration orders (shop_id IS NULL) to shop 1 (Main Shop).
-- In production you would assign each order to its actual shop; here shop 1 is the safe default.
UPDATE orders SET shop_id = 1 WHERE shop_id IS NULL;
