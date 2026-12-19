import { useEffect, useState } from "react";
import { useSession } from "../context/SessionContext";
import {
  getExistingPushSubscription,
  isPushSupported,
  subscribeToPush,
  unsubscribeFromPush,
} from "../lib/push";
import { settlements } from "../data/settlements";

export function PushNotificationsToggle({
  withSettlementPicker = false,
  label = "קבלו התראות",
  description,
}: {
  withSettlementPicker?: boolean;
  label?: string;
  description?: string;
}) {
  const { userId } = useSession();
  const [enabled, setEnabled] = useState(false);
  const [settlementId, setSettlementId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getExistingPushSubscription().then((sub) => setEnabled(!!sub));
  }, []);

  if (!isPushSupported()) return null;

  const toggle = async () => {
    if (!userId || busy) return;
    setBusy(true);
    setError("");
    try {
      if (enabled) {
        await unsubscribeFromPush();
        setEnabled(false);
      } else {
        await subscribeToPush(userId, withSettlementPicker ? settlementId || undefined : undefined);
        setEnabled(true);
      }
    } catch (e) {
      setError(e instanceof Error && e.message === "permission-denied" ? "חסמתם התראות בדפדפן - אפשר לשנות בהגדרות האתר" : "משהו השתבש, נסו שוב");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl bg-bg p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-ink">🔔 {label}</div>
          {description && <div className="mt-0.5 text-xs text-muted">{description}</div>}
        </div>
        <button
          onClick={toggle}
          disabled={busy}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
            enabled ? "bg-success/15 text-success" : "bg-coral text-white"
          } disabled:opacity-60`}
        >
          {enabled ? "✓ מופעל" : "הפעילו התראות"}
        </button>
      </div>
      {withSettlementPicker && !enabled && (
        <select
          value={settlementId}
          onChange={(e) => setSettlementId(e.target.value)}
          className="mt-3 w-full rounded-lg border border-black/10 bg-surface p-2 text-sm text-ink"
        >
          <option value="">כל האזור</option>
          {settlements.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      )}
      {error && <div className="mt-2 text-xs font-bold text-red-600">{error}</div>}
    </div>
  );
}
