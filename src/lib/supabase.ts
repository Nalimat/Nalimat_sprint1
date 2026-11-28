import { createClient } from "@supabase/supabase-js";

// Publishable values: safe in the browser. Data access is enforced by Row Level Security.
const url = import.meta.env.VITE_SUPABASE_URL ?? "https://dicyinqbegfqvufdwlnj.supabase.co";
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_hAZ21BraAZ8DLvxPc39l0w_aoisW3iK";

export const SUPABASE_URL = url;
export const SUPABASE_KEY = key;

export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
