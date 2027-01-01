import { Link } from "react-router-dom";
import type { Business } from "../../types";
import { useBusinesses } from "../../context/BusinessesContext";
import { settlementLabel } from "../../data/settlements";
import { telLink, wazeLink, whatsappLink } from "../../lib/format";
import { entryLabel, propertyFacts, shekels } from "../../lib/property";
import { Footer } from "../Footer";
import { LikeButton } from "../LikeButton";
import { ShareButton } from "../ShareButton";
import { Button } from "../ui/Button";
import { ListingOwnerBox } from "./ListingOwnerBox";
import { PropertyGallery } from "./PropertyGallery";

export function PropertyPage({ property }: { property: Business }) {
  const { addLead, myBusinessIds } = useBusinesses();
  const d = property.listingDetails ?? {};
  const rent = property.listingKind === "rent";
  const place = settlementLabel(property);
  const title = `${property.name} ב${place}`;

  const details = [
    ["סוג הנכס", d.propertyType],
    ["מצב", d.condition],
    ["כניסה", entryLabel(d.entry)],
    ["ועד בית", d.buildingFee !== undefined && `${shekels(d.buildingFee)} לחודש`],
    ["ארנונה", d.cityTax !== undefined && `${shekels(d.cityTax)} לחודש`],
    ["מחיר למ״ר", !rent && d.price && d.sizeSqm ? shekels(Math.round(d.price / d.sizeSqm)) : undefined],
    ["כתובת", property.address && property.address !== place && property.address],
    ["פורסם", new Date(property.createdAt).toLocaleDateString("he-IL")],
  ].filter((row): row is [string, string] => !!row[1]);

  return (
    <>
      <div className="mx-auto max-w-5xl px-4 pb-8 pt-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <Link to={`/real-estate?kind=${property.listingKind}`} className="py-2 text-sm font-bold text-spring">→ לכל הדירות</Link>
          <div className="flex items-center gap-2">
            <LikeButton businessId={property.id} likeCount={property.likeCount} size="sm" tone="page" />
            <ShareButton text={`${title}, ב"מרחב 90"`} />
          </div>
        </div>

        {property.photoUrls.length > 0 && <PropertyGallery photos={property.photoUrls} />}

        <header className="mt-5">
          <div className="font-display text-3xl font-bold text-ink">
            {d.price === undefined ? "מחיר בטלפון" : shekels(d.price)}
            {rent && d.price !== undefined && <span className="text-base font-normal text-muted"> לחודש</span>}
          </div>
          <h1 className="mt-1 text-lg font-bold text-ink">{title}</h1>
          <p className="mt-1 text-ink">{propertyFacts(d).join(" · ")}</p>
        </header>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_20rem]">
          <div className="min-w-0 space-y-6">
            {(d.features?.length ?? 0) > 0 && (
              <section>
                <h2 className="mb-2 font-bold text-ink">מה יש בנכס</h2>
                <ul className="flex flex-wrap gap-2">
                  {d.features!.map((f) => (
                    <li key={f} className="rounded-full bg-spring/12 px-3.5 py-1.5 text-sm font-semibold text-ink">{f}</li>
                  ))}
                </ul>
              </section>
            )}

            {property.description && (
              <section>
                <h2 className="mb-2 font-bold text-ink">על הנכס</h2>
                <p className="whitespace-pre-line leading-relaxed text-ink">{property.description}</p>
              </section>
            )}

            <section>
              <h2 className="mb-1 font-bold text-ink">פרטים נוספים</h2>
              <dl className="divide-y divide-border text-sm">
                {details.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-left font-semibold text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          <aside className="order-first space-y-4 lg:order-none">
            <div className="rounded-2xl bg-surface p-4 shadow-soft">
              <p className="font-bold text-ink">
                {d.contactName || "איש הקשר"}
                <span className="font-normal text-muted">, {d.broker ? "תיווך" : "בלי תיווך"}</span>
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <a
                  href={whatsappLink(property.whatsapp || property.phone, `אני מתעניין/ת ב${title}`)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => addLead(property.id, "whatsapp")}
                >
                  <Button fullWidth size="sm">וואטסאפ</Button>
                </a>
                <a href={telLink(property.phone)} onClick={() => addLead(property.id, "phone")}>
                  <Button fullWidth size="sm" variant="secondary">חיוג</Button>
                </a>
              </div>
              <a href={wazeLink(property)} target="_blank" rel="noreferrer" className="mt-3 block py-1 text-center text-sm font-bold text-spring">
                ניווט לאזור
              </a>
              <p className="mt-2 border-t border-border pt-3 text-xs leading-relaxed text-muted">
                אל תשלמו לפני שראיתם את הנכס ובדקתם מי הבעלים. מרחב 90 הוא לוח מודעות ואינו בודק את המודעות.
              </p>
            </div>
            {myBusinessIds.includes(property.id) && <ListingOwnerBox listing={property} />}
          </aside>
        </div>
      </div>
      <Footer />
    </>
  );
}
