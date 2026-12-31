import { Link } from "react-router-dom";
import type { Business } from "../../types";
import { itemsLabel, pageSteps, type OwnerTab } from "../../lib/pageProgress";
import { OwnerStats } from "./OwnerStats";

// What owners see first when they open their own page: who came, and the
// shortest way to every edit. Visitors never see it.
export function OwnerWindow({ business, postCount }: { business: Business; postCount: number }) {
  const steps = pageSteps(business, postCount);
  const percent = Math.round((steps.filter((s) => s.done).length / steps.length) * 100);
  const link = (tab: OwnerTab) => `/dashboard?business=${encodeURIComponent(business.id)}&tab=${tab}`;
  const edits: [OwnerTab, string][] = [
    ["design", "עיצוב הדף"],
    ["items", `עריכת ה${itemsLabel(business)}`],
    ["photos", "תמונות ועדכונים"],
    ["promote", "הטבות וקידום"],
  ];

  return (
    <section aria-label="האזור האישי של העסק" className="border-b-4 border-gold text-white" style={{ background: "var(--theme-deep)" }}>
      <div className="mx-auto max-w-5xl px-4 py-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="font-display text-lg font-bold">האזור האישי שלכם</p>
          <p className="text-xs text-white/80">רק אתם רואים את זה</p>
        </div>
        <OwnerStats business={business} />
        {business.pageStyle?.hidden && (
          <p className="mt-4 rounded-xl bg-gold px-3 py-2 text-sm font-bold text-basalt">הפרסום מבוטל, והדף מוסתר מכולם. מחזירים אותו לאוויר מ"פרטים ומחיר".</p>
        )}
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {edits.map(([tab, label]) => (
            <Link key={tab} to={link(tab)} className="rounded-xl bg-white/15 px-3 py-3 text-center text-sm font-bold hover:bg-white/25">
              {label}
            </Link>
          ))}
        </div>
        <Link to={link("overview")} className="mt-2 block rounded-xl bg-white px-4 py-3 text-center text-sm font-bold text-basalt">
          {percent < 100 ? `לניהול המלא. הדף מוכן ב-${percent}%` : "לניהול המלא"}
        </Link>
      </div>
    </section>
  );
}
