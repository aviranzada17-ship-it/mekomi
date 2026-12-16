import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { categories, categoryById } from "../data/categories";
import { settlementById } from "../data/settlements";
import { imageForCategory } from "../lib/categoryImages";
import { useBusinesses } from "../context/BusinessesContext";
import type { Business } from "../types";

// Scrolls on its own, but freezes in place the moment someone touches/clicks it
// (instead of resuming and yanking a slide out from under a tap).
function Marquee({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  return (
    <div
      className="marquee-track flex w-max gap-3 px-4"
      dir="rtl"
      onPointerDown={() => setPaused(true)}
      style={paused ? { animationPlayState: "paused" } : undefined}
    >
      {children}
    </div>
  );
}

// Real paying advertisers, once there are any — each slide links straight to
// the business page and shows the specific offer they're promoting.
function PaidAdCarousel({ businesses }: { businesses: Business[] }) {
  const loop = [...businesses, ...businesses];

  return (
    <Marquee>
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
              src={b.photoUrls?.[0] ?? imageForCategory(b.categoryId)}
              alt={b.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40" />
            <span className="absolute top-2 left-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-semibold text-ink">
              🎁 {b.offerText}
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
    </Marquee>
  );
}

// No paying advertisers yet — show the open slots themselves as the pitch, so a
// business owner sees exactly what featured placement would look like for them.
function OpenSlotsCarousel() {
  const adCategories = categories.filter((c) => c.template !== "listing");
  const loop = [...adCategories, ...adCategories];

  return (
    <Marquee>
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
            <div className="truncate text-xs opacity-85">פרסמו כאן בחינם במבצע ההשקה ←</div>
          </div>
        </Link>
      ))}
    </Marquee>
  );
}

export function AdCarousel() {
  const { businesses } = useBusinesses();
  const now = Date.now();
  const paidAds = businesses.filter(
    (b) => b.adFeaturedUntil && new Date(b.adFeaturedUntil).getTime() > now && b.offerText
  );

  return (
    <section className="overflow-hidden py-3">
      {paidAds.length > 0 ? <PaidAdCarousel businesses={paidAds} /> : <OpenSlotsCarousel />}
    </section>
  );
}
