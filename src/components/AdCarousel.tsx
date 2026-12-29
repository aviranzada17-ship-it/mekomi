import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { categories, categoryById } from "../data/categories";
import { settlementLabel } from "../data/settlements";
import { imageForCategory } from "../lib/categoryImages";
import { useBusinesses } from "../context/BusinessesContext";
import { coverImage, isVideoUrl } from "../lib/businessImage";
import type { Business } from "../types";

// Scrolls on its own, but freezes in place for as long as a finger/cursor is on
// it (instead of sliding a slide out from under a tap), then continues normally
// the moment the touch/click is released.
function Marquee({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  return (
    <div
      className="marquee-track flex w-max gap-3 px-4"
      dir="rtl"
      onPointerDown={() => setPaused(true)}
      onPointerUp={() => setPaused(false)}
      onPointerCancel={() => setPaused(false)}
      onPointerLeave={() => setPaused(false)}
      style={paused ? { animationPlayState: "paused" } : undefined}
    >
      {children}
    </div>
  );
}

function SlideFrame({
  to,
  media,
  badge,
  badgeClassName,
  title,
  subtitle,
}: {
  to: string;
  media: { url: string; alt: string };
  badge: string;
  badgeClassName: string;
  title: string;
  subtitle: string;
}) {
  return (
    <Link to={to} className="relative h-24 w-56 shrink-0 overflow-hidden rounded-2xl text-white shadow-soft">
      {isVideoUrl(media.url) ? (
        <video
          src={media.url}
          className="absolute inset-0 h-full w-full object-cover"
          muted
          loop
          autoPlay
          playsInline
        />
      ) : (
        <img src={media.url} alt={media.alt} className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-black/40" />
      <span className={`absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${badgeClassName}`}>
        {badge}
      </span>
      <div className="relative z-10 flex h-full flex-col justify-end p-3">
        <div className="truncate text-sm font-bold">{title}</div>
        <div className="truncate text-xs opacity-85">{subtitle}</div>
      </div>
    </Link>
  );
}

// Business-owner ads currently claiming a slot (free during the launch promo,
// each live for 24h) — either their own quick business card, or a fully custom
// title + image/reel they wrote themselves. Every slide links to their page.
function AdSlide({ business }: { business: Business }) {
  const category = categoryById(business.categoryId);
  const mediaUrl = business.adMediaUrl ?? coverImage(business);
  const title = business.adTitle ?? business.name;
  const subtitle = business.adTitle
    ? business.name
    : business.offerText
      ? `🎁 ${business.offerText}`
      : `${category?.name ?? ""} · ${settlementLabel(business)}`;
  return (
    <SlideFrame
      to={`/business/${business.id}`}
      media={{ url: mediaUrl, alt: business.name }}
      badge="📣 פרסומת"
      badgeClassName="bg-gold text-basalt"
      title={title}
      subtitle={subtitle}
    />
  );
}

const CTA_SLIDES = [
  { title: "המקום שלכם כאן?", subtitle: "פרסום חינם ל-24 שעות - מי שתופס תופס ←" },
  { title: "כל מה שתרצו לפרסם", subtitle: "מבצע, פתיחה, אירוע - אתם כותבים ←" },
  { title: "אפשר גם רילס!", subtitle: "העלו סרטון קצר במקום תמונה ←" },
];

function CtaSlide({ index }: { index: number }) {
  const cta = CTA_SLIDES[index % CTA_SLIDES.length];
  const category = categories[index % categories.length];
  return (
    <SlideFrame
      to="/dashboard"
      media={{ url: imageForCategory(category.id), alt: "" }}
      badge="✨ הצטרפו"
      badgeClassName="bg-action text-white"
      title={cta.title}
      subtitle={cta.subtitle}
    />
  );
}

// No one has claimed a slot yet — show the pitch itself as the carousel so a
// business owner sees exactly what featured placement looks like.
function OpenSlotsCarousel() {
  // an even number of repeats, so the -50% loop lands on an identical frame
  const loop = [...CTA_SLIDES, ...CTA_SLIDES, ...CTA_SLIDES, ...CTA_SLIDES];
  return (
    <Marquee>
      {loop.map((_, i) => (
        <CtaSlide key={i} index={i} />
      ))}
    </Marquee>
  );
}

// Real ads, interleaved every few slides with a CTA inviting other owners to
// grab the next open slot.
function PaidAdCarousel({ businesses }: { businesses: Business[] }) {
  const slides: ReactNode[] = [];
  businesses.forEach((b, i) => {
    slides.push(<AdSlide key={`ad-${b.id}`} business={b} />);
    if ((i + 1) % 3 === 0) slides.push(<CtaSlide key={`cta-${b.id}`} index={i} />);
  });
  if (slides.length % 3 !== 0) slides.push(<CtaSlide key="cta-tail" index={businesses.length} />);
  const loop = [...slides, ...slides];
  return (
    <Marquee>
      {loop.map((slide, i) => (
        <div key={i} className="contents">
          {slide}
        </div>
      ))}
    </Marquee>
  );
}

export function AdCarousel() {
  const { businesses } = useBusinesses();
  const now = Date.now();
  const paidAds = businesses.filter((b) => b.adFeaturedUntil && new Date(b.adFeaturedUntil).getTime() > now);

  return (
    <section className="overflow-hidden py-3">
      {paidAds.length > 0 ? <PaidAdCarousel businesses={paidAds} /> : <OpenSlotsCarousel />}
    </section>
  );
}
