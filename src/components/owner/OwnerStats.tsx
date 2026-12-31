import type { Business } from "../../types";
import { useVisitStats } from "../../lib/useVisitStats";

// Visitors are counted from this day on; views were counted before it too.
const VISITORS_COUNTED_FROM = new Date(2026, 11, 31);

// The numbers an owner asks about first: people, then views and contacts.
export function OwnerStats({ business, withChart = false }: { business: Business; withChart?: boolean }) {
  const { stats, failed } = useVisitStats(business.id);
  const number = (n: number) => n.toLocaleString("he-IL");
  const max = Math.max(1, ...(stats?.days.map((d) => d.visitors) ?? []));

  return (
    <div>
      <dl className="grid grid-cols-3 gap-3 text-white">
        <Figure label="מבקרים" value={stats ? number(stats.visitors) : failed ? "?" : "…"} big />
        <Figure label="צפיות" value={number(business.viewCount)} />
        <Figure label="פניות" value={number(business.leadCount ?? 0)} />
      </dl>
      {failed && <p className="mt-2 text-xs text-white/80">מספר המבקרים לא נטען. רעננו את העמוד כדי לנסות שוב.</p>}

      {withChart && stats && (
        <figure className="mt-5">
          <figcaption className="mb-2 text-xs text-white/80">מבקרים ביום, בשבועיים האחרונים
            {new Date(business.createdAt) < VISITORS_COUNTED_FROM && " (נספרים מ-31.12.2026)"}
          </figcaption>
          <div className="flex h-24 items-end gap-1 sm:gap-1.5">
            {stats.days.map((d, i) => (
              <div
                key={i}
                title={`${d.date.getDate()}.${d.date.getMonth() + 1}: ${d.visitors === 1 ? "מבקר אחד" : `${d.visitors} מבקרים`}`}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
              >
                {d.visitors > 0 && <span className="text-[11px] font-bold text-white">{d.visitors}</span>}
                <div
                  className={`w-full rounded-t ${d.visitors > 0 ? "bg-gold" : "bg-white/20"}`}
                  style={{ height: d.visitors > 0 ? `${(d.visitors / max) * 60}%` : "3px" }}
                />
                <span className={`text-[10px] text-white/75 ${i % 2 === 0 ? "invisible sm:visible" : ""}`}>{d.date.getDate()}</span>
              </div>
            ))}
          </div>
        </figure>
      )}
    </div>
  );
}

function Figure({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="text-xs text-white/80 sm:text-sm">{label}</dt>
      <dd className={`font-display leading-none font-bold ${big ? "text-4xl text-gold sm:text-5xl" : "text-4xl sm:text-5xl"}`}>{value}</dd>
    </div>
  );
}
