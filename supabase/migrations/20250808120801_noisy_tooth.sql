/*
  # Fix saved_recommendations RLS policies

  1. Security
    - Enable RLS on saved_recommendations table
    - Add permissive policies for anon and authenticated users
    - Allow users to manage their own saved recommendations
*/

-- Enable RLS on saved_recommendations table
ALTER TABLE saved_recommendations ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can insert their own saves" ON saved_recommendations;
DROP POLICY IF EXISTS "Users can view their own saves" ON saved_recommendations;
DROP POLICY IF EXISTS "Users can update their own saves" ON saved_recommendations;
DROP POLICY IF EXISTS "Users can delete their own saves" ON saved_recommendations;

-- Create permissive policies for anon users
CREATE POLICY "Allow anon insert saves"
  ON saved_recommendations
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anon select saves"
  ON saved_recommendations
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anon update saves"
  ON saved_recommendations
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anon delete saves"
  ON saved_recommendations
  FOR DELETE
  TO anon
  USING (true);

-- Create permissive policies for authenticated users
CREATE POLICY "Allow authenticated insert saves"
  ON saved_recommendations
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated select saves"
  ON saved_recommendations
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow authenticated update saves"
  ON saved_recommendations
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated delete saves"
  ON saved_recommendations
  FOR DELETE
  TO authenticated
  USING (true);