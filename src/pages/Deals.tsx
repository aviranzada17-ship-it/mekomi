import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Footer } from "../components/Footer";
import { LoyaltyCard } from "../components/LoyaltyCard";
import { OfferCard } from "../components/OfferCard";
import { RaffleCard } from "../components/RaffleCard";
import { SettlementPicker } from "../components/SettlementPicker";
import { useBusinesses } from "../context/BusinessesContext";
import { useRaffles } from "../context/RafflesContext";
import { useUser } from "../context/UserContext";
import { matchesSettlementFilter } from "../data/settlements";
import { hasActiveOffer, hasLoyaltyCard } from "../lib/deals";

export function Deals() {
  const { businesses, loading, myBusinessIds } = useBusinesses();
  const { activeRaffles } = useRaffles();
  const { points } = useUser();
  const [settlementId, setSettlementId] = useState("");

  const nearby = businesses.filter((b) => matchesSettlementFilter(b.settlementId, settlementId));
  const offers = nearby.filter(hasActiveOffer);
  const loyalty = nearby.filter(hasLoyaltyCard);
  const ownsBusiness = businesses.some((b) => b.template !== "listing" && myBusinessIds.includes(b.id));

  return (
    <>
      <div className="mx-auto max-w-5xl px-4 pb-10 pt-6">
        <h1 className="font-display text-2xl font-bold text-ink">הטבות והגרלות</h1>
        <p className="mt-1 text-sm text-muted">כל מה שעסקי האזור מציעים לתושבים, במקום אחד.</p>

        <section className="mt-8">
          <h2 className="font-display text-xl font-bold text-ink">הגרלות</h2>
          <p className="mb-3 mt-1 text-sm text-muted">
            יש לכם <strong className="text-ink">{points} נקודות</strong>. לייק לעסק שווה 5 נקודות, והזמנה או תור שווים 15.
            מי שצבר מספיק יכול להצטרף.
          </p>
          {activeRaffles.length > 0 ? (
            <div className="space-y-3">
              {activeRaffles.map((r) => (
                <RaffleCard key={r.id} raffle={r} />
              ))}
            </div>
          ) : (
            <Empty>אין כרגע הגרלה פתוחה. בינתיים אפשר לצבור נקודות ולהיות מוכנים לבאה.</Empty>
          )}
        </section>

        <section className="mt-10">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-ink">הטבות מעסקים</h2>
            <SettlementPicker
              value={settlementId}
              onChange={setSettlementId}
              allLabel="כל היישובים"
              withRegions
              className="w-full sm:w-56"
            />
          </div>
          {offers.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {offers.map((b) => (
                <OfferCard key={b.id} business={b} />
              ))}
            </div>
          ) : (
            <Empty>
              {loading ? "טוען..." : settlementId ? "אין כרגע הטבות כאן. נסו את כל היישובים." : "עוד אין הטבות פעילות. הן יופיעו כאן ברגע שעסק יפרסם אחת."}
            </Empty>
          )}
        </section>

        {loyalty.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-xl font-bold text-ink">כרטיסי נאמנות</h2>
            <p className="mb-3 mt-1 text-sm text-muted">כל הזמנה או תור מוסיפים חותמת, ובסוף הכרטיס מחכה פינוק.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {loyalty.map((b) => (
                <div key={b.id}>
                  <Link to={`/business/${b.id}`} className="mb-1.5 inline-block text-sm font-bold text-spring hover:underline">{b.name}</Link>
                  <LoyaltyCard business={b} />
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-10 flex flex-col items-start gap-4 rounded-3xl bg-palm-deep p-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold">יש לכם עסק? תנו לתושבים סיבה להגיע</h2>
            <p className="mt-1 text-sm text-white/85">הנחה או כרטיס נאמנות. מפרסמים מהאזור האישי של העסק, וזה מופיע כאן מיד.</p>
          </div>
          <Link to={ownsBusiness ? "/dashboard?tab=promote" : "/new-business"} className="shrink-0">
            <Button>{ownsBusiness ? "פרסום הטבה" : "הוספת העסק שלי"}</Button>
          </Link>
        </section>
      </div>
      <Footer />
    </>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">{children}</p>;
}
