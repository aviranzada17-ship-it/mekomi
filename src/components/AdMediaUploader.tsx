import { useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useSession } from "../context/SessionContext";

export function isVideoUrl(url: string) {
  return /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url);
}

interface AdMediaUploaderProps {
  mediaUrl?: string;
  onChange: (url: string | undefined) => void;
}

export function AdMediaUploader({ mediaUrl, onChange }: AdMediaUploaderProps) {
  const { userId } = useSession();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file || !userId) return;
    setError("");
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() ?? "jpg";
      const path = `${userId}/ad-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("business-photos").upload(path, file);
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("business-photos").getPublicUrl(path);
      onChange(data.publicUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "ההעלאה נכשלה, נסו שוב.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      {mediaUrl ? (
        <div className="relative h-32 w-full overflow-hidden rounded-xl">
          {isVideoUrl(mediaUrl) ? (
            <video src={mediaUrl} className="h-full w-full object-cover" muted loop autoPlay playsInline />
          ) : (
            <img src={mediaUrl} alt="" className="h-full w-full object-cover" />
          )}
          <button
            type="button"
            onClick={() => onChange(undefined)}
            aria-label="הסרת המדיה"
            className="absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-xs text-white"
          >
            ✕
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex h-32 w-full flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border text-xs font-semibold text-muted hover:border-coral hover:text-coral disabled:opacity-60"
        >
          {uploading ? (
            <span>מעלה...</span>
          ) : (
            <>
              <span className="text-lg">🎬</span>
              <span>העלאת תמונה או רילס</span>
            </>
          )}
        </button>
      )}
      {error && <p className="mt-1 text-xs font-semibold text-red-600">{error}</p>}
      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files)}
      />
    </div>
  );
}
