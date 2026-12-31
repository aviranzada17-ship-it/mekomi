import { useState } from "react";
import { Link } from "react-router-dom";
import { useStories } from "../context/StoriesContext";
import { useBusinesses } from "../context/BusinessesContext";
import { coverImage } from "../lib/businessImage";

export function StoriesRow() {
  const { activeStories } = useStories();
  const { getById } = useBusinesses();
  const [openId, setOpenId] = useState<string | null>(null);

  if (activeStories.length === 0) return null;

  const openStory = activeStories.find((s) => s.id === openId);
  const openBusiness = openStory ? getById(openStory.businessId) : undefined;

  return (
    <section className="mx-auto max-w-5xl px-4 pt-6">
      <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-spring">
        <span>✨</span>
        מה קורה היום אצל העסקים
      </div>
      <div className="scroll-snap-x flex gap-3 overflow-x-auto pb-2">
        {activeStories.map((story) => {
          const business = getById(story.businessId);
          if (!business) return null;
          return (
            <button
              key={story.id}
              onClick={() => setOpenId(story.id)}
              className="flex w-20 shrink-0 flex-col items-center gap-1.5"
            >
              <span
                className="flex h-16 w-16 items-center justify-center rounded-full p-[3px]"
                style={{ background: "linear-gradient(135deg,var(--color-action),var(--color-gold),var(--color-palm))" }}
              >
                <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-2 border-bg bg-surface">
                  <img src={coverImage(business)} alt="" className="h-full w-full object-cover" />
                </span>
              </span>
              <span className="w-full truncate text-center text-[11px] font-semibold text-ink">
                {business.name}
              </span>
            </button>
          );
        })}
      </div>

      {openStory && openBusiness && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setOpenId(null)}
        >
          <div
            className="w-full max-w-sm overflow-hidden rounded-[22px] text-white shadow-float"
            style={{ background: "var(--color-palm-deep)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={coverImage(openBusiness)}
              alt=""
              className="h-48 w-full object-cover opacity-80"
            />
            <div className="p-5">
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold">{openBusiness.name}</div>
                <button onClick={() => setOpenId(null)} aria-label="סגירה" className="tap px-1 text-white/80">✕</button>
              </div>
              <div className="mt-3 text-2xl">{openStory.emoji}</div>
              <p className="mt-1 text-lg font-semibold leading-snug">{openStory.text}</p>
              <Link to={`/business/${openBusiness.id}`} className="mt-4 inline-block text-sm font-bold text-gold hover:underline">
                לדף העסק
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
