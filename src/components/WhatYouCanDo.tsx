import { useState } from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";

const ACTIONS = [
  { to: "/community", icon: "📋", title: "לכתוב בלוח ההודעות", text: "אבדה מציאה, מחפשים טרמפ, מוכרים ספה או מארגנים אירוע? כתבו, וכל היישוב יראה." },
  { to: "/deals", icon: "🎁", title: "לקבל הטבות ולהשתתף בהגרלות", text: "הנחות, כרטיסי נאמנות והגרלות של עסקים מהאזור, במקום אחד." },
  { to: "/request", icon: "🔧", title: "למצוא בעל מקצוע", text: "כתבו מה צריך ואיפה, ותקבלו את מי שהכי קרוב אליכם." },
  { to: "/jobs", icon: "💼", title: "למצוא עבודה או עובדים", text: "משרות באזור, בלי תיווך ובלי תשלום." },
  { to: "/real-estate", icon: "🏠", title: "למצוא או לפרסם דירה", text: "להשכרה ולמכירה, עם תמונות וכל הפרטים, בחינם." },
  { to: "/new-business", icon: "🏪", title: "לפרסם עסק", text: "דף משלכם עם תמונות, תפריט ושעות פתיחה, תוך כמה דקות." },
];

export function WhatYouCanDo() {
  return (
    <section className="mx-auto max-w-5xl px-4 pb-4 pt-10">
      <h2 className="font-display text-2xl font-bold text-ink">מה אפשר לעשות כאן?</h2>
      <p className="mt-1 max-w-xl text-sm text-muted">
        מרחב 90 הוא המקום של תושבי הבקעה, עמק בית שאן והמעיינות ועמק הירדן. אתם קובעים מי בולט בו, ואתם ממלאים אותו.
      </p>

      <div className="mt-5 grid gap-6 lg:grid-cols-2 lg:gap-10">
        <LikeDemo />
        <ul className="divide-y divide-border">
          {ACTIONS.map((a) => (
            <li key={a.to}>
              <Link to={a.to} className="group flex items-start gap-3 py-3">
                <span className="text-xl leading-6" aria-hidden="true">{a.icon}</span>
                <span>
                  <span className="block font-bold text-ink group-hover:text-spring">{a.title}</span>
                  <span className="block text-sm text-muted">{a.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const DEMO = [
  { id: "bakery", name: "🥐 מאפייה", likes: 12 },
  { id: "garage", name: "🚗 מוסך", likes: 11 },
  { id: "barber", name: "💈 ספר", likes: 10 },
];
const ROW = 56;

// Search results really are sorted by likes, so the quickest way to explain
// the like button is to let people push a business up the list themselves.
function LikeDemo() {
  const [likes, setLikes] = useState<Record<string, number>>({});
  const count = (b: (typeof DEMO)[number]) => b.likes + (likes[b.id] ?? 0);
  const order = [...DEMO].sort((a, b) => count(b) - count(a)).map((b) => b.id);
  const pressed = Object.keys(likes).length > 0;

  return (
    <div className="rounded-3xl bg-palm-deep p-5 text-white sm:p-6">
      <h3 className="font-display text-xl font-bold">הלייק שלכם מקדם עסקים</h3>
      <p className="mt-1 text-sm text-white/85">
        עסק שמקבל יותר לייקים מופיע גבוה יותר בחיפוש. ככה עסק טוב מהיישוב מקבל את הבמה שמגיעה לו.
      </p>

      <div className="relative mt-4" style={{ height: ROW * DEMO.length }}>
        {DEMO.map((b) => (
          <div
            key={b.id}
            className="absolute inset-x-0 flex h-12 items-center justify-between rounded-xl bg-white/10 pl-2 pr-4 transition-transform duration-500 motion-reduce:transition-none"
            style={{ transform: `translateY(${order.indexOf(b.id) * ROW}px)` }}
          >
            <span className="font-bold">{b.name}</span>
            <button
              type="button"
              onClick={() => setLikes((l) => ({ ...l, [b.id]: (l[b.id] ?? 0) + 1 }))}
              aria-label={`לייק לדוגמה ל${b.name.slice(3)}`}
              className={clsx(
                "flex h-10 min-w-16 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-bold transition-colors",
                likes[b.id] ? "bg-action" : "bg-white/15 hover:bg-white/25"
              )}
            >
              {likes[b.id] ? "❤️" : "🤍"} {count(b)}
            </button>
          </div>
        ))}
      </div>

      <p className="text-xs text-white/75" aria-live="polite">
        {pressed ? "זה כל הסיפור. באמת כל תושב נותן לייק אחד לעסק, ומקבל עליו 5 נקודות להגרלות." : "זו הדגמה: לחצו כמה פעמים על לב ותראו את העסק עולה."}
      </p>
      <Link to="/search" className="mt-4 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-bold text-palm-deep hover:bg-white/90">
        לעסקים שמחכים ללייק
      </Link>
    </div>
  );
}
