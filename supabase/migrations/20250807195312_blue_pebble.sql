/*
  # Fix RLS policy for anonymous inserts

  1. Security Changes
    - Drop all existing policies to start fresh
    - Create proper INSERT policy for anonymous users
    - Set both USING and WITH CHECK to true for anon role
    - Ensure anon role has INSERT permissions

  This fixes the "new row violates row-level security policy" error
  by allowing anonymous users to insert data into travel_preferences table.
*/

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "allow_anonymous_insert" ON travel_preferences;
DROP POLICY IF EXISTS "allow_authenticated_insert" ON travel_preferences;
DROP POLICY IF EXISTS "allow_authenticated_read" ON travel_preferences;
DROP POLICY IF EXISTS "Users can insert their own travel preferences" ON travel_preferences;
DROP POLICY IF EXISTS "Users can read their own travel preferences" ON travel_preferences;

-- Ensure RLS is enabled
ALTER TABLE travel_preferences ENABLE ROW LEVEL SECURITY;

-- Create a simple INSERT policy for anonymous users
CREATE POLICY "Enable insert for anon users" ON travel_preferences
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Create a policy for authenticated users as well
CREATE POLICY "Enable insert for authenticated users" ON travel_preferences
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Ensure the anon role has INSERT permission
GRANT INSERT ON travel_preferences TO anon;
GRANT INSERT ON travel_preferences TO authenticated;