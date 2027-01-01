import { supabase } from "./supabaseClient";

const MAX_SIDE = 1800;

// Phone photos weigh several megabytes and carry the place they were taken.
// Redrawing them makes the page load fast and drops that location.
async function shrink(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") return file;
  if (file.type === "image/png" && file.size < 1_000_000) return file; // usually a logo, often transparent
  try {
    const image = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return file;
    // a transparent logo would otherwise turn black as a JPEG
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    return (await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.84))) ?? file;
  } catch {
    return file; // a format this browser can't draw: send it as it is
  }
}

export async function uploadPhoto(userId: string, file: File): Promise<string> {
  const photo = await shrink(file);
  const ext = photo === file ? (file.name.split(".").pop() ?? "jpg") : "jpg";
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("business-photos").upload(path, photo, { contentType: photo.type || undefined });
  if (error) throw error;
  return supabase.storage.from("business-photos").getPublicUrl(path).data.publicUrl;
}
