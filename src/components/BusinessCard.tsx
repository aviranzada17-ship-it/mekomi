import { useState } from "react";
import type { Business } from "../types";
import { categoryById } from "../data/categories";
import { settlementById } from "../data/settlements";
import { isOpenNow } from "../data/businesses";
import { imageForCategory } from "../lib/categoryImages";
import { formatViews, telLink, wazeLink, whatsappLink } from "../lib/format";
import { Badge } from "./ui/Badge";
import { LikeButton } from "./LikeButton";
import { QuickViewSheet } from "./QuickViewSheet";

export function BusinessCard({ business }: { business: Business }) {
  const category = categoryById(business.categoryId);
  const settlement = settlementById(business.settlementId);
  const open = isOpenNow(business);
  const isListing = business.template === "listing";
  const [quickView, setQuickView] = useState(false);
  const hasActiveOffer =
    !!business.offerText && (!business.offerExpiresAt || new Date(business.offerExpiresAt) > new Date());
  const coverPhoto = business.photoUrls?.[0] ?? imageForCategory(business.categoryId);

  const stop = (e: React.MouseEvent) => e.stopPropagation();

  return (
    <>
      <div
        role="link"
        tabIndex={0}
        onClick={() => setQuickView(true)}
        onKeyDown={(e) => e.key === "Enter" && setQuickView(true)}
        className="group block w-full cursor-pointer overflow-hidden rounded-[22px] bg-surface shadow-soft transition-transform duration-200 hover:-translate-y-0.5"
      >
        <div className="relative h-36 w-full">
          <img
            src={coverPhoto}
            alt={business.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-black/0" />
          <div className="absolute top-3 right-3 flex gap-2">
            {!isListing && (
              <Badge tone={open ? "success" : "muted"}>{open ? "פתוח עכשיו" : "סגור כעת"}</Badge>
            )}
            {business.listingKind === "job" && business.listingDetails?.seeking && (
              <Badge tone="success">מחפש/ת עבודה</Badge>
            )}
            {business.isPremium && <Badge tone="coral">מומלץ</Badge>}
            {hasActiveOffer && <Badge tone="gold">🎁 הטבה</Badge>}
          </div>
          <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
            <Badge tone="dark">👁 {formatViews(business.viewCount)} צפו</Badge>
            <LikeButton businessId={business.id} likeCount={business.likeCount} size="sm" />
          </div>
          <div className="absolute bottom-3 right-3 text-white">
            <div className="text-lg font-bold leading-tight drop-shadow">{business.name}</div>
            <div className="text-xs opacity-90">
              {category?.name} · {settlement?.name}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 p-3">
          <div className="min-w-0 flex-1">
            {hasActiveOffer && (
              <p className="mb-1 truncate text-xs font-bold text-coral">🎁 {business.offerText}</p>
            )}
            <p className="truncate text-sm text-muted">{business.shortDescription}</p>
            {!isListing && business.rating > 0 && (
              <div className="mt-1 flex items-center gap-1 text-sm font-semibold text-ink">
                <span className="text-gold">★</span>
                {business.rating.toFixed(1)}
                <span className="text-muted font-normal">({business.reviewCount})</span>
              </div>
            )}
            {business.listingDetails?.price !== undefined && (
              <div className="mt-1 text-sm font-bold text-coral">
                {business.listingKind === "job"
                  ? `${business.listingDetails.seeking ? "שכר מבוקש: " : ""}${business.listingDetails.price.toLocaleString("he-IL")} ₪ לחודש`
                  : `${business.listingDetails.price.toLocaleString("he-IL")} ₪${business.listingKind === "rent" ? " / חודש" : ""}`}
              </div>
            )}
          </div>

          <div className="flex shrink-0 gap-2" onClick={stop}>
            <a
              href={wazeLink(business.address)}
              target="_blank"
              rel="noreferrer"
              title="ניווט"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-bg text-ink transition-colors hover:bg-plum hover:text-white"
            >
              🧭
            </a>
            <a
              href={whatsappLink(business.whatsapp)}
              target="_blank"
              rel="noreferrer"
              title="וואטסאפ"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-success/15 text-success transition-colors hover:bg-success hover:text-white"
            >
              💬
            </a>
            <a
              href={telLink(business.phone)}
              title="התקשרו"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-coral/15 text-coral transition-colors hover:bg-coral hover:text-white"
            >
              📞
            </a>
          </div>
        </div>
      </div>

      {quickView && <QuickViewSheet business={business} onClose={() => setQuickView(false)} />}
    </>
  );
}
