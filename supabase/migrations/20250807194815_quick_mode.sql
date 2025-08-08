/*
  # Fix anonymous insert policy for travel preferences

  1. Security Updates
    - Drop existing policies that may be conflicting
    - Create a simple policy that allows anonymous inserts
    - Ensure RLS is properly configured for the anon role

  2. Policy Details
    - Allow INSERT operations for anonymous users
    - Use simple true conditions for maximum compatibility
    - Add policy for authenticated users as backup
*/

-- Drop existing policies to start fresh
DROP POLICY IF EXISTS "Allow anonymous insert on travel_preferences" ON travel_preferences;
DROP POLICY IF EXISTS "Allow authenticated insert on travel_preferences" ON travel_preferences;
DROP POLICY IF EXISTS "Users can read own travel preferences" ON travel_preferences;

-- Ensure RLS is enabled
ALTER TABLE travel_preferences ENABLE ROW LEVEL SECURITY;

-- Create a simple policy that allows anyone to insert
CREATE POLICY "Enable insert for anonymous users" ON travel_preferences
  FOR INSERT 
  TO anon
  WITH CHECK (true);

-- Also allow authenticated users to insert
CREATE POLICY "Enable insert for authenticated users" ON travel_preferences
  FOR INSERT 
  TO authenticated
  WITH CHECK (true);

-- Allow users to read their own data (for future features)
CREATE POLICY "Users can view own data" ON travel_preferences
  FOR SELECT
  TO authenticated
  USING (auth.uid()::text = id::text OR auth.email() = email);