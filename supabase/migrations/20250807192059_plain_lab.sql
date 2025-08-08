/*
  # Fix RLS policy for travel preferences

  1. Security Changes
    - Add policy to allow anonymous users to insert travel preferences
    - This enables the public form to work without authentication
    - Maintains data security by only allowing inserts, not reads/updates/deletes

  2. Changes Made
    - Create policy "Allow anonymous insert" for travel_preferences table
    - Grants INSERT permission to anon role
    - Uses true condition to allow all anonymous inserts
*/

-- Create policy to allow anonymous users to insert travel preferences
CREATE POLICY "Allow anonymous insert"
  ON travel_preferences
  FOR INSERT
  TO anon
  WITH CHECK (true);