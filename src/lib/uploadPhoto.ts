import { supabase } from "./supabaseClient";

export async function uploadPhoto(userId: string, file: File): Promise<string> {
  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("business-photos").upload(path, file);
  if (error) throw error;
  return supabase.storage.from("business-photos").getPublicUrl(path).data.publicUrl;
}
