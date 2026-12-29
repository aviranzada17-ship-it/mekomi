import { Link } from "react-router-dom";
import { useBusinesses } from "../context/BusinessesContext";
import { useRaffles } from "../context/RafflesContext";
import { hasActiveOffer } from "../lib/deals";
import { OfferCard } from "./OfferCard";
import { RaffleCard } from "./RaffleCard";

// Home page strip; hidden until there is something to show.
export function DealsTeaser() {
  const { businesses } = useBusinesses();
  const { activeRaffles } = useRaffles();
  const offers = businesses.filter(hasActiveOffer).slice(0, 3);
  if (offers.length === 0 && activeRaffles.length === 0) return null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-ink">הטבות והגרלות</h2>
        <Link to="/deals" className="text-sm font-semibold text-spring">לכל ההטבות</Link>
      </div>
      <div className="space-y-3">
        {activeRaffles[0] && <RaffleCard raffle={activeRaffles[0]} />}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map((b) => (
            <OfferCard key={b.id} business={b} />
          ))}
        </div>
      </div>
    </section>
  );
}
