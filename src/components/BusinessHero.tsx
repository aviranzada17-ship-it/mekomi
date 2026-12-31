import type { ReactNode } from "react";
import type { Business } from "../types";
import { categoryById } from "../data/categories";
import { settlementLabel } from "../data/settlements";
import { coverImage } from "../lib/businessImage";
import { socialUrl, type PageStyle } from "../lib/pageStyle";

const LINKS = [
  ["instagram", "אינסטגרם"],
  ["facebook", "פייסבוק"],
  ["website", "לאתר שלנו"],
] as const;

// The top of a business page. The designer in the owner's area renders this
// same component as its live preview.
export function BusinessHero({
  business,
  style,
  badges,
  compact = false,
  children,
}: {
  business: Business;
  style: PageStyle;
  badges?: ReactNode;
  compact?: boolean;
  children?: ReactNode;
}) {
  const links = LINKS.flatMap(([kind, label]) => {
    const url = socialUrl(kind, style[kind]);
    return url ? [{ url, label }] : [];
  });

  return (
    <div
      className={`relative flex flex-col justify-end text-white ${
        compact ? "max-h-64 min-h-48 overflow-hidden pt-6 pb-4 lg:max-h-none lg:min-h-72" : "min-h-72 pt-16 pb-5"
      }`}
    >
      <img src={coverImage(business)} alt={business.name} className="absolute inset-0 h-full w-full object-cover" />
      <div className="page-hero-shade absolute inset-0" />
      {children}
      <div className="relative z-10 mx-auto w-full max-w-5xl px-4">
        {badges && <div className="mb-2 flex flex-wrap items-center gap-2">{badges}</div>}
        <h1 className="font-display text-3xl leading-tight font-bold drop-shadow sm:text-4xl">{business.name}</h1>
        {style.tagline && <p className="mt-1 max-w-xl text-base font-semibold sm:text-lg">{style.tagline}</p>}
        <p className="mt-1 text-sm text-white/90">
          {categoryById(business.categoryId)?.name}, {settlementLabel(business)}
          {business.rating > 0 && (
            <>
              {" "}
              <span className="text-gold">★</span> {business.rating.toFixed(1)} ({business.reviewCount})
            </>
          )}
        </p>
        {(style.highlights.length > 0 || links.length > 0) && (
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
            {style.highlights.map((h) => (
              <span key={h} className="rounded-lg bg-white/15 px-2.5 py-1.5 backdrop-blur-sm">{h}</span>
            ))}
            {links.map((l) => (
              <a
                key={l.label}
                href={l.url}
                target="_blank"
                rel="noreferrer nofollow"
                className="rounded-lg bg-white px-2.5 py-1.5 text-basalt"
              >
                {l.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
