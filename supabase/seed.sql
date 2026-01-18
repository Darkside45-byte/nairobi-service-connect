-- Seed script for Supabase database
-- Run with: supabase db push

-- Example: Create test services if they don't exist
INSERT INTO services (id, name, description, price, category, created_at)
VALUES
  ('svc-001', 'General Plumbing', 'Professional plumbing services', 50, 'Plumbing', NOW()),
  ('svc-002', 'Electrical Repair', 'Expert electrical repairs', 75, 'Electrical', NOW()),
  ('svc-003', 'House Cleaning', 'Deep house cleaning services', 100, 'Cleaning', NOW())
ON CONFLICT (id) DO NOTHING;
