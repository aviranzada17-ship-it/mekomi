import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { Business } from "../types";
import { categoryById } from "../data/categories";
import { settlementLabel } from "../data/settlements";
import { isOpenNow } from "../data/businesses";
import { coverImage } from "../lib/businessImage";
import { useBusinesses } from "../context/BusinessesContext";
import { formatViews, dayName, telLink, wazeLink, whatsappLink } from "../lib/format";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { LikeButton } from "./LikeButton";

export function QuickViewSheet({
  business,
  onClose,
}: {
  business: Business;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const { addLead, recordView } = useBusinesses();
  const category = categoryById(business.categoryId);
  const settlementName = settlementLabel(business);
  const open = isOpenNow(business);
  const isListing = business.template === "listing";
  const today = new Date().getDay();
  const todayHours = business.openingHours.find((h) => h.day === today);

  useEffect(() => {
    recordView(business.id);
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" />
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[26px] bg-surface shadow-float sm:rounded-[26px]"
      >
        <div className="relative h-44 w-full shrink-0">
          <img
            src={coverImage(business)}
            alt={business.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 via-40% to-black/0 to-75%" />
          <button
            onClick={onClose}
            aria-label="סגירה"
            className="absolute top-3 left-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-basalt shadow-soft"
          >
            ✕
          </button>
          <div className="absolute top-3 right-3 flex gap-2">
            {!isListing && business.openingHours.length > 0 && (
              <Badge tone={open ? "open" : "dark"}>{open ? "פתוח עכשיו" : "סגור כעת"}</Badge>
            )}
            {business.isPremium && <Badge tone="gold">מומלץ</Badge>}
          </div>
          <div className="absolute bottom-3 left-3">
            <LikeButton businessId={business.id} likeCount={business.likeCount} />
          </div>
          <div className="absolute bottom-3 right-3 text-white">
            <div className="text-xl font-bold leading-tight drop-shadow">{business.name}</div>
            <div className="text-xs opacity-90">
              {category?.name} · {settlementName}
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          <p className="text-sm text-muted">{business.shortDescription}</p>

          {!isListing && business.rating > 0 && (
            <div className="flex items-center gap-1 text-sm font-semibold text-ink">
              <span className="text-gold">★</span>
              {business.rating.toFixed(1)}
              <span className="font-normal text-muted">
                ({business.reviewCount} ביקורות) · {formatViews(business.viewCount)} צפיות
              </span>
            </div>
          )}

          {business.isPremium && (
            <div className="rounded-xl bg-gold/15 px-3 py-2 text-xs font-semibold text-ink">
              ✨ עסק מומלץ באזור — חשיפה מוגברת ושירות מהיר במיוחד
            </div>
          )}

          {!isListing && todayHours && (
            <div className="rounded-xl bg-bg px-3 py-2 text-sm text-ink">
              🕒 היום ({dayName(today)}): {todayHours.open}–{todayHours.close}
            </div>
          )}

          {business.listingDetails?.price !== undefined && (
            <div className="text-lg font-bold text-spring">
              {business.listingKind === "job"
                ? `${business.listingDetails.price.toLocaleString("he-IL")} ₪ לחודש`
                : `${business.listingDetails.price.toLocaleString("he-IL")} ₪${business.listingKind === "rent" ? " / חודש" : ""}`}
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <a
              href={wazeLink(business)}
              target="_blank"
              rel="noreferrer"
              className="flex h-11 flex-1 items-center justify-center gap-1 rounded-full bg-bg text-sm font-semibold text-ink transition-colors hover:bg-palm hover:text-white"
            >
              🧭 ניווט
            </a>
            <a
              href={whatsappLink(business.whatsapp || business.phone)}
              onClick={() => addLead(business.id, "whatsapp")}
              target="_blank"
              rel="noreferrer"
              className="flex h-11 flex-1 items-center justify-center gap-1 rounded-full bg-success/15 text-sm font-semibold text-success transition-colors hover:bg-success-fill hover:text-white"
            >
              💬 וואטסאפ
            </a>
            <a
              href={telLink(business.phone)}
              onClick={() => addLead(business.id, "phone")}
              className="flex h-11 flex-1 items-center justify-center gap-1 rounded-full bg-spring/15 text-sm font-semibold text-spring transition-colors hover:bg-action hover:text-white"
            >
              📞 התקשרו
            </a>
          </div>

          <Button fullWidth onClick={() => navigate(`/business/${business.id}`)}>
            {isListing ? "למודעה המלאה" : "לעמוד המלא של העסק"}
          </Button>
        </div>
      </div>
    </div>
  );
}
