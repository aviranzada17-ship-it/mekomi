import type { OwnerTab, PageStep } from "../../lib/pageProgress";

// Page progress as a drive up Route 90: every finished step moves the car
// towards the sign at the end of the road.
export function PageRoad({ steps, onOpen }: { steps: PageStep[]; onOpen: (tab: OwnerTab) => void }) {
  const missing = steps.filter((s) => !s.done);
  const percent = Math.round(((steps.length - missing.length) / steps.length) * 100);

  return (
    <div className="overflow-hidden rounded-2xl bg-surface shadow-soft">
      <div className="relative h-16 bg-asphalt" role="img" aria-label={`הדף מוכן ב-${percent} אחוז`}>
        <div className="road-line absolute inset-x-0 top-1/2 h-1 -translate-y-1/2" />
        <div className="road-sign absolute top-1/2 left-2 -translate-y-1/2 rounded-lg px-3 py-1.5 text-xs font-bold">
          דף מושלם
        </div>
        <div className="absolute inset-y-0 right-2 left-24">
          <div
            className="absolute top-1/2 -translate-y-1/2 text-3xl transition-[right] duration-700"
            style={{ right: `calc(${percent}% - ${(percent / 100) * 2.25}rem)` }}
          >
            🚗
          </div>
        </div>
      </div>
      <div className="p-4">
        {missing.length === 0 ? (
          <p className="text-sm font-bold text-success">הגעתם. בדף שלכם יש כל מה שלקוח מחפש.</p>
        ) : (
          <>
            <h2 className="font-bold text-ink">הדף שלכם מוכן ב-{percent}%. מה עוד חסר?</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {missing.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => onOpen(s.tab)}
                  className="rounded-full border border-border bg-bg px-3 py-2 text-sm font-semibold text-ink hover:border-spring hover:text-spring"
                >
                  + {s.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
