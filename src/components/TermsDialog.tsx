import { useEffect, useRef, useState } from "react";
import { TERMS, type TermsDoc } from "../lib/terms";
import { TermsText } from "./TermsText";
import { Button } from "./ui/Button";

// A button that opens the full terms in a window over the page. With
// onApprove, the window ends with an approval button that ticks the checkbox.
export function TermsButton({ doc = "business", onApprove, className }: { doc?: TermsDoc; onApprove?: () => void; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant="secondary" size="sm" className={className} onClick={() => setOpen(true)}>
        לקריאת התקנון
      </Button>
      {open && <TermsWindow doc={doc} onClose={() => setOpen(false)} onApprove={onApprove} />}
    </>
  );
}

function TermsWindow({ doc, onClose, onApprove }: { doc: TermsDoc; onClose: () => void; onApprove?: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  // showModal gives the focus trap, the Escape key and the inert page behind
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={TERMS[doc].title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed m-auto h-[92dvh] max-h-none w-[calc(100%-1.5rem)] max-w-2xl overflow-hidden rounded-2xl bg-surface p-0 text-ink shadow-float backdrop:bg-black/55 sm:h-[85dvh]"
    >
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-3">
          <h2 className="font-display text-lg font-bold">{TERMS[doc].title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגירת התקנון"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-bg text-ink hover:bg-border"
          >
            ✕
          </button>
        </div>
        <div tabIndex={0} role="region" aria-label="נוסח התקנון" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          <TermsText doc={doc} />
        </div>
        <div className="shrink-0 border-t border-border p-3">
          {onApprove ? (
            <Button
              type="button"
              fullWidth
              onClick={() => {
                onApprove();
                onClose();
              }}
            >
              קראתי ואני מאשר/ת
            </Button>
          ) : (
            <Button type="button" fullWidth variant="secondary" onClick={onClose}>סגירה</Button>
          )}
        </div>
      </div>
    </dialog>
  );
}
