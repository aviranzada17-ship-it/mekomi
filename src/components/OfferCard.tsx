import { Link } from "react-router-dom";
import type { Business } from "../types";
import { settlementLabel } from "../data/settlements";
import { coverImage } from "../lib/businessImage";

export function OfferCard({ business }: { business: Business }) {
  return (
    <Link
      to={`/business/${business.id}`}
      className="flex overflow-hidden rounded-2xl bg-surface shadow-soft hover:brightness-95"
    >
      <img src={coverImage(business)} alt="" loading="lazy" className="w-24 shrink-0 object-cover" />
      {/* the dashed edge makes it read as a tear-off coupon */}
      <span className="flex min-w-0 flex-1 flex-col justify-center border-r-2 border-dashed border-border p-4">
        <span className="font-bold text-spring">{business.offerText}</span>
        <span className="mt-1 text-sm text-ink">{business.name}</span>
        <span className="text-xs text-muted">
          {settlementLabel(business)}
          {business.offerExpiresAt && `, עד ${new Date(business.offerExpiresAt).toLocaleDateString("he-IL")}`}
        </span>
      </span>
    </Link>
  );
}
