-- ================================================================
-- Tall Pines Campground — Full Schema + Seed Data
-- ================================================================

-- Enums
DO $$ BEGIN
  CREATE TYPE site_type AS ENUM ('rustic', '30amp', '50amp');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE parking_type AS ENUM ('back-in', 'pull-through');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE power_type AS ENUM ('regular', '30-amp', '50-amp');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE water_type AS ENUM ('pipe', 'none');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE sewer_type AS ENUM ('hookup', 'none');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE member_role AS ENUM ('super_admin', 'campground_admin', 'staff');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE reservation_status AS ENUM ('confirmed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM ('paid', 'pending', 'refunded', 'failed');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Tables
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS campgrounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address_line1 TEXT,
  city TEXT,
  state TEXT,
  zip TEXT,
  timezone TEXT DEFAULT 'America/New_York',
  check_in_time TEXT DEFAULT '14:00',
  check_out_time TEXT DEFAULT '11:00',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS campground_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campground_id UUID NOT NULL REFERENCES campgrounds(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role member_role NOT NULL DEFAULT 'staff',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS campground_member_unique ON campground_members(campground_id, user_id);

CREATE TABLE IF NOT EXISTS sites (
  id TEXT PRIMARY KEY,
  campground_id UUID NOT NULL REFERENCES campgrounds(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  loop TEXT NOT NULL,
  type site_type NOT NULL,
  parking parking_type NOT NULL,
  power power_type NOT NULL,
  water water_type NOT NULL,
  sewer sewer_type NOT NULL,
  map_row INTEGER NOT NULL,
  map_col INTEGER NOT NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pricing_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campground_id UUID NOT NULL REFERENCES campgrounds(id) ON DELETE CASCADE UNIQUE,
  base_rates JSONB NOT NULL,
  weekend_multiplier INTEGER NOT NULL DEFAULT 125,
  holiday_multiplier INTEGER NOT NULL DEFAULT 150,
  weekly_discount_threshold INTEGER NOT NULL DEFAULT 7,
  weekly_discount_rate INTEGER NOT NULL DEFAULT 10,
  holiday_min_stay INTEGER NOT NULL DEFAULT 3,
  pull_through_premium INTEGER NOT NULL DEFAULT 1000,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS holiday_weekends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campground_id UUID NOT NULL REFERENCES campgrounds(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reservations (
  id TEXT PRIMARY KEY,
  campground_id UUID NOT NULL REFERENCES campgrounds(id) ON DELETE CASCADE,
  site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE RESTRICT,
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  status reservation_status NOT NULL DEFAULT 'confirmed',
  total_price_cents INTEGER NOT NULL,
  nightly_breakdown JSONB NOT NULL DEFAULT '[]',
  payment_status payment_status NOT NULL DEFAULT 'pending',
  payment_ref TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ================================================================
-- Seed Data
-- ================================================================

-- Fixed UUIDs for reproducible seeding
INSERT INTO users (id, email, name) VALUES
  ('00000000-0000-0000-0000-000000000099', 'admin@tallpines.com', 'Admin')
ON CONFLICT (id) DO NOTHING;

INSERT INTO campgrounds (id, name, address_line1, city, state, zip, timezone, check_in_time, check_out_time) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Tall Pines Campground', '123 Forest Road', 'Pine Valley', 'WI', '54321', 'America/Chicago', '14:00', '11:00')
ON CONFLICT (id) DO NOTHING;

INSERT INTO campground_members (campground_id, user_id, role) VALUES
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000099', 'super_admin')
ON CONFLICT ON CONSTRAINT campground_member_unique DO NOTHING;

-- Pricing rules (amounts in cents)
INSERT INTO pricing_rules (campground_id, base_rates, weekend_multiplier, holiday_multiplier, weekly_discount_threshold, weekly_discount_rate, holiday_min_stay, pull_through_premium) VALUES
  ('00000000-0000-0000-0000-000000000001', '{"rustic": 3000, "30amp": 5500, "50amp": 8000}', 125, 150, 7, 10, 3, 1000)
ON CONFLICT (campground_id) DO NOTHING;

-- Sites (all 36)
INSERT INTO sites (id, campground_id, name, loop, type, parking, power, water, sewer, map_row, map_col) VALUES
  ('P1',  '00000000-0000-0000-0000-000000000001', 'Pine 1',  'Pine Loop',  'rustic', 'back-in', 'regular', 'pipe', 'none', 0, 0),
  ('P2',  '00000000-0000-0000-0000-000000000001', 'Pine 2',  'Pine Loop',  'rustic', 'back-in', 'regular', 'pipe', 'none', 0, 1),
  ('P3',  '00000000-0000-0000-0000-000000000001', 'Pine 3',  'Pine Loop',  'rustic', 'back-in', 'regular', 'pipe', 'none', 0, 2),
  ('P4',  '00000000-0000-0000-0000-000000000001', 'Pine 4',  'Pine Loop',  'rustic', 'back-in', 'regular', 'pipe', 'none', 0, 3),
  ('P5',  '00000000-0000-0000-0000-000000000001', 'Pine 5',  'Pine Loop',  'rustic', 'back-in', 'regular', 'pipe', 'none', 0, 4),
  ('P6',  '00000000-0000-0000-0000-000000000001', 'Pine 6',  'Pine Loop',  'rustic', 'back-in', 'regular', 'pipe', 'none', 1, 0),
  ('P7',  '00000000-0000-0000-0000-000000000001', 'Pine 7',  'Pine Loop',  'rustic', 'back-in', 'regular', 'pipe', 'none', 1, 1),
  ('P8',  '00000000-0000-0000-0000-000000000001', 'Pine 8',  'Pine Loop',  'rustic', 'back-in', 'regular', 'none', 'none', 1, 2),
  ('P9',  '00000000-0000-0000-0000-000000000001', 'Pine 9',  'Pine Loop',  'rustic', 'back-in', 'regular', 'none', 'none', 1, 3),
  ('P10', '00000000-0000-0000-0000-000000000001', 'Pine 10', 'Pine Loop',  'rustic', 'back-in', 'regular', 'pipe', 'none', 1, 4),
  ('O1',  '00000000-0000-0000-0000-000000000001', 'Oak 1',   'Oak Loop',   '30amp',  'back-in', '30-amp',  'pipe', 'hookup', 2, 0),
  ('O2',  '00000000-0000-0000-0000-000000000001', 'Oak 2',   'Oak Loop',   '30amp',  'back-in', '30-amp',  'pipe', 'hookup', 2, 1),
  ('O3',  '00000000-0000-0000-0000-000000000001', 'Oak 3',   'Oak Loop',   '30amp',  'pull-through', '30-amp', 'pipe', 'hookup', 2, 2),
  ('O4',  '00000000-0000-0000-0000-000000000001', 'Oak 4',   'Oak Loop',   '30amp',  'pull-through', '30-amp', 'pipe', 'hookup', 2, 3),
  ('O5',  '00000000-0000-0000-0000-000000000001', 'Oak 5',   'Oak Loop',   '30amp',  'back-in', '30-amp',  'pipe', 'hookup', 2, 4),
  ('O6',  '00000000-0000-0000-0000-000000000001', 'Oak 6',   'Oak Loop',   '30amp',  'back-in', '30-amp',  'pipe', 'hookup', 3, 0),
  ('O7',  '00000000-0000-0000-0000-000000000001', 'Oak 7',   'Oak Loop',   '30amp',  'pull-through', '30-amp', 'pipe', 'hookup', 3, 1),
  ('O8',  '00000000-0000-0000-0000-000000000001', 'Oak 8',   'Oak Loop',   '30amp',  'back-in', '30-amp',  'pipe', 'hookup', 3, 2),
  ('O9',  '00000000-0000-0000-0000-000000000001', 'Oak 9',   'Oak Loop',   '30amp',  'back-in', '30-amp',  'pipe', 'hookup', 3, 3),
  ('O10', '00000000-0000-0000-0000-000000000001', 'Oak 10',  'Oak Loop',   '30amp',  'pull-through', '30-amp', 'pipe', 'hookup', 3, 4),
  ('C1',  '00000000-0000-0000-0000-000000000001', 'Cedar 1', 'Cedar Loop', '50amp',  'pull-through', '50-amp', 'pipe', 'hookup', 4, 0),
  ('C2',  '00000000-0000-0000-0000-000000000001', 'Cedar 2', 'Cedar Loop', '50amp',  'pull-through', '50-amp', 'pipe', 'hookup', 4, 1),
  ('C3',  '00000000-0000-0000-0000-000000000001', 'Cedar 3', 'Cedar Loop', '50amp',  'pull-through', '50-amp', 'pipe', 'hookup', 4, 2),
  ('C4',  '00000000-0000-0000-0000-000000000001', 'Cedar 4', 'Cedar Loop', '50amp',  'back-in', '50-amp',  'pipe', 'hookup', 4, 3),
  ('C5',  '00000000-0000-0000-0000-000000000001', 'Cedar 5', 'Cedar Loop', '50amp',  'back-in', '50-amp',  'pipe', 'hookup', 4, 4),
  ('C6',  '00000000-0000-0000-0000-000000000001', 'Cedar 6', 'Cedar Loop', '50amp',  'pull-through', '50-amp', 'pipe', 'hookup', 5, 0),
  ('C7',  '00000000-0000-0000-0000-000000000001', 'Cedar 7', 'Cedar Loop', '50amp',  'pull-through', '50-amp', 'pipe', 'hookup', 5, 1),
  ('C8',  '00000000-0000-0000-0000-000000000001', 'Cedar 8', 'Cedar Loop', '50amp',  'back-in', '50-amp',  'pipe', 'hookup', 5, 2),
  ('B1',  '00000000-0000-0000-0000-000000000001', 'Birch 1', 'Birch Loop', 'rustic', 'back-in', 'regular', 'pipe', 'none', 6, 0),
  ('B2',  '00000000-0000-0000-0000-000000000001', 'Birch 2', 'Birch Loop', 'rustic', 'back-in', 'regular', 'pipe', 'none', 6, 1),
  ('B3',  '00000000-0000-0000-0000-000000000001', 'Birch 3', 'Birch Loop', '30amp',  'back-in', '30-amp',  'pipe', 'hookup', 6, 2),
  ('B4',  '00000000-0000-0000-0000-000000000001', 'Birch 4', 'Birch Loop', '30amp',  'pull-through', '30-amp', 'pipe', 'hookup', 6, 3),
  ('B5',  '00000000-0000-0000-0000-000000000001', 'Birch 5', 'Birch Loop', '50amp',  'pull-through', '50-amp', 'pipe', 'hookup', 6, 4),
  ('B6',  '00000000-0000-0000-0000-000000000001', 'Birch 6', 'Birch Loop', '50amp',  'back-in', '50-amp',  'pipe', 'hookup', 7, 0),
  ('B7',  '00000000-0000-0000-0000-000000000001', 'Birch 7', 'Birch Loop', 'rustic', 'back-in', 'regular', 'none', 'none', 7, 1),
  ('B8',  '00000000-0000-0000-0000-000000000001', 'Birch 8', 'Birch Loop', '30amp',  'back-in', '30-amp',  'pipe', 'hookup', 7, 2)
ON CONFLICT (id) DO NOTHING;

-- Holiday weekends
INSERT INTO holiday_weekends (campground_id, name, start_date, end_date) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Memorial Day',   '2026-05-22', '2026-05-25'),
  ('00000000-0000-0000-0000-000000000001', 'Fourth of July',  '2026-07-02', '2026-07-05'),
  ('00000000-0000-0000-0000-000000000001', 'Labor Day',       '2026-09-04', '2026-09-07'),
  ('00000000-0000-0000-0000-000000000001', 'Memorial Day',   '2027-05-28', '2027-05-31'),
  ('00000000-0000-0000-0000-000000000001', 'Fourth of July',  '2027-07-02', '2027-07-05'),
  ('00000000-0000-0000-0000-000000000001', 'Labor Day',       '2027-09-03', '2027-09-06');

-- Seed reservations (prices in cents)
INSERT INTO reservations (id, campground_id, site_id, guest_name, guest_email, guest_phone, check_in, check_out, status, total_price_cents, nightly_breakdown, payment_status, payment_ref) VALUES
  ('RES-001', '00000000-0000-0000-0000-000000000001', 'P1', 'John Smith',    'john@example.com',    '555-0101', '2026-03-10', '2026-03-14', 'confirmed', 12000, '[]', 'paid', 'TXN-SEED-001'),
  ('RES-002', '00000000-0000-0000-0000-000000000001', 'O3', 'Jane Doe',      'jane@example.com',    '555-0102', '2026-02-15', '2026-02-20', 'confirmed', 32500, '[]', 'paid', 'TXN-SEED-002'),
  ('RES-003', '00000000-0000-0000-0000-000000000001', 'C1', 'Bob Wilson',    'bob@example.com',     '555-0103', '2026-05-22', '2026-05-26', 'confirmed', 44000, '[]', 'paid', 'TXN-SEED-003'),
  ('RES-004', '00000000-0000-0000-0000-000000000001', 'C2', 'Alice Brown',   'alice@example.com',   '555-0104', '2026-07-02', '2026-07-06', 'confirmed', 48000, '[]', 'paid', 'TXN-SEED-004'),
  ('RES-005', '00000000-0000-0000-0000-000000000001', 'P5', 'Charlie Davis', 'charlie@example.com', '555-0105', '2026-06-01', '2026-06-08', 'confirmed', 21000, '[]', 'paid', 'TXN-SEED-005'),
  ('RES-006', '00000000-0000-0000-0000-000000000001', 'O7', 'Diana Evans',   'diana@example.com',   '555-0106', '2026-04-10', '2026-04-15', 'confirmed', 37500, '[]', 'paid', 'TXN-SEED-006'),
  ('RES-007', '00000000-0000-0000-0000-000000000001', 'B5', 'Frank Green',   'frank@example.com',   '555-0107', '2026-08-01', '2026-08-10', 'confirmed', 81000, '[]', 'paid', 'TXN-SEED-007')
ON CONFLICT (id) DO NOTHING;
