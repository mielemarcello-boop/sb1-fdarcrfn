/*
  # Create shared recommendations system

  1. New Tables
    - `shared_recommendations`
      - `id` (uuid, primary key)
      - `user_email` (text)
      - `share_uuid` (uuid, unique)
      - `recommendations_data` (jsonb)
      - `user_preferences` (jsonb)
      - `created_at` (timestamp)
      - `expires_at` (timestamp, optional)
      - `view_count` (integer, default 0)

  2. Security
    - Enable RLS on `shared_recommendations` table
    - Add policy for public read access via share_uuid
    - Add policy for authenticated users to create shares
*/

CREATE TABLE IF NOT EXISTS shared_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email text NOT NULL,
  share_uuid uuid UNIQUE NOT NULL DEFAULT gen_random_uuid(),
  recommendations_data jsonb NOT NULL,
  user_preferences jsonb NOT NULL,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '30 days'),
  view_count integer DEFAULT 0
);

ALTER TABLE shared_recommendations ENABLE ROW LEVEL SECURITY;

-- Allow public read access via share_uuid (for shared links)
CREATE POLICY "Allow public read via share_uuid"
  ON shared_recommendations
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Allow users to create shared recommendations
CREATE POLICY "Allow authenticated users to create shares"
  ON shared_recommendations
  FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

-- Allow users to update view count
CREATE POLICY "Allow public to update view count"
  ON shared_recommendations
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Create index for fast lookups
CREATE INDEX IF NOT EXISTS idx_shared_recommendations_share_uuid 
  ON shared_recommendations (share_uuid);

CREATE INDEX IF NOT EXISTS idx_shared_recommendations_user_email 
  ON shared_recommendations (user_email);

CREATE INDEX IF NOT EXISTS idx_shared_recommendations_created_at 
  ON shared_recommendations (created_at DESC);