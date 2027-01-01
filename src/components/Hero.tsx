import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import heroPalms from "../assets/images/region/hero-palms.webp";
import { SettlementPicker } from "./SettlementPicker";
import { HERO_CREDIT } from "../lib/photoCredits";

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
    <section className="relative pb-24 pt-10 sm:pb-28 sm:pt-14 text-white">
      <img
        src={heroPalms}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-bottom"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-palm-deep/85 via-palm-deep/65 via-70% to-palm-deep/5 sm:bg-gradient-to-l sm:from-palm-deep/90 sm:via-palm-deep/55 sm:via-50% sm:to-palm-deep/0" />

      <div className="relative z-10 mx-auto max-w-5xl px-4">
        <p className="mb-3 text-base font-bold text-white sm:text-lg">אנשים מקומיים. עסקים עם לב.</p>

        <h1 className="font-display text-4xl leading-tight md:text-5xl">
          <span className="font-bold">כל הטוב שיש לנו</span>
          <br />
          <span className="font-normal">קרוב לבית.</span>
        </h1>
        <p className="mt-3 max-w-md text-sm text-white/90 md:text-base">
          כל העסקים, האנשים וההטבות של עמק בית שאן, הבקעה ועמק הירדן במקום אחד.
        </p>

        <form
          onSubmit={onSearchSubmit}
          dir="rtl"
          className="mt-6 flex max-w-xl flex-col gap-1 rounded-3xl bg-white p-1.5 shadow-float sm:flex-row sm:items-center sm:gap-2 sm:rounded-full sm:pr-4"
        >
          <SettlementPicker
            value={settlementId}
            onChange={setSettlementId}
            allLabel="כל האזור"
            withRegions
            className="shrink-0 sm:w-40"
            inputClassName="w-full bg-transparent px-3 py-2 text-sm font-semibold text-basalt placeholder:font-normal placeholder:text-basalt/60 focus:outline-none sm:px-0"
          />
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
      {/* the licence asks for the author, the original and the licence next to the photo */}
      <p className="absolute bottom-1.5 left-3 z-10 rounded bg-black/45 px-2 py-0.5 text-[11px] text-white">
        צילום:{" "}
        <a href={HERO_CREDIT.sourceUrl} target="_blank" rel="noreferrer" className="underline">{HERO_CREDIT.author}</a>,{" "}
        <a href={HERO_CREDIT.licenseUrl} target="_blank" rel="noreferrer" className="underline"><bdi>{HERO_CREDIT.license}</bdi></a>,{" "}
        <Link to="/credits" className="underline">עובד</Link>
      </p>
    </section>
  );
}
