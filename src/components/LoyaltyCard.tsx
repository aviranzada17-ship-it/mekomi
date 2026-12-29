import { useUser } from "../context/UserContext";
import type { Business } from "../types";
import { Button } from "./ui/Button";

export function LoyaltyCard({ business }: { business: Business }) {
  const { loyaltyStampsFor, redeemLoyalty } = useUser();
  if (!business.loyaltyGoal || !business.loyaltyReward) return null;

  const stamps = loyaltyStampsFor(business.id);
  const goal = business.loyaltyGoal;
  const complete = stamps >= goal;

  return (
    <div className="rounded-xl bg-surface p-4 shadow-soft">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm font-bold text-ink">🎟️ כרטיס נאמנות</div>
        <div className="text-xs text-muted">{Math.min(stamps, goal)}/{goal}</div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: goal }).map((_, i) => (
          <span
            key={i}
            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${
              i < stamps ? "bg-action text-white" : "border border-dashed border-border text-muted"
            }`}
          >
            {i < stamps ? "★" : ""}
          </span>
        ))}
      </div>
      {complete ? (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-success/10 p-2">
          <span className="text-xs font-bold text-success">🎉 הגעתם להטבה: {business.loyaltyReward}!</span>
          <Button size="sm" variant="success" onClick={() => redeemLoyalty(business.id)}>מימוש</Button>
        </div>
      ) : (
        <p className="mt-2 text-xs text-muted">
          עוד {goal - stamps} הזמנות או תורים ומקבלים: {business.loyaltyReward}. כל הזמנה מוסיפה חותמת אוטומטית.
        </p>
      )}
    </div>
  );
}
