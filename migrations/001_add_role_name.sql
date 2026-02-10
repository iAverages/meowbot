-- Migration: Add role_name column to user_roles table
ALTER TABLE user_roles ADD COLUMN role_name TEXT;
