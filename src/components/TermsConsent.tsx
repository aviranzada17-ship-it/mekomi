import { useEffect, useRef, useState } from "react";
import { PRICING_SENTENCE } from "../lib/pricing";
import { BusinessTerms } from "./BusinessTerms";

export interface Consent {
  signerName: string;
  accepted: boolean;
}

export const EMPTY_CONSENT: Consent = { signerName: "", accepted: false };

export const isConsentGiven = (c: Consent) => c.accepted && c.signerName.trim().length >= 2;

// The whole text of the terms, then the name and the checkbox. The checkbox
// opens only once the text has been scrolled to its end.
export function TermsConsent({
  value,
  onChange,
  title = "התקנון, רגע לפני שמפרסמים",
  hint = "זה ההסכם בינינו. גללו עד הסוף כדי לאשר ולפרסם.",
}: {
  value: Consent;
  onChange: (c: Consent) => void;
  title?: string;
  hint?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [readProgress, setReadProgress] = useState(0);
  const [reachedEnd, setReachedEnd] = useState(false);

  const measure = () => {
    const box = boxRef.current;
    if (!box || box.clientHeight === 0) return;
    const scrollable = box.scrollHeight - box.clientHeight;
    const progress = scrollable <= 0 ? 1 : Math.min(1, box.scrollTop / scrollable);
    setReadProgress(progress);
    if (scrollable - box.scrollTop < 24) setReachedEnd(true);
  };
  useEffect(measure, []);

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-spring">
      <div className="bg-surface px-4 pt-4 pb-3">
        <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
        <p className="mt-1 text-xs text-muted">{hint}</p>
      </div>
      <div className="h-1 bg-border" aria-hidden="true">
        <div className="h-full bg-action" style={{ width: `${reachedEnd ? 100 : readProgress * 100}%` }} />
      </div>
      <div
        ref={boxRef}
        onScroll={measure}
        tabIndex={0}
        role="region"
        aria-label="תקנון רישום עסקים"
        className="h-80 overflow-y-auto bg-bg p-4 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-gold"
      >
        <BusinessTerms />
      </div>
      <div className="space-y-3 border-t border-border bg-surface p-4">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-ink">השם המלא שלכם</span>
          <input
            value={value.signerName}
            onChange={(e) => onChange({ ...value, signerName: e.target.value })}
            autoComplete="name"
            maxLength={80}
            className="input"
          />
        </label>
        <label className={`flex items-start gap-3 text-sm text-ink ${reachedEnd || value.accepted ? "cursor-pointer" : "opacity-60"}`}>
          <input
            type="checkbox"
            checked={value.accepted}
            disabled={!reachedEnd && !value.accepted}
            onChange={(e) => onChange({ ...value, accepted: e.target.checked })}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-action)]"
          />
          <span>
            קראתי את התקנון ואני מאשר/ת אותו בשם העסק. <strong>אני אחראי/ת לתוכן, למוצרים ולשירותים שלי</strong>, ואשפה
            את מפעיל מרחב 90 אם תוגש נגדו תביעה בגללם. המחיר: {PRICING_SENTENCE}. אפשר לבטל בכל עת.
          </span>
        </label>
        {!reachedEnd && !value.accepted && <p className="text-xs font-semibold text-muted">האישור ייפתח כשתגיעו לסוף התקנון.</p>}
      </div>
    </div>
  );
}
