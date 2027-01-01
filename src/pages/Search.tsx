import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { BusinessCard } from "../components/BusinessCard";
import { Footer } from "../components/Footer";
import { categories, categoryById } from "../data/categories";
import { REGION_PREFIX, matchesSettlementFilter, settlementLabel } from "../data/settlements";
import { SettlementPicker } from "../components/SettlementPicker";
import { isOpenNow } from "../data/businesses";
import { useBusinesses } from "../context/BusinessesContext";
import { isProperty } from "../lib/property";
import { useUser } from "../context/UserContext";
import { Button } from "../components/ui/Button";
import clsx from "clsx";

type SortKey = "relevance" | "rating" | "views" | "likes";

// Apartments have their own area; older links and the category buttons lead there.
export function Search() {
  const [params] = useSearchParams();
  const category = params.get("category");
  if (params.get("view") === "realestate" || category === "rentals" || category === "sales") {
    const next = new URLSearchParams();
    if (category === "rentals" || category === "sales") next.set("kind", category === "sales" ? "sale" : "rent");
    const settlement = params.get("settlement");
    if (settlement) next.set("settlement", settlement);
    return <Navigate to={`/real-estate?${next}`} replace />;
  }
  return <BusinessSearch />;
}

function BusinessSearch() {
  const { businesses, loading } = useBusinesses();
  const { addPriceAlert } = useUser();
  const [params, setParams] = useSearchParams();
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMaxPrice, setAlertMaxPrice] = useState("");
  const [alertSaved, setAlertSaved] = useState(false);

  const initialCategory = params.get("category") ?? "";
  const initialFilter = params.get("filter") ?? "";
  const initialQuery = params.get("q") ?? "";

  const [query, setQuery] = useState(initialQuery);
  const [categoryId, setCategoryId] = useState(initialCategory);
  const [settlementId, setSettlementId] = useState(params.get("settlement") ?? "");
  const [openOnly, setOpenOnly] = useState(initialFilter === "open");
  const [featuredOnly, setFeaturedOnly] = useState(initialFilter === "featured");
  const [sort, setSort] = useState<SortKey>("relevance");

  // The bottom nav and links switch category/view while this page stays mounted.
  useEffect(() => setCategoryId(initialCategory), [initialCategory]);
  const settlementParam = params.get("settlement") ?? "";
  useEffect(() => setSettlementId(settlementParam), [settlementParam]);

  const results = useMemo(() => {
    let list = businesses.filter((b) => {
      if (categoryId && b.categoryId !== categoryId) return false;
      if (isProperty(b)) return false;
      if (!matchesSettlementFilter(b.settlementId, settlementId)) return false;
      if (openOnly && b.template !== "listing" && !isOpenNow(b)) return false;
      if (featuredOnly && !b.isPremium) return false;
      if (query) {
        const haystack =
          `${b.name} ${b.shortDescription} ${b.description} ${categoryById(b.categoryId)?.name ?? ""} ${settlementLabel(b)}`.toLowerCase();
        if (!haystack.includes(query.trim().toLowerCase())) return false;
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
  }, [businesses, categoryId, settlementId, openOnly, featuredOnly, query, sort]);

  const updateCategory = (id: string) => {
    setCategoryId(id);
    setAlertOpen(false);
    const next = new URLSearchParams(params);
    if (id) next.set("category", id);
    else next.delete("category");
    setParams(next, { replace: true });
  };

  const updateSettlement = (id: string) => {
    setSettlementId(id);
    const next = new URLSearchParams(params);
    if (id) next.set("settlement", id);
    else next.delete("settlement");
    setParams(next, { replace: true });
  };

  const saveAlert = () => {
    if (!categoryId) return;
    addPriceAlert({
      categoryId,
      // an alert covers one settlement or everywhere, not a whole region
      settlementId: settlementId && !settlementId.startsWith(REGION_PREFIX) ? settlementId : undefined,
      maxPrice: alertMaxPrice ? Number(alertMaxPrice) : undefined,
    });
    setAlertSaved(true);
    setAlertOpen(false);
    setAlertMaxPrice("");
    setTimeout(() => setAlertSaved(false), 3000);
  };

  return (
    <>
    <div className="mx-auto max-w-5xl px-4 pb-10 pt-6">
      <h1 className="font-display mb-4 text-2xl font-bold text-ink">
        חיפוש עסקים ושירותים
      </h1>

      <div className="flex flex-col gap-3 rounded-[22px] bg-surface p-4 shadow-soft">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="שם עסק, תחום או מילת חיפוש"
          className="w-full rounded-full border border-border bg-bg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-spring/40"
        />

        <div className="scroll-snap-x -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          <button
            onClick={() => updateCategory("")}
            className={clsx(
              "shrink-0 whitespace-nowrap rounded-full px-3.5 py-2.5 text-xs font-bold sm:py-1.5",
              categoryId === "" ? "bg-palm text-white" : "bg-bg text-muted"
            )}
          >
            הכל
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => updateCategory(c.id)}
              className={clsx(
                "shrink-0 whitespace-nowrap rounded-full px-3.5 py-2.5 text-xs font-bold sm:py-1.5",
                categoryId === c.id ? "bg-palm text-white" : "bg-bg text-muted"
              )}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1 text-sm">
          <SettlementPicker
            value={settlementId}
            onChange={updateSettlement}
            allLabel="כל היישובים"
            withRegions
            className="w-full sm:w-52"
            inputClassName="w-full rounded-full border border-border bg-bg px-4 py-2 text-sm text-ink"
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="w-full rounded-full border border-border bg-bg px-3 py-2 text-sm sm:w-auto"
          >
            <option value="relevance">מיון: רלוונטיות</option>
            <option value="rating">מיון: דירוג</option>
            <option value="views">מיון: צפיות</option>
            <option value="likes">מיון: הכי אהובים ❤️</option>
          </select>

          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <label className="flex items-center gap-2 py-1 font-semibold text-ink [&>input]:h-5 [&>input]:w-5">
              <input type="checkbox" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} />
              פתוח עכשיו
            </label>
            <label className="flex items-center gap-2 py-1 font-semibold text-ink [&>input]:h-5 [&>input]:w-5">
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
              className="text-sm font-bold text-spring"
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
              <button onClick={() => setAlertOpen(false)} className="tap px-1 text-xs text-muted">ביטול</button>
            </div>
          )}
          {alertSaved && <p className="mt-2 text-xs font-semibold text-success">✅ ההתראה נשמרה - אפשר לראות אותה באזור האישי</p>}
        </div>
      )}

      <p className="my-4 text-sm text-muted">{loading ? "טוען..." : results.length === 1 ? "תוצאה אחת" : `${results.length} תוצאות`}</p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((b) => (
          <BusinessCard key={b.id} business={b} />
        ))}
      </div>

      {!loading && results.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-muted">
            {businesses.length === 0
              ? "עוד אין כאן עסקים. אפשר להיות הראשונים באזור."
              : "אין תוצאות לסינון הזה. נסו יישוב אחר או את כל האזור."}
          </p>
          <Link to="/new-business" className="mt-3 inline-block"><Button size="sm">הוספת עסק חדש</Button></Link>
        </div>
      )}

    </div>
    <Footer />
    </>
  );
}
