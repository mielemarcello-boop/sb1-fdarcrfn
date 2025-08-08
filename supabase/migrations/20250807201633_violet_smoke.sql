/*
  # Final Fix - Completely Disable RLS

  This migration completely disables Row Level Security on the travel_preferences table
  to allow anonymous users to insert data without any policy restrictions.

  1. Disable RLS entirely
  2. Grant necessary permissions to anon role
  3. Verify the setup works
*/

-- Disable Row Level Security completely
ALTER TABLE public.travel_preferences DISABLE ROW LEVEL SECURITY;

-- Grant INSERT permission to anonymous users
GRANT INSERT ON public.travel_preferences TO anon;
GRANT USAGE ON SCHEMA public TO anon;

-- Grant SELECT permission to authenticated users for future admin features
GRANT SELECT ON public.travel_preferences TO authenticated;

-- Verify RLS is disabled
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_tables 
        WHERE tablename = 'travel_preferences' 
        AND rowsecurity = true
    ) THEN
        RAISE EXCEPTION 'RLS is still enabled on travel_preferences table';
    END IF;
    
    RAISE NOTICE 'RLS successfully disabled on travel_preferences table';
END $$;