-- ============================================================
-- LOCKED IN — Database Migration
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- ── PROFILES ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id         uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  timezone   text        NOT NULL DEFAULT 'UTC',
  theme      text        NOT NULL DEFAULT 'dark'
             CHECK (theme IN ('dark','light'))
);

-- Auto-create profile when user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (NEW.id)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ── TASKS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.tasks (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name        text        NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  note        text             CHECK (note IS NULL OR char_length(note) <= 280),
  tier        text        NOT NULL CHECK (tier IN ('critical','high','medium','low')),
  frequency   text        NOT NULL CHECK (frequency IN ('daily','weekly','monthly')),
  is_active   boolean     NOT NULL DEFAULT true,
  sort_order  integer     NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS tasks_user_active ON public.tasks (user_id, is_active);

-- ── COMPLETIONS ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.completions (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id      uuid        NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  user_id      uuid        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  period_key   text        NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),

  -- One completion per task per period — enforced at DB level
  UNIQUE (task_id, period_key)
);

CREATE INDEX IF NOT EXISTS completions_user_period ON public.completions (user_id, period_key);
CREATE INDEX IF NOT EXISTS completions_task        ON public.completions (task_id);

-- ── ROW LEVEL SECURITY ─────────────────────────────────────
ALTER TABLE public.profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.completions ENABLE ROW LEVEL SECURITY;

-- Profiles: users can only see/edit their own
CREATE POLICY "profiles: own row only"
  ON public.profiles FOR ALL
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Tasks: users can only CRUD their own tasks
CREATE POLICY "tasks: own rows only"
  ON public.tasks FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Completions: users can only CRUD their own completions
CREATE POLICY "completions: own rows only"
  ON public.completions FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ── REALTIME ───────────────────────────────────────────────
-- Enable realtime for completions (two-tab sync)
ALTER PUBLICATION supabase_realtime ADD TABLE public.completions;

-- ── DONE ───────────────────────────────────────────────────
-- Verify setup by running:
-- SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';
