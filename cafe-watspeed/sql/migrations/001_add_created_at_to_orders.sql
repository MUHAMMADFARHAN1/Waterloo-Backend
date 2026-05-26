-- Migration 001: Add created_at column to orders
-- Run this against an EXISTING database (do NOT re-run create-tables.sql — it drops all data).
-- Safe to run more than once: IF NOT EXISTS prevents duplicate-column errors.
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
