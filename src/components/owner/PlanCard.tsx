import { useState } from "react";
import { useBusinesses } from "../../context/BusinessesContext";
import type { Business } from "../../types";
import { parsePageStyle } from "../../lib/pageStyle";
import { PRICE_STAGES, currentStage, stagePeriod, stagePrice } from "../../lib/pricing";
import { Button } from "../ui/Button";

// What the page costs now and later, and the way out at any time.
export function PlanCard({ business }: { business: Business }) {
  const { updateBusiness } = useBusinesses();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const now = currentStage();
  const style = business.pageStyle ?? parsePageStyle(null);

  const setHidden = async (hidden: boolean) => {
    setBusy(true);
    setFailed(false);
    const ok = await updateBusiness(business.id, { pageStyle: { ...style, hidden } });
    setBusy(false);
    setFailed(!ok);
    if (ok) setAsking(false);
  };

  return (
    <div className="rounded-2xl bg-surface p-4 shadow-soft sm:p-5">
      <h2 className="font-bold text-ink">המחיר שלכם</h2>
      <ol className="mt-3 grid gap-2 sm:grid-cols-3">
        {PRICE_STAGES.map((s) => (
          <li key={s.price} className={`rounded-xl p-3 ${s === now ? "bg-action text-white" : "bg-bg text-ink"}`}>
            <div className="font-display text-xl font-bold">{stagePrice(s)}</div>
            <div className={`text-xs ${s === now ? "text-white/90" : "text-muted"}`}>
              {stagePeriod(s)}
              {s === now && ", עכשיו"}
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-muted">לא נחייב אתכם בלי הודעה מראש ובלי שתאשרו ותמסרו אמצעי תשלום.</p>

      <div className="mt-4 border-t border-border pt-4">
        {style.hidden ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink"><strong>הפרסום מבוטל.</strong> רק אתם רואים את הדף, ולא יהיה עליו חיוב.</p>
            <Button size="sm" disabled={busy} onClick={() => setHidden(false)}>{busy ? "רגע..." : "החזרת הדף לאוויר"}</Button>
          </div>
        ) : asking ? (
          <div className="space-y-3">
            <p className="text-sm text-ink">הדף יוסתר מיד מכל המשתמשים. התוכן, הביקורות והנתונים יישמרו, ואפשר להחזיר אותו בכל רגע.</p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" disabled={busy} onClick={() => setHidden(true)}>{busy ? "מבטל..." : "כן, לבטל את הפרסום"}</Button>
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => setAsking(false)}>להשאיר באוויר</Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink">אפשר לבטל בכל עת, בלי קנס ובלי שיחות.</p>
            <Button size="sm" variant="secondary" onClick={() => setAsking(true)}>ביטול הפרסום</Button>
          </div>
        )}
        {failed && <p className="mt-2 text-xs font-semibold text-red-600">השינוי לא נשמר. בדקו את החיבור לאינטרנט ונסו שוב.</p>}
      </div>
    </div>
  );
}
