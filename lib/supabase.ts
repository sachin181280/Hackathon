import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const ROOMS_BUCKET = "rooms";

let client: SupabaseClient | null = null;

/** Returns null when Supabase env vars are not configured. */
export function getSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  client ??= createClient(url, key, { auth: { persistSession: false } });
  return client;
}

export async function uploadToRooms(path: string, body: Blob | Uint8Array, contentType: string) {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Supabase is not configured.");
  const bucket = supabase.storage.from(ROOMS_BUCKET);
  const { error } = await bucket.upload(path, body, { contentType });
  if (error) throw new Error(`Supabase upload failed: ${error.message}`);
  return bucket.getPublicUrl(path).data.publicUrl;
}
