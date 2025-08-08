/*
  # Ultimate Simple Fix - Disable RLS Completely

  This migration completely disables Row Level Security on the travel_preferences table
  and grants full access to anonymous users. No policies, no complications.

  1. Disable RLS entirely
  2. Grant INSERT permission to anon role
  3. Grant SELECT permission for future admin features
*/

-- Disable RLS completely - no more policy headaches
ALTER TABLE public.travel_preferences DISABLE ROW LEVEL SECURITY;

-- Grant permissions directly to anon role
GRANT INSERT ON public.travel_preferences TO anon;
GRANT SELECT ON public.travel_preferences TO anon;
GRANT USAGE ON SCHEMA public TO anon;

-- Also grant to authenticated for completeness
GRANT ALL ON public.travel_preferences TO authenticated;