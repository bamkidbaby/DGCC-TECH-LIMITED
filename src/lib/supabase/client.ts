import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "./env";

/** For sign-in and uploads in the browser. */
export function createBrowserSupabaseClient() {
  const { url, publishableKey } = getSupabaseEnv();
  return createBrowserClient(url, publishableKey);
}
