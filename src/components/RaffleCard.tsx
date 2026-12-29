import { Link } from "react-router-dom";
import { useUser } from "../context/UserContext";
import type { Raffle } from "../data/raffles";

const buttonClass = "shrink-0 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-palm-deep hover:bg-white/90";

export function RaffleCard({ raffle }: { raffle: Raffle }) {
  const { points, isJoinedRaffle, joinRaffle } = useUser();
  const joined = isJoinedRaffle(raffle.id);
  const missing = raffle.minPoints - points;
  const deadlineLabel = new Date(raffle.deadline).toLocaleDateString("he-IL", { day: "numeric", month: "long" });

  return (
    <div className="flex flex-col items-start gap-4 rounded-3xl bg-palm-deep p-6 text-white sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="mb-1 text-sm font-bold text-gold">{raffle.emoji} {raffle.title}</div>
        <h3 className="font-display text-xl font-bold sm:text-2xl">{raffle.prize}</h3>
        <p className="mt-1 text-sm text-white/85">
          מתנה מ
          {raffle.sponsorBusinessId ? (
            <Link to={`/business/${raffle.sponsorBusinessId}`} className="font-bold underline underline-offset-2">{raffle.sponsorName}</Link>
          ) : (
            raffle.sponsorName
          )}
          . אפשר להצטרף עד {deadlineLabel}.
        </p>
        {!joined && missing > 0 && (
          <p className="mt-2 text-sm text-white/85">
            ההצטרפות מ-{raffle.minPoints} נקודות, חסרות לכם עוד {missing}.
          </p>
        )}
      </div>

      {joined ? (
        <div className="shrink-0 rounded-full bg-white/15 px-5 py-2.5 text-sm font-bold">✅ אתם בהגרלה</div>
      ) : missing > 0 ? (
        <Link to="/search" className={buttonClass}>לעסקים, לתת לייק</Link>
      ) : (
        <button type="button" onClick={() => joinRaffle(raffle.id)} className={buttonClass}>הצטרפות להגרלה</button>
      )}
    </div>
  );
}
