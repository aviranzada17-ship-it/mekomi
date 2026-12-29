import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

const DAY_LETTERS = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

// Real call/WhatsApp clicks per day for the last 7 days (today included).
export function WeeklyLeads({ businessId }: { businessId: string }) {
  const [dates, setDates] = useState<string[] | null>(null);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
  const since = days[0].toISOString();

  useEffect(() => {
    let active = true;
    supabase
      .from("leads")
      .select("created_at")
      .eq("business_id", businessId)
      .gte("created_at", since)
      .then(({ data, error }) => {
        if (error) console.error("Failed to load leads:", error.message); // eslint-disable-line no-console
        if (active) setDates((data ?? []).map((r) => r.created_at as string));
      });
    return () => {
      active = false;
    };
  }, [businessId, since]);

  const counts = days.map((d) => (dates ?? []).filter((iso) => dayKey(new Date(iso)) === dayKey(d)).length);
  const max = Math.max(1, ...counts);
  const total = counts.reduce((a, b) => a + b, 0);

  return (
    <>
      <div className="flex h-32 gap-2">
        {days.map((d, i) => (
          <div key={d.toISOString()} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <span className="text-xs font-bold text-ink">{counts[i] > 0 ? counts[i] : ""}</span>
            <div
              className={`w-full rounded-t-md ${counts[i] > 0 ? "bg-spring" : "bg-border"}`}
              style={{ height: counts[i] > 0 ? `${(counts[i] / max) * 75}%` : "4px" }}
            />
            <span className="text-[11px] text-muted">{DAY_LETTERS[d.getDay()]}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">
        {dates === null
          ? "טוען..."
          : total === 0
            ? "עדיין אין פניות השבוע. שתפו את הדף שלכם בקבוצות של היישוב כדי להתחיל."
            : "כל לחיצה של תושב על \"התקשרו\" או \"וואטסאפ\" נספרת כאן."}
      </p>
    </>
  );
}
