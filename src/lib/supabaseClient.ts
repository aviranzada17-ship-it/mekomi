import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    "Supabase env vars are missing — set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local. " +
      "The app keeps working on local demo data until then."
  );
}

// Falls back to placeholder values so createClient doesn't throw before the real
// project is configured; isSupabaseConfigured is what callers should check first.
export const supabase = createClient<Database>(
  url || "https://placeholder.supabase.co",
  anonKey || "placeholder-anon-key"
);

// Every visitor gets a silent anonymous session (no signup form), matching today's
// zero-friction demo feel. A business owner who wants a recoverable account can later
// "upgrade" this same session to email/password via supabase.auth.updateUser — their
// anonymously-created businesses/reviews/likes carry over because the user id doesn't change.
export async function ensureSession() {
  if (!isSupabaseConfigured) return null;
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session;
  const { data: signInData, error } = await supabase.auth.signInAnonymously();
  if (error) {
    // eslint-disable-next-line no-console
    console.error("Anonymous sign-in failed:", error.message);
    return null;
  }
  return signInData.session;
}
