DROP POLICY IF EXISTS "Users can insert own AI usage" ON public.user_ai_usage;
DROP POLICY IF EXISTS "Users can update own AI usage" ON public.user_ai_usage;
DROP POLICY IF EXISTS "Users can delete own AI usage" ON public.user_ai_usage;
REVOKE INSERT, UPDATE, DELETE ON public.user_ai_usage FROM authenticated, anon;
GRANT SELECT ON public.user_ai_usage TO authenticated;
GRANT ALL ON public.user_ai_usage TO service_role;