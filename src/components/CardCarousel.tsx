import { useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";

function ArrowButton({ direction, onClick }: { direction: "prev" | "next"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "prev" ? "הקודם" : "הבא"}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-ink shadow-soft transition-colors hover:bg-palm hover:text-white"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        {direction === "prev" ? <path d="M9 6l6 6-6 6" /> : <path d="M15 6l-6 6 6 6" />}
      </svg>
    </button>
  );
}

export function CardCarousel({
  eyebrow,
  title,
  linkLabel,
  linkTo,
  children,
}: {
  eyebrow?: string;
  title: string;
  linkLabel?: string;
  linkTo?: string;
  children: ReactNode;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: "prev" | "next") => {
    const el = scrollerRef.current;
    if (!el) return;
    // the page is RTL: moving forward means scrolling left
    const amount = el.clientWidth * 0.85 * (dir === "next" ? -1 : 1);
    el.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-4 flex items-end justify-between">
        <div>
          {eyebrow && (
            <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-spring">
              <span>✨</span>
              {eyebrow}
            </div>
          )}
          <h2 className="font-display text-xl font-bold text-ink">{title}</h2>
        </div>
        <div className="flex items-center gap-2">
          {linkTo && linkLabel && (
            <Link to={linkTo} className="hidden text-sm font-semibold text-spring sm:inline">
              {linkLabel} ←
            </Link>
          )}
          <div className="hidden gap-1.5 sm:flex">
            <ArrowButton direction="prev" onClick={() => scrollBy("prev")} />
            <ArrowButton direction="next" onClick={() => scrollBy("next")} />
          </div>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className={clsx(
          "flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2",
          "[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        )}
      >
        {children}
      </div>

      {linkTo && linkLabel && (
        <Link to={linkTo} className="mt-3 block text-center text-sm font-semibold text-spring sm:hidden">
          {linkLabel} ←
        </Link>
      )}
    </section>
  );
}

export function CarouselItem({ children }: { children: ReactNode }) {
  return <div className="w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-[31%]">{children}</div>;
}
