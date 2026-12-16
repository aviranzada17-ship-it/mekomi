import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BusinessCard } from "../components/BusinessCard";
import { Footer } from "../components/Footer";
import { categories } from "../data/categories";
import { settlements } from "../data/settlements";
import { isOpenNow } from "../data/businesses";
import { useBusinesses } from "../context/BusinessesContext";
import { useUser } from "../context/UserContext";
import { usePropertyRequests } from "../context/PropertyRequestsContext";
import { Button } from "../components/ui/Button";
import clsx from "clsx";

type SortKey = "relevance" | "rating" | "views" | "likes";

export function Search() {
  const { businesses } = useBusinesses();
  const { addPriceAlert } = useUser();
  const { addRequest } = usePropertyRequests();
  const [params, setParams] = useSearchParams();
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMaxPrice, setAlertMaxPrice] = useState("");
  const [alertSaved, setAlertSaved] = useState(false);

  const [requestOpen, setRequestOpen] = useState(false);
  const [requestKind, setRequestKind] = useState<"rent" | "sale">("rent");
  const [requestSettlement, setRequestSettlement] = useState("");
  const [requestMinRooms, setRequestMinRooms] = useState("");
  const [requestMaxPrice, setRequestMaxPrice] = useState("");
  const [requestNote, setRequestNote] = useState("");
  const [requestSaved, setRequestSaved] = useState(false);
  const [requestError, setRequestError] = useState("");

  const initialCategory = params.get("category") ?? "";
  const initialFilter = params.get("filter") ?? "";
  const initialQuery = params.get("q") ?? "";
  const isRealEstateView = params.get("view") === "realestate";

  const [query, setQuery] = useState(initialQuery);
  const [categoryId, setCategoryId] = useState(initialCategory);
  const [settlementId, setSettlementId] = useState(params.get("settlement") ?? "");
  const [openOnly, setOpenOnly] = useState(initialFilter === "open");
  const [featuredOnly, setFeaturedOnly] = useState(initialFilter === "featured");
  const [sort, setSort] = useState<SortKey>("relevance");

  const results = useMemo(() => {
    let list = businesses.filter((b) => {
      if (categoryId && b.categoryId !== categoryId) return false;
      if (!categoryId && isRealEstateView && b.categoryId !== "rentals" && b.categoryId !== "sales") return false;
      if (settlementId && b.settlementId !== settlementId) return false;
      if (openOnly && b.template !== "listing" && !isOpenNow(b)) return false;
      if (featuredOnly && !b.isPremium) return false;
      if (query) {
        const haystack = `${b.name} ${b.shortDescription} ${b.description}`.toLowerCase();
        if (!haystack.includes(query.toLowerCase())) return false;
      }
      return true;
    });

    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    if (sort === "views") list = [...list].sort((a, b) => b.viewCount - a.viewCount);
    if (sort === "likes") list = [...list].sort((a, b) => b.likeCount - a.likeCount);
    if (sort === "relevance") {
      list = [...list].sort(
        (a, b) => Number(b.isPremium) - Number(a.isPremium) || b.likeCount - a.likeCount
      );
    }

    return list;
  }, [businesses, categoryId, settlementId, openOnly, featuredOnly, query, sort, isRealEstateView]);

  const updateCategory = (id: string) => {
    setCategoryId(id);
    setAlertOpen(false);
    const next = new URLSearchParams(params);
    if (id) next.set("category", id);
    else next.delete("category");
    setParams(next, { replace: true });
  };

  const saveAlert = () => {
    if (!categoryId) return;
    addPriceAlert({
      categoryId,
      settlementId: settlementId || undefined,
      maxPrice: alertMaxPrice ? Number(alertMaxPrice) : undefined,
    });
    setAlertSaved(true);
    setAlertOpen(false);
    setAlertMaxPrice("");
    setTimeout(() => setAlertSaved(false), 3000);
  };

  const saveRequest = async () => {
    setRequestError("");
    try {
      await addRequest({
        kind: requestKind,
        settlementId: requestSettlement || undefined,
        minRooms: requestMinRooms ? Number(requestMinRooms) : undefined,
        maxPrice: requestMaxPrice ? Number(requestMaxPrice) : undefined,
        note: requestNote.trim(),
      });
      setRequestOpen(false);
      setRequestSettlement("");
      setRequestMinRooms("");
      setRequestMaxPrice("");
      setRequestNote("");
      setRequestSaved(true);
      setTimeout(() => setRequestSaved(false), 4000);
    } catch (e) {
      setRequestError(e instanceof Error ? e.message : "שמירת הבקשה נכשלה, נסו שוב.");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-10 pt-6">
      <h1 className="font-display mb-4 text-2xl font-bold text-ink">
        {isRealEstateView && !categoryId ? "דירות להשכרה ולמכירה" : "חיפוש עסקים ושירותים"}
      </h1>

      {isRealEstateView && (
        <div className="mb-4 rounded-2xl bg-plum/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-bold text-ink">🔍 מחפשים דירה?</div>
              <p className="text-sm text-muted">השאירו כאן פרטים על הנכס שאתם מחפשים - נעדכן אתכם באזור האישי כשתהיה התאמה.</p>
            </div>
            {!requestOpen && (
              <Button size="sm" onClick={() => setRequestOpen(true)}>השארת פרטים</Button>
            )}
          </div>

          {requestOpen && (
            <div className="mt-3 space-y-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRequestKind("rent")}
                  className={`input flex-1 text-sm font-semibold ${requestKind === "rent" ? "ring-2 ring-coral" : ""}`}
                >
                  להשכרה
                </button>
                <button
                  type="button"
                  onClick={() => setRequestKind("sale")}
                  className={`input flex-1 text-sm font-semibold ${requestKind === "sale" ? "ring-2 ring-coral" : ""}`}
                >
                  לקנייה
                </button>
              </div>
              <select
                value={requestSettlement}
                onChange={(e) => setRequestSettlement(e.target.value)}
                className="input"
              >
                <option value="">כל היישובים</option>
                {settlements.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={requestMinRooms}
                  onChange={(e) => setRequestMinRooms(e.target.value)}
                  placeholder="מספר חדרים מינימום"
                  className="input"
                />
                <input
                  type="number"
                  value={requestMaxPrice}
                  onChange={(e) => setRequestMaxPrice(e.target.value)}
                  placeholder="מחיר מקסימלי"
                  className="input"
                />
              </div>
              <textarea
                value={requestNote}
                onChange={(e) => setRequestNote(e.target.value)}
                placeholder="פרטים נוספים (אופציונלי)..."
                rows={2}
                className="input resize-none"
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={saveRequest}>שמירת הבקשה</Button>
                <button onClick={() => setRequestOpen(false)} className="text-xs text-muted">ביטול</button>
              </div>
              {requestError && <p className="text-xs font-semibold text-red-600">{requestError}</p>}
            </div>
          )}
          {requestSaved && (
            <p className="mt-2 text-xs font-semibold text-success">
              ✅ הבקשה נשמרה - נעדכן אתכם באזור האישי כשתהיה התאמה
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-[22px] bg-surface p-4 shadow-soft">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="חפשו לפי שם עסק, קטגוריה או תיאור..."
          className="w-full rounded-full border border-border bg-bg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-coral/40"
        />

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => updateCategory("")}
            className={clsx(
              "rounded-full px-3 py-1.5 text-xs font-bold",
              categoryId === "" ? "bg-ink text-white" : "bg-bg text-muted"
            )}
          >
            הכל
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => updateCategory(c.id)}
              className={clsx(
                "rounded-full px-3 py-1.5 text-xs font-bold",
                categoryId === c.id ? "bg-ink text-white" : "bg-bg text-muted"
              )}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1 text-sm">
          <select
            value={settlementId}
            onChange={(e) => setSettlementId(e.target.value)}
            className="w-full rounded-full border border-border bg-bg px-3 py-1.5 text-sm sm:w-auto"
          >
            <option value="">כל היישובים</option>
            {settlements.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="w-full rounded-full border border-border bg-bg px-3 py-1.5 text-sm sm:w-auto"
          >
            <option value="relevance">מיון: רלוונטיות</option>
            <option value="rating">מיון: דירוג</option>
            <option value="views">מיון: צפיות</option>
            <option value="likes">מיון: הכי אהובים ❤️</option>
          </select>

          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <label className="flex items-center gap-1.5 font-semibold text-ink">
              <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} />
              פתוח עכשיו
            </label>
            <label className="flex items-center gap-1.5 font-semibold text-ink">
              <input
                type="checkbox"
                checked={featuredOnly}
                onChange={(e) => setFeaturedOnly(e.target.checked)}
              />
              מומלצים בלבד
            </label>
          </div>
        </div>
      </div>

      {categoryId && (
        <div className="mt-3 rounded-2xl bg-surface p-3 shadow-soft">
          {!alertOpen ? (
            <button
              onClick={() => setAlertOpen(true)}
              className="text-sm font-bold text-plum"
            >
              🔔 הגדירו התראה על עסקים/מחירים חדשים בקטגוריה זו
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                value={alertMaxPrice}
                onChange={(e) => setAlertMaxPrice(e.target.value)}
                placeholder="מחיר מקסימלי (אופציונלי)"
                className="input min-w-0 flex-1"
              />
              <Button size="sm" onClick={saveAlert}>שמירת התראה</Button>
              <button onClick={() => setAlertOpen(false)} className="text-xs text-muted">ביטול</button>
            </div>
          )}
          {alertSaved && <p className="mt-2 text-xs font-semibold text-success">✅ ההתראה נשמרה - אפשר לראות אותה באזור האישי</p>}
        </div>
      )}

      <p className="my-4 text-sm text-muted">{results.length} תוצאות</p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((b) => (
          <BusinessCard key={b.id} business={b} />
        ))}
      </div>

      {results.length === 0 && (
        <div className="py-16 text-center text-muted">לא נמצאו תוצאות מתאימות. נסו לשנות את הסינון.</div>
      )}

      <Footer />
    </div>
  );
}
