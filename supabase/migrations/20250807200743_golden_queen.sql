/*
  # Completely fix RLS policy for anonymous inserts

  1. Security Changes
    - Temporarily disable RLS to clear all existing policies
    - Drop all existing policies that might be conflicting
    - Re-enable RLS with a working policy
    - Create a simple policy that allows anonymous inserts
    - Grant necessary permissions to anon role

  This migration completely resets the RLS configuration to ensure anonymous users can insert travel preferences.
*/

-- Step 1: Disable RLS temporarily to clear any conflicting policies
ALTER TABLE public.travel_preferences DISABLE ROW LEVEL SECURITY;

-- Step 2: Drop ALL existing policies to start completely fresh
DROP POLICY IF EXISTS "Allow insert for anonymous users" ON public.travel_preferences;
DROP POLICY IF EXISTS "Enable insert for anon users" ON public.travel_preferences;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.travel_preferences;
DROP POLICY IF EXISTS "Users can read own data" ON public.travel_preferences;
DROP POLICY IF EXISTS "Allow anonymous inserts" ON public.travel_preferences;

-- Step 3: Re-enable RLS
ALTER TABLE public.travel_preferences ENABLE ROW LEVEL SECURITY;

-- Step 4: Create a simple, working policy for anonymous inserts
CREATE POLICY "allow_anon_insert" 
  ON public.travel_preferences 
  FOR INSERT 
  TO anon 
  WITH CHECK (true);

-- Step 5: Grant explicit permissions to ensure the policy works
GRANT INSERT ON public.travel_preferences TO anon;
GRANT INSERT ON public.travel_preferences TO authenticated;

-- Step 6: Verify the policy was created correctly
DO $$
BEGIN
  -- Check if the policy exists
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'travel_preferences' 
    AND policyname = 'allow_anon_insert'
  ) THEN
    RAISE NOTICE 'Policy "allow_anon_insert" created successfully';
  ELSE
    RAISE EXCEPTION 'Failed to create policy "allow_anon_insert"';
  END IF;
END $$;