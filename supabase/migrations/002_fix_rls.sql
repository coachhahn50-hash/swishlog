-- Fix RLS recursion in profiles policy
-- Create a security definer function to bypass RLS
CREATE OR REPLACE FUNCTION public.get_user_team_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT team_id FROM public.profiles WHERE id = auth.uid();
$$;

-- Drop the recursive policy
DROP POLICY IF EXISTS "Profiles are viewable by owner and teammates" ON public.profiles;

-- Create fixed policy using the security definer function
CREATE POLICY "Profiles are viewable by owner and teammates" ON public.profiles
  FOR SELECT USING (
    auth.uid() = id 
    OR 
    team_id = public.get_user_team_id()
  );