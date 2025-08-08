/*
  # Fix RLS policies for travel_preferences table

  1. Disable RLS temporarily to clear any conflicting policies
  2. Drop all existing policies
  3. Re-enable RLS with proper policies for anonymous inserts
  4. Create simple policy that allows all inserts for anon role

  This migration fixes the "new row violates row-level security policy" error
  by ensuring anonymous users can insert travel preference data.
*/

-- Temporarily disable RLS to clear any issues
ALTER TABLE travel_preferences DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "Allow public insert on travel_preferences" ON travel_preferences;
DROP POLICY IF EXISTS "Enable insert for anonymous users" ON travel_preferences;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON travel_preferences;
DROP POLICY IF EXISTS "Users can view own data" ON travel_preferences;
DROP POLICY IF EXISTS "Allow anonymous inserts" ON travel_preferences;
DROP POLICY IF EXISTS "Allow authenticated inserts" ON travel_preferences;
DROP POLICY IF EXISTS "Allow users to read own data" ON travel_preferences;

-- Re-enable RLS
ALTER TABLE travel_preferences ENABLE ROW LEVEL SECURITY;

-- Create a simple policy that allows all anonymous inserts
CREATE POLICY "allow_anonymous_insert" ON travel_preferences
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Create a policy for authenticated users as well
CREATE POLICY "allow_authenticated_insert" ON travel_preferences
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Grant necessary permissions to anon role
GRANT INSERT ON travel_preferences TO anon;
GRANT INSERT ON travel_preferences TO authenticated;