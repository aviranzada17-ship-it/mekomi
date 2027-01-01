import type { ReactNode } from "react";
import { PRICING_SENTENCE } from "../lib/pricing";
import type { TermsDoc } from "../lib/terms";
import { TermsButton } from "./TermsDialog";

export interface Consent {
  signerName: string;
  accepted: boolean;
}

export const EMPTY_CONSENT: Consent = { signerName: "", accepted: false };

export const isConsentGiven = (c: Consent) => c.accepted && c.signerName.trim().length >= 2;

const STATEMENT: Record<TermsDoc, ReactNode> = {
  business: (
    <>
      קראתי את התקנון ואני מאשר/ת אותו בשם העסק. <strong>אני אחראי/ת לתוכן, למוצרים ולשירותים שלי</strong>, ואשפה את
      מפעיל מרחב 90 אם תוגש נגדו תביעה בגללם. המחיר: {PRICING_SENTENCE}. אפשר לבטל בכל עת.
    </>
  ),
  job: (
    <>
      קראתי את תקנון מודעות הדרושים ואני מאשר/ת אותו. <strong>אני אחראי/ת לתוכן המודעה</strong>, ואשפה את מפעיל מרחב 90
      אם תוגש נגדו תביעה בגללה. הפרסום בחינם, ואפשר להסיר את המודעה בכל עת.
    </>
  ),
  property: (
    <>
      קראתי את תקנון מודעות הדירה ואני מאשר/ת אותו. <strong>אני בעל/ת הנכס או מורשה לפרסם אותו, והפרטים נכונים.</strong>{" "}
      אשפה את מפעיל מרחב 90 אם תוגש נגדו תביעה בגלל המודעה. הפרסום בחינם, ואפשר להסיר אותה בכל עת.
    </>
  ),
};

// The approval that sits right above the publish button: a button that opens
// the full terms, the owner's name and the checkbox.
export function TermsConsent({ doc = "business", value, onChange }: { doc?: TermsDoc; value: Consent; onChange: (c: Consent) => void }) {
  return (
    <div className="space-y-3 rounded-2xl border-2 border-spring bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h3 className="font-display text-lg font-bold text-ink">אישור התקנון</h3>
        <TermsButton doc={doc} onApprove={() => onChange({ ...value, accepted: true })} />
      </div>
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
      <label className="flex cursor-pointer items-start gap-3 text-sm text-ink">
        <input
          type="checkbox"
          checked={value.accepted}
          onChange={(e) => onChange({ ...value, accepted: e.target.checked })}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-action)]"
        />
        <span>{STATEMENT[doc]}</span>
      </label>
    </div>
  );
}
