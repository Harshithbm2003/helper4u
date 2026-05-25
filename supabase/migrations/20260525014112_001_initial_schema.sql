/*
  # Initial Schema for Maid & Nanny Service Platform

  1. New Tables
    - `helpers` - Stores maid, babysitter, and nanny profiles with verification status
    - `service_types` - Categories of services offered
    - `service_plans` - Pricing plans (hourly, monthly, yearly)
    - `bookings` - Service bookings from users
    - `reviews` - User feedback and ratings for helpers
    - `users` - Extended user profiles with household details

  2. Security
    - Enable RLS on all tables
    - Policies restrict data access to authenticated users
    - Users can only access their own bookings
    - Helpers can only manage their own profiles

  3. Important Notes
    - All tables use UUID primary keys
    - Timestamps track creation and updates
    - Verification status ensures trust
    - Foreign key constraints maintain data integrity
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Service Types
CREATE TABLE IF NOT EXISTS service_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  icon text,
  created_at timestamptz DEFAULT now()
);

-- Service Plans
CREATE TABLE IF NOT EXISTS service_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  duration_type text NOT NULL CHECK (duration_type IN ('hourly', 'monthly', 'yearly')),
  hours_per_day integer DEFAULT 4,
  days_per_week integer DEFAULT 6,
  base_price decimal(10,2) NOT NULL,
  discount_percent decimal(5,2) DEFAULT 0,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Helpers (Maids, Babysitters, Nannies)
CREATE TABLE IF NOT EXISTS helpers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text UNIQUE,
  phone text,
  avatar_url text,
  service_type_id uuid REFERENCES service_types(id),
  experience_years integer DEFAULT 0,
  skills text[] DEFAULT '{}',
  languages text[] DEFAULT '{}',
  bio text,
  city text,
  area text,
  is_available boolean DEFAULT true,
  verification_status text DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  documents jsonb DEFAULT '{}',
  rating_avg decimal(3,2) DEFAULT 0,
  total_reviews integer DEFAULT 0,
  total_bookings integer DEFAULT 0,
  hourly_rate decimal(10,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- User Profiles (Households)
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  full_name text NOT NULL,
  phone text,
  address text,
  city text,
  area text,
  avatar_url text,
  household_size integer DEFAULT 1,
  children_count integer DEFAULT 0,
  preferences jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Bookings
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  helper_id uuid REFERENCES helpers(id) ON DELETE CASCADE,
  service_plan_id uuid REFERENCES service_plans(id),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  start_date date NOT NULL,
  end_date date,
  scheduled_time jsonb DEFAULT '{}',
  total_amount decimal(10,2) NOT NULL,
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Reviews
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid REFERENCES bookings(id) ON DELETE CASCADE UNIQUE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  helper_id uuid REFERENCES helpers(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title text,
  comment text,
  pros text[],
  cons text[],
  is_anonymous boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE service_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE helpers ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Service Types policies (publicly readable)
CREATE POLICY "Service types are publicly readable"
  ON service_types FOR SELECT
  TO public
  USING (true);

-- Service Plans policies (publicly readable)
CREATE POLICY "Service plans are publicly readable"
  ON service_plans FOR SELECT
  TO public
  USING (true);

-- Helpers policies
CREATE POLICY "Helpers are publicly readable"
  ON helpers FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Helpers can insert own profile"
  ON helpers FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Helpers can update own profile"
  ON helpers FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- User Profiles policies
CREATE POLICY "Users can read own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Bookings policies
CREATE POLICY "Users can read own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM helpers WHERE helpers.id = bookings.helper_id AND helpers.user_id = auth.uid()
  ));

CREATE POLICY "Users can create bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM helpers WHERE helpers.id = bookings.helper_id AND helpers.user_id = auth.uid()
  ))
  WITH CHECK (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM helpers WHERE helpers.id = bookings.helper_id AND helpers.user_id = auth.uid()
  ));

-- Reviews policies
CREATE POLICY "Reviews are publicly readable"
  ON reviews FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Users can create reviews for completed bookings"
  ON reviews FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM bookings
      WHERE bookings.id = reviews.booking_id
      AND bookings.user_id = reviews.user_id
      AND bookings.status = 'completed'
    )
  );

-- Insert default service types
INSERT INTO service_types (name, description, icon) VALUES
  ('Maid', 'House cleaning, cooking, and general household maintenance', 'Home'),
  ('Babysitter', 'Child care for short periods, typically evenings or weekends', 'Baby'),
  ('Nanny', 'Full-time child care including feeding, education, and activities', 'Heart');

-- Insert default service plans
INSERT INTO service_plans (name, duration_type, hours_per_day, days_per_week, base_price, discount_percent, description) VALUES
  ('Hourly Basic', 'hourly', 2, 1, 150.00, 0, 'Perfect for one-time quick cleaning tasks'),
  ('Hourly Standard', 'hourly', 4, 1, 300.00, 5, 'Standard 4-hour service for regular cleaning'),
  ('Monthly Lite', 'monthly', 4, 5, 4500.00, 10, 'Light monthly plan with 5 days per week'),
  ('Monthly Standard', 'monthly', 6, 6, 7200.00, 15, 'Full-time monthly service with 6 days'),
  ('Monthly Premium', 'monthly', 8, 6, 9000.00, 20, 'Premium full-day service with all household tasks'),
  ('Yearly Basic', 'yearly', 4, 5, 48000.00, 20, 'Annual plan with significant savings'),
  ('Yearly Standard', 'yearly', 6, 6, 72000.00, 25, 'Full-time yearly service with best value'),
  ('Yearly Premium', 'yearly', 8, 6, 86400.00, 30, 'Premium annual plan with maximum savings');

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_helpers_service_type ON helpers(service_type_id);
CREATE INDEX IF NOT EXISTS idx_helpers_verification ON helpers(verification_status);
CREATE INDEX IF NOT EXISTS idx_helpers_city ON helpers(city);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_helper ON bookings(helper_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_reviews_helper ON reviews(helper_id);