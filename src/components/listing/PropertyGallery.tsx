import { useEffect, useRef, useState } from "react";

// Swipe through the photos; tap one to see it whole.
export function PropertyGallery({ photos }: { photos: string[] }) {
  const [full, setFull] = useState<number | null>(null);
  const one = photos.length === 1;

  return (
    <>
      <div className={`scroll-snap-x flex gap-2 overflow-x-auto ${one ? "" : "sm:grid sm:auto-cols-fr sm:grid-flow-col"}`}>
        {photos.map((url, i) => (
          <button
            key={url}
            type="button"
            onClick={() => setFull(i)}
            aria-label={`הגדלת תמונה ${i + 1} מתוך ${photos.length}`}
            className={`snap-item relative aspect-[4/3] shrink-0 overflow-hidden rounded-2xl ${one ? "w-full sm:aspect-[2/1]" : "w-[88%] sm:w-auto"}`}
          >
            <img src={url} alt="" className="h-full w-full object-cover" />
            {!one && (
              <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2.5 py-1 text-xs font-bold text-white sm:hidden">
                <bdi>{i + 1}/{photos.length}</bdi>
              </span>
            )}
          </button>
        ))}
      </div>
      {full !== null && <PhotoWindow photos={photos} index={full} onMove={setFull} onClose={() => setFull(null)} />}
    </>
  );
}

function PhotoWindow({ photos, index, onMove, onClose }: { photos: string[]; index: number; onMove: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);
  const step = (by: number) => onMove((index + by + photos.length) % photos.length);

  return (
    <dialog
      ref={ref}
      aria-label="תמונות הנכס"
      onClose={onClose}
      onKeyDown={(e) => {
        // right to left: the left arrow goes forward
        if (e.key === "ArrowLeft") step(1);
        if (e.key === "ArrowRight") step(-1);
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-black p-0 text-white"
    >
      <img src={photos[index]} alt={`תמונה ${index + 1} מתוך ${photos.length}`} className="h-full w-full object-contain" />
      <button type="button" onClick={onClose} aria-label="סגירה" className="absolute right-3 top-3 h-11 w-11 rounded-full bg-black/60 text-lg">✕</button>
      {photos.length > 1 && (
        <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-4 text-sm font-bold">
          <button type="button" onClick={() => step(-1)} className="h-11 rounded-full bg-black/60 px-5">הקודמת</button>
          <bdi>{index + 1}/{photos.length}</bdi>
          <button type="button" onClick={() => step(1)} className="h-11 rounded-full bg-black/60 px-5">הבאה</button>
        </div>
      )}
    </dialog>
  );
}
