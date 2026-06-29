-- SwishLog Initial Schema Migration

-- 1. Profiles Table (Create first as it's referenced by teams)
CREATE TABLE public.profiles (
  id uuid REFERENCES auth.users NOT NULL PRIMARY KEY,
  display_name text,
  role text CHECK (role IN ('coach', 'player')) NOT NULL DEFAULT 'player',
  team_id uuid,
  avatar_url text,
  join_code text,
  created_at timestamptz DEFAULT now()
);

-- 2. Teams Table
CREATE TABLE public.teams (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  coach_id uuid REFERENCES public.profiles(id) NOT NULL,
  challenge_goal int4 DEFAULT 0,
  challenge_progress int4 DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Add circular reference back to teams for profiles
ALTER TABLE public.profiles ADD CONSTRAINT fk_profiles_team FOREIGN KEY (team_id) REFERENCES public.teams(id);

-- 3. Workouts Table
CREATE TABLE public.workouts (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id uuid REFERENCES public.teams(id),
  coach_id uuid REFERENCES public.profiles(id),
  name text NOT NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

-- 4. Workout Spots Table
CREATE TABLE public.workout_spots (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  workout_id uuid REFERENCES public.workouts(id) ON DELETE CASCADE NOT NULL,
  spot_x float8 NOT NULL,
  spot_y float8 NOT NULL,
  label text,
  video_url text,
  "order" int4 DEFAULT 0
);

-- 5. Sessions Table (referenced by shot_logs optionally, though lead didn't specify link)
CREATE TABLE public.sessions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) NOT NULL,
  workout_id uuid REFERENCES public.workouts(id) NOT NULL,
  date date DEFAULT current_date,
  total_shots int4 DEFAULT 0,
  total_makes int4 DEFAULT 0,
  duration_minutes int4 DEFAULT 0
);

-- 6. Shot Logs Table
CREATE TABLE public.shot_logs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) NOT NULL,
  workout_id uuid REFERENCES public.workouts(id) NOT NULL,
  spot_id uuid REFERENCES public.workout_spots(id) NOT NULL,
  is_make boolean NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- 7. Badges Table
CREATE TABLE public.badges (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL,
  icon_name text,
  criteria_type text NOT NULL,
  criteria_value int4 NOT NULL
);

-- 8. User Badges Table
CREATE TABLE public.user_badges (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) NOT NULL,
  badge_id uuid REFERENCES public.badges(id) NOT NULL,
  earned_at timestamptz DEFAULT now()
);

-- 9. User Streaks Table
CREATE TABLE public.user_streaks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id) UNIQUE NOT NULL,
  current_streak int4 DEFAULT 0,
  longest_streak int4 DEFAULT 0,
  last_log_date date
);

-- ROW LEVEL SECURITY (RLS)

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_spots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shot_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_streaks ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Profiles are viewable by owner and teammates" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid()));

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Teams Policies
CREATE POLICY "Teams are viewable by members" ON public.teams
  FOR SELECT USING (id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid()));

CREATE POLICY "Coaches can update their teams" ON public.teams
  FOR UPDATE USING (coach_id = auth.uid());

-- Workouts Policies
CREATE POLICY "Workouts are viewable by team members or global" ON public.workouts
  FOR SELECT USING (team_id IS NULL OR team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid()));

CREATE POLICY "Coaches can manage team workouts" ON public.workouts
  FOR ALL USING (coach_id = auth.uid());

-- Workout Spots Policies
CREATE POLICY "Spots are viewable if workout is viewable" ON public.workout_spots
  FOR SELECT USING (workout_id IN (SELECT id FROM public.workouts));

CREATE POLICY "Coaches can manage spots for their workouts" ON public.workout_spots
  FOR ALL USING (workout_id IN (SELECT id FROM public.workouts WHERE coach_id = auth.uid()));

-- Sessions Policies
CREATE POLICY "Users can see their own sessions" ON public.sessions
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Coaches can see their team's sessions" ON public.sessions
  FOR SELECT USING (user_id IN (SELECT id FROM public.profiles WHERE team_id IN (SELECT id FROM public.teams WHERE coach_id = auth.uid())));

CREATE POLICY "Users can manage their own sessions" ON public.sessions
  FOR ALL USING (user_id = auth.uid());

-- Shot Logs Policies
CREATE POLICY "Users can see their own logs" ON public.shot_logs
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Coaches can see their team's logs" ON public.shot_logs
  FOR SELECT USING (user_id IN (SELECT id FROM public.profiles WHERE team_id IN (SELECT id FROM public.teams WHERE coach_id = auth.uid())));

CREATE POLICY "Users can insert their own logs" ON public.shot_logs
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Badges (Public read)
CREATE POLICY "Badges are viewable by everyone" ON public.badges
  FOR SELECT USING (true);

-- User Badges & Streaks
CREATE POLICY "User progress viewable by owner and coach" ON public.user_badges
  FOR SELECT USING (user_id = auth.uid() OR user_id IN (SELECT id FROM public.profiles WHERE team_id IN (SELECT id FROM public.teams WHERE coach_id = auth.uid())));

CREATE POLICY "User progress viewable by owner and coach" ON public.user_streaks
  FOR SELECT USING (user_id = auth.uid() OR user_id IN (SELECT id FROM public.profiles WHERE team_id IN (SELECT id FROM public.teams WHERE coach_id = auth.uid())));
