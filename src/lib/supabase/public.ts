import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

/**
 * For published website content. It reads no cookies, so pages using it can
 * stay static. Responses are cached under the given tags for one hour.
 */
export function createPublicClient(tags: string[]) {
  const { url, publishableKey } = getSupabaseEnv();

  return createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, next: { tags, revalidate: 3600 } }),
    },
  });
}
