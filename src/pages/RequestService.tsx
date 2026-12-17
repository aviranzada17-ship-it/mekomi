import { useMemo, useState } from "react";
import { useBusinesses } from "../context/BusinessesContext";
import { categories, categoryById } from "../data/categories";
import { settlements, settlementById, settlementLabel } from "../data/settlements";
import { isOpenNow } from "../data/businesses";
import { imageForCategory } from "../lib/categoryImages";
import { haversineKm, formatDistance } from "../lib/geo";
import { telLink, wazeLink, whatsappLink } from "../lib/format";
import { Button } from "../components/ui/Button";
import { LikeButton } from "../components/LikeButton";
import { Link } from "react-router-dom";
import clsx from "clsx";

const serviceCategories = categories.filter((c) => c.template !== "listing");

export function RequestService() {
  const { businesses, addLead } = useBusinesses();
  const [tab, setTab] = useState<"request" | "jobs">("request");

  const [categoryId, setCategoryId] = useState(serviceCategories[0].id);
  const [settlementId, setSettlementId] = useState(settlements[0].id);
  const [details, setDetails] = useState("");
  const [useMyLocation, setUseMyLocation] = useState(false);
  const [myPos, setMyPos] = useState<[number, number] | null>(null);
  const [searched, setSearched] = useState(false);

  const origin: [number, number] | null = useMemo(() => {
    if (useMyLocation && myPos) return myPos;
    const s = settlementById(settlementId);
    return s ? [s.lat, s.lng] : null;
  }, [useMyLocation, myPos, settlementId]);

  const matches = useMemo(() => {
    if (!searched || !origin) return [];
    return businesses
      .filter((b) => b.categoryId === categoryId && b.template !== "listing")
      .map((b) => ({ b, distance: haversineKm(origin[0], origin[1], b.lat, b.lng) }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 12);
  }, [businesses, categoryId, origin, searched]);

  const jobs = businesses.filter((b) => b.categoryId === "jobs");

  const askLocation = () => {
    if (!navigator.geolocation) {
      setUseMyLocation(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMyPos([pos.coords.latitude, pos.coords.longitude]);
        setUseMyLocation(true);
      },
      () => setUseMyLocation(false)
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 pb-24">
      <h1 className="font-display text-2xl font-bold text-ink">דרושים</h1>
      <p className="mt-1 text-sm text-muted">מחפשים בעל מקצוע עכשיו? או שאתם בעלי עסק שמחפשים עובד/ת?</p>

      <div className="mt-4 flex gap-2 border-b border-border">
        <button
          onClick={() => setTab("request")}
          className={clsx(
            "-mb-px border-b-2 px-3 py-2 text-sm font-bold transition-colors",
            tab === "request" ? "border-coral text-coral" : "border-transparent text-muted"
          )}
        >
          🔧 דרוש לי שירות עכשיו
        </button>
        <button
          onClick={() => setTab("jobs")}
          className={clsx(
            "-mb-px border-b-2 px-3 py-2 text-sm font-bold transition-colors",
            tab === "jobs" ? "border-coral text-coral" : "border-transparent text-muted"
          )}
        >
          💼 משרות פתוחות ({jobs.length})
        </button>
      </div>

      {tab === "request" && (
        <div className="mt-5 space-y-4">
          <div className="rounded-2xl bg-surface p-4 shadow-soft">
            <p className="mb-3 text-sm text-ink">
              לדוגמה: <span className="font-bold">"דרוש לי חשמלאי אלי הביתה"</span> — בחרו תחום, ספרו לנו מה קרה,
              ותקבלו מיד רשימת בעלי מקצוע רלוונטיים באזור שלכם.
            </p>

            <label className="mb-3 block">
              <span className="mb-1 block text-sm font-semibold text-ink">איזה תחום?</span>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input">
                {serviceCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="mb-3 block">
              <span className="mb-1 block text-sm font-semibold text-ink">מה אתם צריכים? (לא חובה)</span>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={2}
                placeholder='לדוגמה: "קצר חשמלי במטבח, צריך מישהו היום"'
                className="input resize-none"
              />
            </label>

            <div className="mb-3 flex flex-wrap items-end gap-3">
              <label className="min-w-[160px] flex-1">
                <span className="mb-1 block text-sm font-semibold text-ink">יישוב</span>
                <select
                  value={settlementId}
                  onChange={(e) => {
                    setSettlementId(e.target.value);
                    setUseMyLocation(false);
                  }}
                  className="input"
                  disabled={useMyLocation}
                >
                  {settlements.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <Button variant={useMyLocation ? "primary" : "secondary"} onClick={askLocation} type="button">
                📍 השתמשו במיקום שלי
              </Button>
            </div>

            <Button fullWidth size="lg" onClick={() => setSearched(true)}>
              🔎 מצאו לי בעלי מקצוע עכשיו
            </Button>
          </div>

          {searched && (
            <div>
              <h2 className="mb-3 font-display text-lg font-bold text-ink">
                {matches.length > 0
                  ? `נמצאו ${matches.length} בעלי מקצוע רלוונטיים ליד ${
                      useMyLocation ? "המיקום שלכם" : settlementById(settlementId)?.name
                    }`
                  : "לא נמצאו עדיין עסקים בתחום הזה"}
              </h2>
              <div className="space-y-3">
                {matches.map(({ b, distance }) => {
                  const category = categoryById(b.categoryId);
                  const settlementName = settlementLabel(b);
                  const open = isOpenNow(b);
                  return (
                    <div key={b.id} className="flex gap-3 rounded-2xl bg-surface p-3 shadow-soft">
                      <img
                        src={imageForCategory(b.categoryId)}
                        alt={b.name}
                        className="h-20 w-20 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <Link to={`/business/${b.id}`} className="truncate font-bold text-ink">
                            {b.name}
                          </Link>
                          <LikeButton businessId={b.id} likeCount={b.likeCount} size="sm" />
                        </div>
                        <div className="text-xs text-muted">
                          {category?.name} · {settlementName} · {formatDistance(distance)} מכם
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-xs">
                          <span className={open ? "font-semibold text-success" : "text-muted"}>
                            {open ? "🟢 פתוח עכשיו" : "⚪ סגור כעת"}
                          </span>
                          {b.rating > 0 && (
                            <span className="text-muted">
                              <span className="text-gold">★</span> {b.rating.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <div className="mt-2 flex gap-2">
                          <a
                            href={wazeLink(b.address)}
                            target="_blank"
                            rel="noreferrer"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-bg text-sm"
                          >
                            🧭
                          </a>
                          <a
                            href={whatsappLink(b.whatsapp, details ? `שלום, ${details}` : undefined)}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => addLead(b.id, "whatsapp")}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-success/15 text-sm text-success"
                          >
                            💬
                          </a>
                          <a
                            href={telLink(b.phone)}
                            onClick={() => addLead(b.id, "phone")}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-coral/15 text-sm text-coral"
                          >
                            📞
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "jobs" && (
        <div className="mt-5">
          <div className="rounded-2xl bg-surface p-6 text-center shadow-soft">
            <div className="text-3xl">💼</div>
            <h2 className="mt-2 font-display text-lg font-bold text-ink">לוח הדרושים המלא עבר דירה</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
              {jobs.length} משרות ומחפשי עבודה מחכים לכם - עם סינון לפי יישוב, היקף משרה ועוד.
            </p>
            <Link to="/jobs">
              <Button size="lg" className="mt-4">מעבר ללוח הדרושים ←</Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
