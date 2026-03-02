/*
  # Add Laundry Service Fields to Cleaner Profiles
  
  ## Overview
  Updates the cleaner_profiles table to include laundry-specific services and pricing
  
  ## Changes
  - Add `services` array column (washing, ironing, both)
  - Add `travel_fee` for home pickups within 3km radius
  - Add `pickup_available` boolean flag
  
  ## New Columns
  - `services` (text array) - Services offered: 'washing', 'ironing'
  - `travel_fee` (decimal) - Fee for home pickup within 3km radius
  - `pickup_available` (boolean) - Whether home pickup is available
  - `service_radius_km` (integer) - Service radius in kilometers
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cleaner_profiles' AND column_name = 'services'
  ) THEN
    ALTER TABLE cleaner_profiles ADD COLUMN services text[] DEFAULT '{}';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cleaner_profiles' AND column_name = 'travel_fee'
  ) THEN
    ALTER TABLE cleaner_profiles ADD COLUMN travel_fee decimal(10,2) DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cleaner_profiles' AND column_name = 'pickup_available'
  ) THEN
    ALTER TABLE cleaner_profiles ADD COLUMN pickup_available boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cleaner_profiles' AND column_name = 'service_radius_km'
  ) THEN
    ALTER TABLE cleaner_profiles ADD COLUMN service_radius_km integer DEFAULT 3;
  END IF;
END $$;

-- Add delivery method column to job_posts
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'job_posts' AND column_name = 'delivery_method'
  ) THEN
    ALTER TABLE job_posts ADD COLUMN delivery_method text DEFAULT 'dropoff' CHECK (delivery_method IN ('dropoff', 'pickup', 'both'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'job_posts' AND column_name = 'laundry_services'
  ) THEN
    ALTER TABLE job_posts ADD COLUMN laundry_services text[] DEFAULT '{}';
  END IF;
END $$;