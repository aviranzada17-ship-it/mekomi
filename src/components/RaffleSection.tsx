import { useUser } from "../context/UserContext";
import { useRaffles } from "../context/RafflesContext";
import { Button } from "./ui/Button";
import type { Raffle } from "../data/raffles";

export function RaffleSection() {
  const { activeRaffles } = useRaffles();
  if (activeRaffles.length === 0) return null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-3 flex items-center gap-1.5 text-xs font-bold text-spring">
        <span>🎁</span>
        אזור ההגרלות
      </div>
      <div className="space-y-3">
        {activeRaffles.map((raffle) => (
          <RaffleCard key={raffle.id} raffle={raffle} />
        ))}
      </div>
    </section>
  );
}

function RaffleCard({ raffle }: { raffle: Raffle }) {
  const { points, isJoinedRaffle, joinRaffle } = useUser();
  const joined = isJoinedRaffle(raffle.id);
  const eligible = points >= raffle.minPoints;
  const deadlineLabel = new Date(raffle.deadline).toLocaleDateString("he-IL", { day: "numeric", month: "long" });

  return (
    <div
      className="overflow-hidden rounded-[24px] p-6 text-white sm:p-8"
      style={{ background: "linear-gradient(135deg, var(--color-palm-deep), var(--color-palm))" }}
    >
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-gold">
            <span>{raffle.emoji}</span>
            הגרלה
          </div>
          <h2 className="font-display text-xl font-bold sm:text-2xl">{raffle.title}: {raffle.prize}</h2>
          <p className="mt-1 text-sm text-white/80">
            בחסות {raffle.sponsorName} · ההגרלה נסגרת ב-{deadlineLabel}
          </p>
          {!joined && (
            <p className="mt-2 text-xs text-white/70">
              {eligible
                ? `יש לכם ${points} נקודות - אתם זכאים להצטרף!`
                : `צריך לפחות ${raffle.minPoints} נקודות כדי להצטרף - עשו לייק לעסקים שאהבתם.`}
            </p>
          )}
        </div>

        {joined ? (
          <div className="flex shrink-0 items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-sm font-bold">
            ✅ נרשמתם להגרלה
          </div>
        ) : (
          <Button
            size="md"
            disabled={!eligible}
            onClick={() => joinRaffle(raffle.id)}
            className="shrink-0 bg-none! bg-white text-palm hover:brightness-100 hover:bg-white/90 disabled:opacity-50"
          >
            הצטרפו להגרלה
          </Button>
        )}
      </div>
    </div>
  );
}
