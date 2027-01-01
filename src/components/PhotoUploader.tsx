import { useRef, useState } from "react";
import { useSession } from "../context/SessionContext";
import { isVideoUrl } from "../lib/businessImage";
import { uploadPhoto } from "../lib/uploadPhoto";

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
        uploaded.push(await uploadPhoto(userId, file));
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
          <div key={url} className="relative aspect-square w-[calc((100%-1.5rem)/4)] max-w-20 shrink-0 overflow-hidden rounded-xl">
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
            className="flex h-20 w-20 shrink-0 flex-col items-center justify-center gap-1 max-sm:h-auto max-sm:min-h-16 max-sm:w-[calc((100%-1.5rem)/4)] max-sm:min-w-18 rounded-xl border-2 border-dashed border-border text-xs font-semibold text-muted hover:border-spring hover:text-spring disabled:opacity-60"
          >
            {uploading ? (
              <span>מעלה...</span>
            ) : (
              <>
                <span className="text-lg">📷</span>
                <span className="px-1 leading-tight">הוספת תמונה</span>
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
