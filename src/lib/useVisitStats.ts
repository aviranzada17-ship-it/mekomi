import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

export interface VisitDay {
  date: Date;
  visitors: number;
}

export interface VisitStats {
  visitors: number;
  days: VisitDay[]; // the last 14 days, oldest first
}

const dayKey = (d: Date) => d.toLocaleDateString("en-CA"); // YYYY-MM-DD, as the server sends it

export function useVisitStats(businessId: string) {
  const [result, setResult] = useState<{ id: string; stats?: VisitStats; failed?: boolean }>({ id: "" });

  useEffect(() => {
    let active = true;
    supabase.rpc("business_visit_stats", { target_id: businessId }).then(({ data, error }) => {
      if (!active) return;
      if (error || !data) {
        console.error("Failed to load visit stats:", error?.message ?? "not the owner"); // eslint-disable-line no-console
        setResult({ id: businessId, failed: true });
        return;
      }
      const byDay = new Map(data.days.map((d) => [d.day, d.visitors]));
      const days = Array.from({ length: 14 }, (_, i) => {
        const date = new Date();
        date.setHours(12, 0, 0, 0);
        date.setDate(date.getDate() - (13 - i));
        return { date, visitors: byDay.get(dayKey(date)) ?? 0 };
      });
      setResult({ id: businessId, stats: { visitors: data.visitors, days } });
    });
    return () => {
      active = false;
    };
  }, [businessId]);

  return result.id === businessId ? result : { id: businessId };
}
