import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';
import { errorResponse } from './cors.ts';

// Game lookups that spend the app's game-service key run only for a player the caller has linked.
export async function isLinkedPlayer(db: Pick<SupabaseClient, 'from'>, userId: string, tag: string): Promise<boolean | null> {
  const t = tag.trim().replace(/^#/, '').toUpperCase();
  const { data, error } = await db.from('player_profiles').select('id')
    .eq('user_id', userId).in('player_tag', [t, '#' + t]).limit(1).maybeSingle();
  if (error) return null;
  return !!data;
}

export async function requireLinkedPlayer(db: Pick<SupabaseClient, 'from'>, userId: string, tag: string): Promise<Response | null> {
  const linked = await isLinkedPlayer(db, userId, tag);
  if (linked === null) return errorResponse('Unable to verify player', 503);
  return linked ? null : errorResponse('Linked player required', 403);
}
