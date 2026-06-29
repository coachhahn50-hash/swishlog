# SwishLog Database Schema

This document defines the database schema for the SwishLog mobile app.

## Tables

### 1. `teams`
- `id`: `uuid`, PRIMARY KEY, DEFAULT `gen_random_uuid()`
- `name`: `text`, NOT NULL
- `coach_id`: `uuid`, NOT NULL (references `profiles.id`)
- `challenge_goal`: `int4`, DEFAULT 0
- `challenge_progress`: `int4`, DEFAULT 0
- `created_at`: `timestamptz`, DEFAULT `now()`

### 2. `profiles`
Extends Supabase Auth users with application-specific metadata.
- `id`: `uuid`, PRIMARY KEY (references `auth.users.id`)
- `display_name`: `text`
- `role`: `text`, CHECK (`role` IN ('coach', 'player'))
- `team_id`: `uuid` (references `teams.id`, nullable)
- `avatar_url`: `text` (nullable)
- `join_code`: `text` (nullable)
- `created_at`: `timestamptz`, DEFAULT `now()`

### 3. `workouts`
- `id`: `uuid`, PRIMARY KEY, DEFAULT `gen_random_uuid()`
- `team_id`: `uuid` (references `teams.id`, nullable for global drills)
- `coach_id`: `uuid` (references `profiles.id`, nullable)
- `name`: `text`, NOT NULL
- `description`: `text`
- `created_at`: `timestamptz`, DEFAULT `now()`

### 4. `workout_spots`
- `id`: `uuid`, PRIMARY KEY, DEFAULT `gen_random_uuid()`
- `workout_id`: `uuid`, NOT NULL (references `workouts.id` ON DELETE CASCADE)
- `spot_x`: `float8`, NOT NULL (0-100 percentage across court width)
- `spot_y`: `float8`, NOT NULL (0-100 percentage across court height)
- `label`: `text` (e.g., 'Elbow', 'Corner 3')
- `video_url`: `text` (nullable)
- `order`: `int4`, DEFAULT 0

### 5. `shot_logs`
- `id`: `uuid`, PRIMARY KEY, DEFAULT `gen_random_uuid()`
- `user_id`: `uuid`, NOT NULL (references `profiles.id`)
- `workout_id`: `uuid`, NOT NULL (references `workouts.id`)
- `spot_id`: `uuid`, NOT NULL (references `workout_spots.id`)
- `is_make`: `boolean`, NOT NULL
- `created_at`: `timestamptz`, DEFAULT `now()`

### 6. `sessions`
- `id`: `uuid`, PRIMARY KEY, DEFAULT `gen_random_uuid()`
- `user_id`: `uuid`, NOT NULL (references `profiles.id`)
- `workout_id`: `uuid`, NOT NULL (references `workouts.id`)
- `date`: `date`, DEFAULT `current_date`
- `total_shots`: `int4`, DEFAULT 0
- `total_makes`: `int4`, DEFAULT 0
- `duration_minutes`: `int4`, DEFAULT 0

### 7. `badges`
- `id`: `uuid`, PRIMARY KEY, DEFAULT `gen_random_uuid()`
- `name`: `text`, NOT NULL
- `description`: `text`, NOT NULL
- `icon_name`: `text`
- `criteria_type`: `text`, NOT NULL
- `criteria_value`: `int4`, NOT NULL

### 8. `user_badges`
- `id`: `uuid`, PRIMARY KEY, DEFAULT `gen_random_uuid()`
- `user_id`: `uuid`, NOT NULL (references `profiles.id`)
- `badge_id`: `uuid`, NOT NULL (references `badges.id`)
- `earned_at`: `timestamptz`, DEFAULT `now()`

### 9. `user_streaks`
- `id`: `uuid`, PRIMARY KEY, DEFAULT `gen_random_uuid()`
- `user_id`: `uuid`, UNIQUE, NOT NULL (references `profiles.id`)
- `current_streak`: `int4`, DEFAULT 0
- `longest_streak`: `int4`, DEFAULT 0
- `last_log_date`: `date`

## Security (RLS Policies)

### General Rules
- Players can only see data belonging to their team.
- Coaches can manage (insert/update/delete) data for their team.

### Policies

- **profiles**:
  - `SELECT`: Users can read their own profile and profiles of teammates (same `team_id`).
  - `UPDATE`: Users can only update their own profile.
- **teams**:
  - `SELECT`: Members of the team can read team info.
  - `UPDATE`: Only the coach (`coach_id == auth.uid()`) can update team info.
- **workouts**:
  - `SELECT`: Members of the team can read workouts assigned to their team or global workouts.
  - `ALL`: Coaches can manage workouts for their team.
- **workout_spots**:
  - `SELECT`: Visible if the parent workout is visible.
  - `ALL`: Coaches can manage spots for their team's workouts.
- **shot_logs**:
  - `SELECT`: Users can read their own logs; coaches can read logs of their team members.
  - `INSERT`: Users can only insert their own logs.
- **sessions**:
  - `SELECT`: Users can read their own sessions; coaches can read sessions of their team members.
  - `INSERT`: Users can only insert their own sessions.
- **badges / user_badges / user_streaks**:
  - `SELECT`: Visible to the owner and their coach.
