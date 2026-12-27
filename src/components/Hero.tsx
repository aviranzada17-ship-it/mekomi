import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { heroOverlayGradient } from "../lib/theme";
import { heroBackgroundImage } from "../lib/categoryImages";
import { settlements } from "../data/settlements";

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
    <section className="relative overflow-hidden pb-14 pt-10 text-white">
      <img
        src={heroBackgroundImage}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0" style={{ background: heroOverlayGradient }} />
      <svg
        className="absolute inset-x-0 bottom-0 h-16 w-full text-plum-dark/90"
        viewBox="0 0 400 60"
        preserveAspectRatio="none"
        fill="currentColor"
      >
        <path d="M0,45 C60,10 120,55 180,30 C240,8 300,50 400,20 L400,60 L0,60 Z" />
      </svg>

      <div className="relative z-10 mx-auto max-w-5xl px-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white/85">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          אנשים מקומיים. עסקים עם לב.
        </div>

        <h1 className="font-display text-4xl leading-tight md:text-5xl">
          <span className="font-bold">כל הטוב שיש לנו</span>
          <br />
          <span className="font-normal text-gold">קרוב לבית.</span>
        </h1>
        <p className="mt-3 max-w-md text-sm text-white/80 md:text-base">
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
            className="w-full min-w-0 shrink-0 bg-transparent px-3 py-2 text-sm font-semibold text-ink focus:outline-none sm:w-auto sm:px-0"
          >
            <option value="">כל האזור</option>
            {settlements.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <span className="mx-1 h-px w-full shrink-0 bg-border sm:mx-0 sm:h-5 sm:w-px" />
          <div className="flex items-center gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="מה תרצו למצוא היום?"
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-ink placeholder:text-muted focus:outline-none sm:px-0"
            />
            <button
              type="submit"
              aria-label="חיפוש"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-transform hover:scale-105"
              style={{ background: "linear-gradient(135deg, #2C3E2D, #1B2A1C)" }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>
          </div>
        </form>

        <div className="mt-4 flex items-center gap-2 text-sm font-medium text-white/75">
          <span>🌿</span>
          קונים קרוב. מחזקים את הבית.
          <a href="/map" onClick={(e) => { e.preventDefault(); navigate("/map"); }} className="mr-2 font-bold text-gold hover:underline">
            לכל העסקים על המפה ←
          </a>
        </div>
      </div>
    </section>
  );
}
