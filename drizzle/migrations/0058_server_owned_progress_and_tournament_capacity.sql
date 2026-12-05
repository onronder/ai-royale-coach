-- Achievements and mastery are written only by the server.
DROP POLICY IF EXISTS "Users can insert own achievements" ON public.user_achievements;
DROP POLICY IF EXISTS "Users can update own achievements" ON public.user_achievements;
DROP POLICY IF EXISTS "Users can delete own achievements" ON public.user_achievements;
REVOKE INSERT, UPDATE, DELETE ON public.user_achievements FROM anon, authenticated;
DROP POLICY IF EXISTS "Users can insert own progress" ON public.achievement_progress;
DROP POLICY IF EXISTS "Users can update own progress" ON public.achievement_progress;
DROP POLICY IF EXISTS "Users can delete own progress" ON public.achievement_progress;
REVOKE INSERT, UPDATE, DELETE ON public.achievement_progress FROM anon, authenticated;
GRANT SELECT ON public.user_achievements, public.achievement_progress TO authenticated;
GRANT ALL ON public.user_achievements, public.achievement_progress TO service_role;

-- Daily free-use records cannot be erased by the user.
DROP POLICY IF EXISTS "Users can delete own usage logs" ON public.daily_usage_logs;
REVOKE DELETE ON public.daily_usage_logs FROM anon, authenticated;

-- Tournament sign-ups only while registration is open and places remain.
CREATE OR REPLACE FUNCTION public.guard_tournament_registration()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE t public.tournaments; taken integer;
BEGIN
  SELECT * INTO t FROM public.tournaments WHERE id = NEW.tournament_id FOR UPDATE;
  IF NOT FOUND OR t.status IS DISTINCT FROM 'registration' THEN
    RAISE EXCEPTION 'tournament registration closed' USING ERRCODE = '42501';
  END IF;
  IF t.max_participants IS NOT NULL THEN
    SELECT count(*) INTO taken FROM public.tournament_registrations WHERE tournament_id = NEW.tournament_id;
    IF taken >= t.max_participants THEN
      RAISE EXCEPTION 'tournament full' USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.guard_tournament_registration() FROM public, anon, authenticated;
DROP TRIGGER IF EXISTS guard_tournament_registration ON public.tournament_registrations;
CREATE TRIGGER guard_tournament_registration BEFORE INSERT ON public.tournament_registrations
  FOR EACH ROW EXECUTE FUNCTION public.guard_tournament_registration();