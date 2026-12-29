import { useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useSession } from "../context/SessionContext";
import { isVideoUrl } from "../lib/businessImage";

interface PhotoUploaderProps {
  photos: string[];
  onChange: (photos: string[]) => void;
  max?: number;
  label?: string;
  hint?: string;
  allowVideo?: boolean;
}

export function PhotoUploader({ photos, onChange, max = 6, label = "תמונות", hint, allowVideo }: PhotoUploaderProps) {
  const { userId } = useSession();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || !files.length || !userId) return;
    setError("");
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, max - photos.length)) {
        const ext = file.name.split(".").pop() ?? "jpg";
        const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: uploadError } = await supabase.storage.from("business-photos").upload(path, file);
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from("business-photos").getPublicUrl(path);
        uploaded.push(data.publicUrl);
      }
      onChange([...photos, ...uploaded]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "העלאת התמונה נכשלה, נסו שוב.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const removePhoto = (url: string) => onChange(photos.filter((p) => p !== url));

  return (
    <div>
      <div className="mb-1 text-sm font-bold text-ink">{label}</div>
      {hint && <p className="mb-2 text-xs text-muted">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {photos.map((url) => (
          <div key={url} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
            {isVideoUrl(url) ? (
              <video src={url} className="h-full w-full object-cover" muted loop autoPlay playsInline />
            ) : (
              <img src={url} alt="" className="h-full w-full object-cover" />
            )}
            <button
              type="button"
              onClick={() => removePhoto(url)}
              aria-label="הסרת תמונה"
              className="absolute left-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-xs text-white"
            >
              ✕
            </button>
          </div>
        ))}
        {photos.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex h-20 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border text-xs font-semibold text-muted hover:border-spring hover:text-spring disabled:opacity-60"
          >
            {uploading ? (
              <span>מעלה...</span>
            ) : (
              <>
                <span className="text-lg">📷</span>
                <span>הוספת תמונה</span>
              </>
            )}
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs font-semibold text-red-600">{error}</p>}
      <input
        ref={inputRef}
        type="file"
        accept={allowVideo ? "image/*,video/*" : "image/*"}
        multiple={max > 1}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
