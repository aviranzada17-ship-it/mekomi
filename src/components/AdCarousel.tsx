import { Link } from "react-router-dom";
import { featuredBusinesses } from "../data/businesses";
import { categories, categoryById } from "../data/categories";
import { settlementById } from "../data/settlements";
import { imageForCategory } from "../lib/categoryImages";

// Real paying advertisers, once there are any.
function PaidAdCarousel() {
  const loop = [...featuredBusinesses, ...featuredBusinesses];

  return (
    <div className="marquee-track flex w-max gap-3 px-4" dir="rtl">
      {loop.map((b, i) => {
        const category = categoryById(b.categoryId);
        const settlement = settlementById(b.settlementId);
        return (
          <Link
            key={`${b.id}-${i}`}
            to={`/business/${b.id}`}
            className="relative h-24 w-56 shrink-0 overflow-hidden rounded-2xl text-white shadow-soft"
          >
            <img
              src={imageForCategory(b.categoryId)}
              alt={b.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-black/35" />
            <span className="absolute top-2 left-2 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm">
              מומלץ
            </span>
            <div className="relative z-10 flex h-full flex-col justify-end p-3">
              <div className="truncate text-sm font-bold">{b.name}</div>
              <div className="truncate text-xs opacity-85">
                {category?.name} · {settlement?.name}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

// No paying advertisers yet — show the open slots themselves as the pitch, so a
// business owner sees exactly what featured placement would look like for them.
function OpenSlotsCarousel() {
  const adCategories = categories.filter((c) => c.template !== "listing");
  const loop = [...adCategories, ...adCategories];

  return (
    <div className="marquee-track flex w-max gap-3 px-4" dir="rtl">
      {loop.map((c, i) => (
        <Link
          key={`${c.id}-${i}`}
          to="/new-business"
          className="relative h-24 w-56 shrink-0 overflow-hidden rounded-2xl text-white shadow-soft"
        >
          <img src={imageForCategory(c.id)} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-black/50" />
          <span className="absolute top-2 left-2 rounded-full bg-coral px-2 py-0.5 text-[10px] font-semibold">
            ✨ המקום שלכם
          </span>
          <div className="relative z-10 flex h-full flex-col justify-end p-3">
            <div className="truncate text-sm font-bold">העסק שלכם ב{c.name}?</div>
            <div className="truncate text-xs opacity-85">פרסמו כאן ותופיעו ראשונים ←</div>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function AdCarousel() {
  return (
    <section className="overflow-hidden py-3">
      {featuredBusinesses.length > 0 ? <PaidAdCarousel /> : <OpenSlotsCarousel />}
    </section>
  );
}
