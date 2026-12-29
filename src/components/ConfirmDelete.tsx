import { useState } from "react";

// Two-step delete: the first tap only asks, the second one deletes.
export function ConfirmDelete({
  label,
  question,
  onDelete,
}: {
  label: string;
  question: string;
  onDelete: () => Promise<void>;
}) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const confirm = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await onDelete();
    } catch (e) {
      console.error(e); // eslint-disable-line no-console
      setFailed(true);
      setBusy(false);
    }
  };

  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className="py-2 text-xs font-semibold text-muted underline hover:text-red-600">
        {label}
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
      <span className="text-ink">{question}</span>
      <button type="button" disabled={busy} onClick={confirm} className="py-2 font-bold text-red-600">
        {busy ? "מוחק..." : "כן, למחוק"}
      </button>
      <button type="button" disabled={busy} onClick={() => setAsking(false)} className="py-2 text-muted">ביטול</button>
      {failed && <span className="font-semibold text-red-600">המחיקה נכשלה, נסו שוב.</span>}
    </div>
  );
}
