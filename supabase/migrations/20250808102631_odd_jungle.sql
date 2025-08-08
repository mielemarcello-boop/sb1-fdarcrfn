/*
  # Create form feedback table

  1. New Tables
    - `form_feedback`
      - `id` (uuid, primary key)
      - `user_email` (text)
      - `was_useful` (boolean)
      - `feedback_text` (text, optional)
      - `form_data` (jsonb, stores the original form submission)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `form_feedback` table
    - Add policy for public insert (anonymous users can submit feedback)
    - Add policy for authenticated read (for admin purposes)
*/

CREATE TABLE IF NOT EXISTS form_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email text NOT NULL,
  was_useful boolean NOT NULL,
  feedback_text text,
  form_data jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE form_feedback ENABLE ROW LEVEL SECURITY;

-- Allow anyone to submit feedback
CREATE POLICY "Allow public insert on form_feedback"
  ON form_feedback
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Allow authenticated users to read feedback (for admin purposes)
CREATE POLICY "Allow authenticated read on form_feedback"
  ON form_feedback
  FOR SELECT
  TO authenticated
  USING (true);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_form_feedback_created_at ON form_feedback (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_form_feedback_email ON form_feedback (user_email);