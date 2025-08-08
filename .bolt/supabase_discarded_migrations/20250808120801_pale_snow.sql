/*
  # Fix form_feedback RLS policies

  1. Security
    - Enable RLS on form_feedback table
    - Add permissive insert policy for anon role
    - Allow public feedback submission without authentication
*/

-- Enable RLS on form_feedback table
ALTER TABLE form_feedback ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow public feedback submission" ON form_feedback;
DROP POLICY IF EXISTS "Allow admin read access to feedback" ON form_feedback;

-- Create permissive insert policy for anon role
CREATE POLICY "Allow anon feedback submission"
  ON form_feedback
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Create permissive insert policy for authenticated users too
CREATE POLICY "Allow authenticated feedback submission"
  ON form_feedback
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Allow authenticated users to read feedback (for admin purposes)
CREATE POLICY "Allow authenticated read access"
  ON form_feedback
  FOR SELECT
  TO authenticated
  USING (true);