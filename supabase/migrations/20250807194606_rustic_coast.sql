/*
  # Create travel preferences table

  1. New Tables
    - `travel_preferences`
      - `id` (uuid, primary key)
      - `name` (text, user's name)
      - `travel_style` (text, travel preference style)
      - `accommodation_type` (text, preferred accommodation)
      - `dining_preference` (text, dining preferences)
      - `experience_type` (text, preferred experiences)
      - `group_size` (text, typical group size)
      - `budget` (text, budget preference)
      - `destination` (text, desired destination)
      - `email` (text, unique, contact email)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `travel_preferences` table
    - Add policy for anonymous users to insert data (for public form)
    - Add policy for authenticated users to read their own data

  3. Performance
    - Add index on email for fast lookups
    - Add index on created_at for chronological queries
    - Add trigger for automatic updated_at timestamps
*/

-- Create the travel_preferences table
CREATE TABLE IF NOT EXISTS travel_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  travel_style text NOT NULL,
  accommodation_type text NOT NULL,
  dining_preference text NOT NULL,
  experience_type text NOT NULL,
  group_size text NOT NULL,
  budget text NOT NULL,
  destination text NOT NULL,
  email text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE travel_preferences ENABLE ROW LEVEL SECURITY;

-- Create policy to allow anonymous users to insert travel preferences
CREATE POLICY "Allow anonymous insert on travel_preferences"
  ON travel_preferences
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Create policy to allow authenticated users to insert travel preferences
CREATE POLICY "Allow authenticated insert on travel_preferences"
  ON travel_preferences
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create policy to allow users to read their own travel preferences
CREATE POLICY "Users can read own travel preferences"
  ON travel_preferences
  FOR SELECT
  TO authenticated
  USING (auth.uid()::text = id::text OR auth.email() = email);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_travel_preferences_email ON travel_preferences(email);
CREATE INDEX IF NOT EXISTS idx_travel_preferences_created_at ON travel_preferences(created_at DESC);

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_travel_preferences_updated_at
  BEFORE UPDATE ON travel_preferences
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();