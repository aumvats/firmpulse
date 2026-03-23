import { createServiceRoleClient } from "@/lib/supabase/server";

interface CacheEntry {
  cache_key: string;
  response_json: unknown;
  cached_at: string;
  ttl_hours: number;
}

export async function getCachedResponse<T>(cacheKey: string): Promise<T | null> {
  try {
    const supabase = createServiceRoleClient();
    const { data, error } = await supabase
      .from("api_cache")
      .select("response_json, cached_at, ttl_hours")
      .eq("cache_key", cacheKey)
      .single();

    if (error || !data) return null;

    const entry = data as CacheEntry;
    const cachedAt = new Date(entry.cached_at);
    const now = new Date();
    const ageHours = (now.getTime() - cachedAt.getTime()) / (1000 * 60 * 60);

    if (ageHours > entry.ttl_hours) {
      // Cache expired — delete and return null
      await supabase.from("api_cache").delete().eq("cache_key", cacheKey);
      return null;
    }

    return entry.response_json as T;
  } catch (err) {
    console.error("Cache read failed:", err);
    return null;
  }
}

export async function setCachedResponse(
  cacheKey: string,
  data: unknown,
  ttlHours: number
): Promise<void> {
  try {
    const supabase = createServiceRoleClient();
    await supabase.from("api_cache").upsert(
      {
        cache_key: cacheKey,
        response_json: data,
        cached_at: new Date().toISOString(),
        ttl_hours: ttlHours,
      },
      { onConflict: "cache_key" }
    );
  } catch (err) {
    console.error("Cache write failed:", err);
  }
}
