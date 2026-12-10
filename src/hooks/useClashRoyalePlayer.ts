import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ClashRoyalePlayer } from "@/services/clashRoyaleApi";
import { toast } from "@/hooks/use-toast";
import i18n from "@/i18n";

import { withBattleTrophies, type TrophySnapshot } from '@/lib/battleTrophies';

async function fetchPlayer(playerTag: string, forceRefresh: boolean = false, requireFresh = false): Promise<ClashRoyalePlayer> {
  const normalizedTag = playerTag.replace('#', '').toUpperCase();
  
  // Skip local cache check if forcing refresh - let the server handle it
  if (!forceRefresh) {
    const { data: cached } = await supabase
      .from("player_cache")
      .select("player_data, player_fetched_at")
      .eq("player_tag", normalizedTag)
      .maybeSingle();

    // If cache exists and is fresh (< 5 minutes), return it immediately
    if (cached && cached.player_data) {
      const cacheAge = cached.player_fetched_at ? Date.now() - new Date(cached.player_fetched_at).getTime() : Infinity;
      if (cacheAge < 5 * 60 * 1000) {
        return cached.player_data as unknown as ClashRoyalePlayer;
      }
    }
  }

  // Fetch from API with forceRefresh flag
  const url = new URL(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/clash-royale-api`);
  url.searchParams.set('endpoint', 'player');
  url.searchParams.set('playerTag', playerTag);
  if (forceRefresh) {
    url.searchParams.set('forceRefresh', 'true');
  }

  const response = await fetch(url.toString(), {
    headers: {
      'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token ?? ''}`,
      'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    },
  });

  if (requireFresh && (!response.ok || response.headers.get('X-Cache-Stale') === 'true')) {
    throw new Error('Fresh player profile unavailable');
  }
  if (!response.ok) {
    // Try stale cache as fallback
    const { data: cached } = await supabase
      .from("player_cache")
      .select("player_data")
      .eq("player_tag", normalizedTag)
      .maybeSingle();
      
    if (cached?.player_data) {
      toast({
        title: i18n.t('dataSync.usingCachedData'),
        description: i18n.t('dataSync.playerProfileUnavailable'),
        variant: "default",
      });
      return cached.player_data as unknown as ClashRoyalePlayer;
    }
    throw new Error(`Failed to fetch player data: ${response.statusText}`);
  }

  const data = await response.json();
  
  // Check if this was a fresh API fetch (not cached on server)
  const cacheHit = response.headers.get('X-Cache-Hit') === 'true';
  if (!cacheHit || forceRefresh) {
    toast({
      title: i18n.t('dataSync.playerDataUpdated'),
      description: i18n.t('dataSync.profileLoaded', { name: data.name || normalizedTag }),
    });
  }

  return data;
}

export function useClashRoyalePlayer(playerTag: string | null) {
  const queryClient = useQueryClient();
  
  const query = useQuery<ClashRoyalePlayer>({
    queryKey: ['clash-player', playerTag],
    queryFn: () => {
      if (!playerTag) throw new Error('Player tag required');
      return fetchPlayer(playerTag, false);
    },
    enabled: !!playerTag,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchInterval: false,
    retry: 1,
  });

  // Force refresh function that bypasses all caches
  const refresh = async (snapshot?: TrophySnapshot, requireFresh = false) => {
    if (!playerTag) return;
    const key = ['clash-player', playerTag];
    await queryClient.cancelQueries({ queryKey: key, exact: true });
    if (snapshot) queryClient.setQueryData<ClashRoyalePlayer>(key, previous =>
      previous ? withBattleTrophies(previous, snapshot) : previous);
    const freshData = withBattleTrophies(await fetchPlayer(playerTag, true, requireFresh), snapshot);
    queryClient.setQueryData(key, freshData);
    return freshData;
  };

  return {
    ...query,
    forceRefresh: () => refresh(),
    refreshAfterMatch: async (snapshot?: TrophySnapshot) => {
      // The coaching check updated the server's battle log; discard the pre-match list.
      await queryClient.invalidateQueries({ queryKey: ['clash-battles', playerTag], exact: true });
      return refresh(snapshot, true);
    },
    lastUpdated: query.dataUpdatedAt ? new Date(query.dataUpdatedAt) : null,
  };
}
