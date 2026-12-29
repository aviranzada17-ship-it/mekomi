import { useState } from "react";
import clsx from "clsx";

const faqs = [
  {
    q: "איך מפרסמים עסק חדש באפליקציה?",
    a: "לוחצים על \"הוספת עסק חדש\", ממלאים שם עסק, קטגוריה, יישוב ותיאור קצר - והמערכת בונה לכם טיוטת דף שאפשר לערוך ולפרסם מיד.",
  },
  {
    q: "האם הפרסום באתר בתשלום?",
    a: "הפרסום חינמי עד 10.3.2027, כחלק ממבצע ההשקה. יש גם אפשרות למנוי פרימיום שמעניק חשיפה גבוהה יותר, מיקום מובלט ועוד תמונות בעמוד העסק.",
  },
  {
    q: "איך מזמינים תור או מוצר?",
    a: "בעמוד העסק יש כפתורי הזמנה - קביעת תור ליומן השירותים, או הוספה לסל לעסקי מזון וחנויות. הבקשה נשלחת לעסק בוואטסאפ, והעסק מאשר לכם.",
  },
  {
    q: "מי יכול לפרסם באפליקציה?",
    a: "כל בעל עסק באזור הבקעה, עמק המעיינות ועמק הירדן - עסקים קטנים ובינוניים, פרילנסרים, בעלי מקצוע ומי שמחפש או מציע דירה ומשרה.",
  },
];

export function FaqAccordion() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="font-display mb-4 text-xl font-bold text-ink">שאלות נפוצות</h2>
      <div className="space-y-2">
        {faqs.map((item, i) => (
          <div key={item.q} className="overflow-hidden rounded-2xl border border-border bg-surface">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="flex w-full items-center justify-between gap-3 p-4 text-right font-semibold text-ink"
            >
              {item.q}
              <span className={clsx("text-muted transition-transform", open === i && "rotate-45")}>
                ＋
              </span>
            </button>
            {open === i && <p className="px-4 pb-4 text-sm leading-relaxed text-muted">{item.a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
