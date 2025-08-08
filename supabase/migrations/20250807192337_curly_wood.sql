/*
  # Fix RLS policy for travel preferences

  1. Security Updates
    - Ensure RLS is enabled on `travel_preferences` table
    - Add policy to allow public inserts via `anon` role
    - Policy allows INSERT operations with `true` for both USING and WITH CHECK

  2. Purpose
    - Allow frontend form to submit travel preferences without authentication
    - Maintain security by only allowing inserts, not reads/updates/deletes
*/

-- Ensure RLS is enabled on travel_preferences table
ALTER TABLE travel_preferences ENABLE ROW LEVEL SECURITY;

-- Drop existing conflicting policies if they exist
DROP POLICY IF EXISTS "Allow anonymous insert" ON travel_preferences;
DROP POLICY IF EXISTS "Allow public insert" ON travel_preferences;

-- Create new policy to allow public inserts
CREATE POLICY "Allow public insert on travel_preferences"
  ON travel_preferences
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Also allow authenticated users to insert (in case someone is logged in)
CREATE POLICY "Allow authenticated insert on travel_preferences"
  ON travel_preferences
  FOR INSERT
  TO authenticated
  WITH CHECK (true);