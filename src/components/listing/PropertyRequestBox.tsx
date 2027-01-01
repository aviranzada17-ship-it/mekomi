import { useState } from "react";
import { usePropertyRequests } from "../../context/PropertyRequestsContext";
import { SettlementPicker } from "../SettlementPicker";
import { Button } from "../ui/Button";
import { Segmented } from "../ui/Choice";

// For people looking for a home: saves what they want, and matches show up in
// their personal area.
export function PropertyRequestBox() {
  const { addRequest } = usePropertyRequests();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"rent" | "sale">("rent");
  const [settlementId, setSettlementId] = useState("");
  const [minRooms, setMinRooms] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    setError("");
    try {
      await addRequest({
        kind,
        settlementId: settlementId || undefined,
        minRooms: minRooms ? Number(minRooms) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        note: note.trim(),
      });
      setOpen(false);
      setSettlementId("");
      setMinRooms("");
      setMaxPrice("");
      setNote("");
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "שמירת הבקשה נכשלה, נסו שוב.");
    }
  };

  return (
    <section className="mt-10 border-t border-border pt-6">
      <h2 className="font-display text-lg font-bold text-ink">לא מצאתם? נשמור לכם את החיפוש</h2>
      <p className="mt-1 text-sm text-muted">כתבו מה אתם מחפשים, ודירות מתאימות יחכו לכם באזור האישי.</p>
      {!open && (
        <Button size="sm" variant="secondary" className="mt-3" onClick={() => { setOpen(true); setSaved(false); }}>
          שמירת חיפוש
        </Button>
      )}
      {open && (
        <div className="mt-3 max-w-xl space-y-3">
          <Segmented label="סוג העסקה" options={[{ id: "rent", label: "לשכור" }, { id: "sale", label: "לקנות" }]} value={kind} onChange={setKind} />
          <SettlementPicker value={settlementId} onChange={setSettlementId} allLabel="כל היישובים" />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" value={minRooms} onChange={(e) => setMinRooms(e.target.value)} placeholder="מינימום חדרים" aria-label="מינימום חדרים" className="input" />
            <input type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="עד כמה ₪" aria-label="מחיר מקסימלי" className="input" />
          </div>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="עוד משהו שחשוב לכם (לא חובה)" aria-label="הערות" rows={2} className="input resize-none" />
          <div className="flex items-center gap-3">
            <Button size="sm" onClick={save}>שמירת החיפוש</Button>
            <button type="button" onClick={() => setOpen(false)} className="tap text-sm text-muted">ביטול</button>
          </div>
          {error && <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>}
        </div>
      )}
      {saved && <p role="status" className="mt-3 text-sm font-semibold text-success">החיפוש נשמר. התאמות יופיעו באזור האישי.</p>}
    </section>
  );
}
