import { Link } from "react-router-dom";
import type { Business } from "../../types";
import { settlementLabel } from "../../data/settlements";
import { coverImage } from "../../lib/businessImage";
import { propertyFacts, shekels } from "../../lib/property";
import { Badge } from "../ui/Badge";
import { LikeButton } from "../LikeButton";

export function PropertyCard({ property }: { property: Business }) {
  const d = property.listingDetails ?? {};
  const highlights = [d.condition, ...(d.features ?? [])].filter(Boolean).slice(0, 4);

  return (
    <article className="group relative overflow-hidden rounded-[22px] bg-surface shadow-soft">
      <div className="relative aspect-[3/2] overflow-hidden">
        <img src={coverImage(property)} alt="" loading="lazy" className="h-full w-full object-cover" />
        <div className="absolute right-3 top-3 flex gap-2">
          <Badge tone="dark">{property.listingKind === "rent" ? "להשכרה" : "למכירה"}</Badge>
          {d.broker && <Badge tone="dark">תיווך</Badge>}
        </div>
        {property.photoUrls.length > 1 && (
          <span className="absolute bottom-3 right-3"><Badge tone="dark">{`${property.photoUrls.length} תמונות`}</Badge></span>
        )}
      </div>
      <div className="p-4">
        <div className="text-xl font-bold text-ink">
          {d.price === undefined ? "מחיר בטלפון" : shekels(d.price)}
          {d.price !== undefined && property.listingKind === "rent" && <span className="text-sm font-normal text-muted"> לחודש</span>}
        </div>
        <h3 className="mt-1 font-semibold text-ink">
          <Link to={`/business/${property.id}`} className="after:absolute after:inset-0">
            {[d.propertyType ?? property.name, settlementLabel(property)].filter(Boolean).join(", ")}
          </Link>
        </h3>
        <p className="mt-0.5 text-sm text-muted">{propertyFacts(d).join(" · ")}</p>
        {highlights.length > 0 && <p className="mt-2 truncate text-xs text-muted">{highlights.join(", ")}</p>}
      </div>
      <div className="absolute left-3 top-3 z-10">
        <LikeButton businessId={property.id} likeCount={property.likeCount} size="sm" />
      </div>
    </article>
  );
}
