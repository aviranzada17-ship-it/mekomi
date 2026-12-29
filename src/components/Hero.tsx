import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import heroPalms from "../assets/images/region/hero-palms.webp";
import { SettlementOptions } from "./SettlementOptions";

export function Hero() {
  const [query, setQuery] = useState("");
  const [settlementId, setSettlementId] = useState("");
  const navigate = useNavigate();

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (settlementId) params.set("settlement", settlementId);
    navigate(`/search${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <section className="relative overflow-hidden pb-24 pt-10 sm:pb-28 sm:pt-14 text-white">
      <img
        src={heroPalms}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-bottom"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-palm-deep/85 via-palm-deep/65 via-70% to-palm-deep/5 sm:bg-gradient-to-l sm:from-palm-deep/90 sm:via-palm-deep/55 sm:via-50% sm:to-palm-deep/0" />

      <div className="relative z-10 mx-auto max-w-5xl px-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white/90">
          אנשים מקומיים. עסקים עם לב.
        </div>

        <h1 className="font-display text-4xl leading-tight md:text-5xl">
          <span className="font-bold">כל הטוב שיש לנו</span>
          <br />
          <span className="font-normal">קרוב לבית.</span>
        </h1>
        <p className="mt-3 max-w-md text-sm text-white/90 md:text-base">
          מגלים את העסקים, האנשים וההטבות של הבקעה, עמק המעיינות ועמק הירדן.
        </p>

        <form
          onSubmit={onSearchSubmit}
          dir="rtl"
          className="mt-6 flex max-w-xl flex-col gap-1 rounded-3xl bg-white p-1.5 shadow-float sm:flex-row sm:items-center sm:gap-2 sm:rounded-full sm:pr-4"
        >
          <select
            value={settlementId}
            onChange={(e) => setSettlementId(e.target.value)}
            className="w-full min-w-0 shrink-0 bg-transparent px-3 py-2 text-sm font-semibold text-basalt focus:outline-none sm:w-40 sm:px-0"
          >
            <option value="">כל האזור</option>
            <SettlementOptions withRegions />
          </select>
          <span className="mx-1 h-px w-full shrink-0 bg-basalt/15 sm:mx-0 sm:h-5 sm:w-px" />
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="מה תרצו למצוא היום?"
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-basalt placeholder:text-basalt/60 focus:outline-none sm:px-0"
            />
            <button
              type="submit"
              aria-label="חיפוש"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-action text-white transition-transform hover:scale-105"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-white">
          <span className="hidden sm:inline">קונים קרוב. מחזקים את הבית.</span>
          <Link to="/map" className="font-bold text-white underline underline-offset-4">
            לכל העסקים על המפה
          </Link>
        </div>
      </div>
    </section>
  );
}
