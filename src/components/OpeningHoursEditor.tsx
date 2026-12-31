import type { OpeningHoursRange } from "../types";
import { dayName } from "../lib/format";

const DAYS = [0, 1, 2, 3, 4, 5, 6];

export function OpeningHoursEditor({
  hours,
  onChange,
}: {
  hours: OpeningHoursRange[];
  onChange: (hours: OpeningHoursRange[]) => void;
}) {
  const setDay = (day: number, range: OpeningHoursRange | null) =>
    onChange([...hours.filter((h) => h.day !== day), ...(range ? [range] : [])].sort((a, b) => a.day - b.day));

  return (
    <div className="min-w-0 space-y-1.5">
      {DAYS.map((day) => {
        const range = hours.find((h) => h.day === day);
        return (
          <div key={day} className="flex min-h-10 items-center gap-2 text-sm text-ink">
            <label className="flex w-18 shrink-0 sm:w-20 cursor-pointer items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={!!range}
                onChange={(e) => setDay(day, e.target.checked ? { day, open: "09:00", close: "18:00" } : null)}
              />
              {dayName(day)}
            </label>
            {range ? (
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <input
                  type="time"
                  aria-label={`שעת פתיחה, ${dayName(day)}`}
                  value={range.open}
                  onChange={(e) => e.target.value && setDay(day, { ...range, open: e.target.value })}
                  className="input input-compact input-time min-w-0 flex-1"
                />
                <span className="text-muted">עד</span>
                <input
                  type="time"
                  aria-label={`שעת סגירה, ${dayName(day)}`}
                  value={range.close}
                  onChange={(e) => e.target.value && setDay(day, { ...range, close: e.target.value })}
                  className="input input-compact input-time min-w-0 flex-1"
                />
              </div>
            ) : (
              <span className="text-muted">סגור</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
