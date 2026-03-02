/*
  # CleanConnect - Core Database Schema
  
  ## Overview
  This migration creates the foundation for a cleaning marketplace app connecting clients with cleaning professionals.
  
  ## New Tables
  
  ### 1. profiles
  Core user profile table extending Supabase auth.users
  - `id` (uuid, FK to auth.users) - User ID
  - `user_type` (text) - Either 'client' or 'cleaner'
  - `full_name` (text) - User's full name
  - `phone` (text) - Contact phone number
  - `avatar_url` (text) - Profile picture URL
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 2. cleaner_profiles
  Extended profile information for cleaning professionals
  - `id` (uuid, PK) - Profile ID
  - `user_id` (uuid, FK to profiles) - Reference to user
  - `bio` (text) - Professional description
  - `experience_years` (integer) - Years of experience
  - `hourly_rate` (decimal) - Preferred hourly rate
  - `services_offered` (text array) - List of cleaning services
  - `availability` (text) - Availability schedule
  - `address` (text) - Service area address
  - `city` (text) - City
  - `state` (text) - State/Province
  - `zip_code` (text) - Postal code
  - `is_verified` (boolean) - Verification status
  - `rating` (decimal) - Average rating
  - `total_jobs` (integer) - Number of completed jobs
  - `created_at` (timestamptz) - Profile creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 3. job_posts
  Job postings created by clients
  - `id` (uuid, PK) - Job post ID
  - `client_id` (uuid, FK to profiles) - Client who posted the job
  - `title` (text) - Job title
  - `description` (text) - Detailed job description
  - `hourly_rate` (decimal) - Offered hourly rate
  - `estimated_hours` (decimal) - Estimated duration
  - `address` (text) - Job location address
  - `city` (text) - City
  - `state` (text) - State/Province
  - `zip_code` (text) - Postal code
  - `preferred_date` (date) - Preferred service date
  - `preferred_time` (text) - Preferred time slot
  - `services_needed` (text array) - Required services
  - `status` (text) - Job status: 'open', 'in_progress', 'completed', 'cancelled'
  - `created_at` (timestamptz) - Post creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 4. job_applications
  Applications from cleaners to jobs
  - `id` (uuid, PK) - Application ID
  - `job_id` (uuid, FK to job_posts) - Job being applied to
  - `cleaner_id` (uuid, FK to profiles) - Cleaner applying
  - `message` (text) - Application message
  - `proposed_rate` (decimal) - Cleaner's proposed rate (optional)
  - `status` (text) - Application status: 'pending', 'accepted', 'rejected'
  - `created_at` (timestamptz) - Application timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 5. bookings
  Confirmed cleaning bookings
  - `id` (uuid, PK) - Booking ID
  - `job_id` (uuid, FK to job_posts) - Related job post
  - `client_id` (uuid, FK to profiles) - Client
  - `cleaner_id` (uuid, FK to profiles) - Assigned cleaner
  - `scheduled_date` (date) - Scheduled service date
  - `scheduled_time` (text) - Scheduled time
  - `hourly_rate` (decimal) - Agreed hourly rate
  - `estimated_hours` (decimal) - Expected duration
  - `status` (text) - Booking status: 'confirmed', 'in_progress', 'completed', 'cancelled'
  - `created_at` (timestamptz) - Booking creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ## Security
  - Enable RLS on all tables
  - Users can read their own profiles
  - Users can update their own profiles
  - Cleaners can create and manage their cleaner profiles
  - Clients can create and manage their job posts
  - Cleaners can view open job posts and apply
  - Clients can view applications for their jobs
  - Authenticated users can view cleaner profiles
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_type text NOT NULL CHECK (user_type IN ('client', 'cleaner')),
  full_name text NOT NULL,
  phone text,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create cleaner_profiles table
CREATE TABLE IF NOT EXISTS cleaner_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  bio text NOT NULL DEFAULT '',
  experience_years integer DEFAULT 0,
  hourly_rate decimal(10,2) DEFAULT 0,
  services_offered text[] DEFAULT '{}',
  availability text DEFAULT '',
  address text DEFAULT '',
  city text DEFAULT '',
  state text DEFAULT '',
  zip_code text DEFAULT '',
  is_verified boolean DEFAULT false,
  rating decimal(3,2) DEFAULT 0,
  total_jobs integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create job_posts table
CREATE TABLE IF NOT EXISTS job_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  hourly_rate decimal(10,2) NOT NULL,
  estimated_hours decimal(4,2) DEFAULT 1,
  address text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  zip_code text NOT NULL,
  preferred_date date,
  preferred_time text,
  services_needed text[] DEFAULT '{}',
  status text DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create job_applications table
CREATE TABLE IF NOT EXISTS job_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES job_posts(id) ON DELETE CASCADE,
  cleaner_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message text DEFAULT '',
  proposed_rate decimal(10,2),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(job_id, cleaner_id)
);

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES job_posts(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  cleaner_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  scheduled_date date NOT NULL,
  scheduled_time text NOT NULL,
  hourly_rate decimal(10,2) NOT NULL,
  estimated_hours decimal(4,2) NOT NULL,
  status text DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'in_progress', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE cleaner_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Cleaner profiles policies
CREATE POLICY "Anyone can view cleaner profiles"
  ON cleaner_profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Cleaners can create their profile"
  ON cleaner_profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_type = 'cleaner'
      AND profiles.id = user_id
    )
  );

CREATE POLICY "Cleaners can update their own profile"
  ON cleaner_profiles FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Job posts policies
CREATE POLICY "Authenticated users can view open job posts"
  ON job_posts FOR SELECT
  TO authenticated
  USING (status = 'open' OR client_id = auth.uid());

CREATE POLICY "Clients can create job posts"
  ON job_posts FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_type = 'client'
      AND profiles.id = client_id
    )
  );

CREATE POLICY "Clients can update their own job posts"
  ON job_posts FOR UPDATE
  TO authenticated
  USING (client_id = auth.uid())
  WITH CHECK (client_id = auth.uid());

CREATE POLICY "Clients can delete their own job posts"
  ON job_posts FOR DELETE
  TO authenticated
  USING (client_id = auth.uid());

-- Job applications policies
CREATE POLICY "Users can view applications for their jobs or their own applications"
  ON job_applications FOR SELECT
  TO authenticated
  USING (
    cleaner_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM job_posts
      WHERE job_posts.id = job_id
      AND job_posts.client_id = auth.uid()
    )
  );

CREATE POLICY "Cleaners can create applications"
  ON job_applications FOR INSERT
  TO authenticated
  WITH CHECK (
    cleaner_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_type = 'cleaner'
    )
  );

CREATE POLICY "Clients can update application status"
  ON job_applications FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM job_posts
      WHERE job_posts.id = job_id
      AND job_posts.client_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM job_posts
      WHERE job_posts.id = job_id
      AND job_posts.client_id = auth.uid()
    )
  );

-- Bookings policies
CREATE POLICY "Users can view their own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (client_id = auth.uid() OR cleaner_id = auth.uid());

CREATE POLICY "Clients can create bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (client_id = auth.uid());

CREATE POLICY "Participants can update booking status"
  ON bookings FOR UPDATE
  TO authenticated
  USING (client_id = auth.uid() OR cleaner_id = auth.uid())
  WITH CHECK (client_id = auth.uid() OR cleaner_id = auth.uid());

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_profiles_user_type ON profiles(user_type);
CREATE INDEX IF NOT EXISTS idx_cleaner_profiles_user_id ON cleaner_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_job_posts_client_id ON job_posts(client_id);
CREATE INDEX IF NOT EXISTS idx_job_posts_status ON job_posts(status);
CREATE INDEX IF NOT EXISTS idx_job_applications_job_id ON job_applications(job_id);
CREATE INDEX IF NOT EXISTS idx_job_applications_cleaner_id ON job_applications(cleaner_id);
CREATE INDEX IF NOT EXISTS idx_bookings_client_id ON bookings(client_id);
CREATE INDEX IF NOT EXISTS idx_bookings_cleaner_id ON bookings(cleaner_id);