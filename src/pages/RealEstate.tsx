import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useBusinesses } from "../context/BusinessesContext";
import { matchesSettlementFilter } from "../data/settlements";
import { PROPERTY_TYPES, isProperty } from "../lib/property";
import { Footer } from "../components/Footer";
import { SettlementPicker } from "../components/SettlementPicker";
import { PropertyCard } from "../components/listing/PropertyCard";
import { PropertyRequestBox } from "../components/listing/PropertyRequestBox";
import { Button } from "../components/ui/Button";
import { Segmented } from "../components/ui/Choice";

type Kind = "all" | "rent" | "sale";

export function RealEstate() {
  const { businesses, loading } = useBusinesses();
  const [params, setParams] = useSearchParams();
  const kindParam = params.get("kind");
  const kind: Kind = kindParam === "rent" || kindParam === "sale" ? kindParam : "all";
  const settlementId = params.get("settlement") ?? "";
  const [type, setType] = useState("");
  const [minRooms, setMinRooms] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState<"new" | "cheap" | "expensive">("new");

  const setParam = (name: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true });
  };

  const all = useMemo(() => businesses.filter(isProperty), [businesses]);
  const results = useMemo(() => {
    const limit = Number(maxPrice.replace(/\D/g, ""));
    const list = all.filter((b) => {
      const d = b.listingDetails ?? {};
      if (kind !== "all" && b.listingKind !== kind) return false;
      if (!matchesSettlementFilter(b.settlementId, settlementId)) return false;
      if (type && d.propertyType !== type) return false;
      if (minRooms && (d.rooms ?? 0) < Number(minRooms)) return false;
      if (limit && (d.price ?? Infinity) > limit) return false;
      return true;
    });
    const price = (b: (typeof list)[number]) => b.listingDetails?.price ?? Infinity;
    return list.sort((a, b) => {
      if (sort === "cheap") return price(a) - price(b);
      if (sort === "expensive") return (b.listingDetails?.price ?? 0) - (a.listingDetails?.price ?? 0);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [all, kind, settlementId, type, minRooms, maxPrice, sort]);

  const filtered = kind !== "all" || settlementId || type || minRooms || maxPrice;
  const clear = () => {
    setParams({}, { replace: true });
    setType("");
    setMinRooms("");
    setMaxPrice("");
  };
  const publishLink = `/publish-property${kind === "sale" ? "?kind=sale" : ""}`;

  return (
    <>
      <div className="mx-auto max-w-5xl px-4 pb-10 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-ink">דירות באזור</h1>
            <p className="mt-1 text-sm text-muted">להשכרה ולמכירה, ישירות מהמפרסם.</p>
          </div>
          <Link to={publishLink} className="max-sm:w-full"><Button fullWidth>פרסום דירה, בחינם</Button></Link>
        </div>

        <div className="mt-5 space-y-3 rounded-[22px] bg-surface p-4 shadow-soft">
          <Segmented
            label="להשכרה או למכירה"
            options={[{ id: "all", label: "הכול" }, { id: "rent", label: "להשכרה" }, { id: "sale", label: "למכירה" }]}
            value={kind}
            onChange={(k) => setParam("kind", k === "all" ? "" : k)}
          />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <SettlementPicker value={settlementId} onChange={(id) => setParam("settlement", id)} allLabel="כל היישובים" withRegions className="col-span-2 lg:col-span-1" />
            <select value={type} onChange={(e) => setType(e.target.value)} aria-label="סוג הנכס" className="input max-lg:col-span-2">
              <option value="">כל סוגי הנכסים</option>
              {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
            <select value={minRooms} onChange={(e) => setMinRooms(e.target.value)} aria-label="מינימום חדרים" className="input">
              <option value="">חדרים</option>
              {[2, 3, 4, 5, 6].map((r) => <option key={r} value={r}>{r} ומעלה</option>)}
            </select>
            <input
              value={maxPrice}
              onChange={(e) => {
                const n = e.target.value.replace(/\D/g, "").slice(0, 9);
                setMaxPrice(n && Number(n).toLocaleString("he-IL"));
              }}
              inputMode="numeric"
              placeholder="עד כמה ₪"
              aria-label="מחיר מקסימלי"
              className="input"
            />
          </div>
        </div>

        <div className="my-4 flex items-center justify-between gap-3">
          <p className="text-sm text-muted" aria-live="polite">
            {loading ? "טוען..." : results.length === 1 ? "דירה אחת" : `${results.length} דירות`}
          </p>
          {results.length > 1 && (
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="מיון" className="bg-transparent py-2 text-sm font-bold text-spring">
              <option value="new">החדשות קודם</option>
              <option value="cheap">מהזול ליקר</option>
              <option value="expensive">מהיקר לזול</option>
            </select>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((b) => <PropertyCard key={b.id} property={b} />)}
        </div>

        {!loading && results.length === 0 && (
          <div className="rounded-[22px] bg-palm-deep px-5 py-10 text-center text-white">
            <p className="text-lg font-bold">{all.length === 0 ? "עוד אין כאן דירות" : "אין דירות שמתאימות לסינון"}</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-white/85">
              {all.length === 0
                ? "משכירים או מוכרים? המודעה שלכם תהיה הראשונה שכולם רואים."
                : "נסו יישוב אחר או מחיר גבוה יותר."}
            </p>
            {filtered && all.length > 0 && <div className="mt-4">
              <Button size="sm" variant="secondary" onClick={clear}>ניקוי הסינון</Button>
            </div>}
          </div>
        )}

        <PropertyRequestBox />
      </div>
      <Footer />
    </>
  );
}
