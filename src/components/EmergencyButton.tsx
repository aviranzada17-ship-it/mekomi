import { useState } from "react";
import { createPortal } from "react-dom";

const NATIONAL_NUMBERS = [
  { label: "משטרה", number: "100" },
  { label: "מגן דוד אדום", number: "101" },
  { label: "כיבוי והצלה", number: "102" },
  { label: "פיקוד העורף", number: "1221" },
];

export function EmergencyButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="מספרי חירום"
        title="מספרי חירום"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-spring/10 text-base text-spring transition-colors hover:bg-spring/20"
      >
        🚨
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => setOpen(false)}
          >
            <div
              className="max-h-[85dvh] w-full max-w-sm overflow-y-auto rounded-2xl bg-surface p-5 shadow-float"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-ink">🚨 מספרי חירום</h2>
                <button onClick={() => setOpen(false)} aria-label="סגירה" className="tap px-1 text-muted">✕</button>
              </div>
              <div className="space-y-2">
                {NATIONAL_NUMBERS.map((n) => (
                  <a
                    key={n.number}
                    href={`tel:${n.number}`}
                    className="flex items-center justify-between rounded-xl bg-bg px-4 py-3 text-sm font-bold text-ink hover:bg-border"
                  >
                    <span>{n.label}</span>
                    <span className="text-spring">{n.number}</span>
                  </a>
                ))}
              </div>
              <p className="mt-3 rounded-xl bg-gold/10 p-3 text-xs text-muted">
                מספר רכז הביטחון של היישוב שלכם לא מופיע כאן - מומלץ לשמור אותו בנפרד בטלפון הנייד שלכם.
              </p>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
