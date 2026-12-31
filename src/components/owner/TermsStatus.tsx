import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Business } from "../../types";
import { loadTermsAcceptance, recordTermsAcceptance, type TermsAcceptance } from "../../lib/terms";
import { EMPTY_CONSENT, TermsConsent, isConsentGiven } from "../TermsConsent";
import { Button } from "../ui/Button";

type State = "loading" | "error" | { acceptance: TermsAcceptance | null };

// Rendered with key={business.id}. Shows who approved the terms and when, and
// asks for approval when the current version hasn't been approved yet.
export function TermsStatus({ business, onlyIfMissing = false }: { business: Business; onlyIfMissing?: boolean }) {
  const [state, setState] = useState<State>("loading");
  const [open, setOpen] = useState(false);
  const [consent, setConsent] = useState(EMPTY_CONSENT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    loadTermsAcceptance(business.id)
      .then((acceptance) => active && setState({ acceptance }))
      .catch((e: unknown) => {
        console.error("Failed to load terms acceptance:", e); // eslint-disable-line no-console
        if (active) setState("error");
      });
    return () => {
      active = false;
    };
  }, [business.id]);

  if (typeof state === "string") return null;

  if (state.acceptance) {
    if (onlyIfMissing) return null;
    return (
      <p className="rounded-2xl bg-surface p-4 text-sm text-ink shadow-soft">
        <Link to="/terms" className="font-bold text-spring underline">התקנון</Link> אושר על ידי {state.acceptance.signerName} ב-
        {new Date(state.acceptance.acceptedAt).toLocaleDateString("he-IL")}.
      </p>
    );
  }

  const approve = async () => {
    setSaving(true);
    setError("");
    try {
      await recordTermsAcceptance(business.id, business.name, consent.signerName);
      setState({ acceptance: { signerName: consent.signerName.trim(), acceptedAt: new Date().toISOString() } });
    } catch (e) {
      setError(e instanceof Error ? e.message : "האישור לא נשמר, נסו שוב.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl bg-gold/20 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink"><strong>התקנון והמחירים התעדכנו.</strong> כדי להמשיך לפרסם, קראו ואשרו את הנוסח החדש.</p>
        {!open && <Button size="sm" onClick={() => setOpen(true)}>קריאה ואישור</Button>}
      </div>
      {open && (
        <div className="mt-3 max-w-2xl space-y-3">
          <TermsConsent value={consent} onChange={setConsent} />
          <Button fullWidth disabled={!isConsentGiven(consent) || saving} onClick={approve}>
            {saving ? "שומר..." : "אישור התקנון"}
          </Button>
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
        </div>
      )}
    </div>
  );
}
