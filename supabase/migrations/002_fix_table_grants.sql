-- ResumeIQ Migration 002: Fix PostgreSQL Table Privileges & Backfill Profiles
-- Run this in Supabase Dashboard -> SQL Editor.
-- Safe to run multiple times (idempotent).

-- 1. Ensure authenticated role can access public schema
GRANT USAGE ON SCHEMA public TO authenticated;

-- 2. Restrict anon role from direct table access
REVOKE ALL ON TABLE public.profiles FROM anon;
REVOKE ALL ON TABLE public.resume_analyses FROM anon;

-- 3. Grant minimal required table privileges to authenticated role
--    (Row-level isolation is enforced by existing RLS policies)
GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.resume_analyses TO authenticated;

-- 4. Ensure handle_new_user trigger function and trigger are active
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.email, '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 5. Backfill profiles for any existing auth.users who signed up before grants/trigger
INSERT INTO public.profiles (id, full_name, email)
SELECT
  u.id,
  COALESCE(u.raw_user_meta_data ->> 'full_name', ''),
  COALESCE(u.email, '')
FROM auth.users u
ON CONFLICT (id) DO NOTHING;
