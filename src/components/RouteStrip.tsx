import { Link } from "react-router-dom";
import { REGIONS, REGION_PREFIX, settlements } from "../data/settlements";

// Route 90 itself, running under the palms of the hero photo. The three signs
// are the regions the road crosses, in driving order from south to north.
export function RouteStrip() {
  return (
    <nav aria-label="עסקים לפי אזור" className="relative bg-asphalt">
      <div aria-hidden="true" className="road-line absolute inset-x-0 top-1/2 h-1 -translate-y-1/2" />
      <ul className="relative mx-auto grid max-w-5xl grid-cols-3 gap-2.5 px-4 py-5 sm:gap-14 sm:py-6">
        {REGIONS.map((region) => (
          <li key={region}>
            <Link
              to={`/search?settlement=${encodeURIComponent(REGION_PREFIX + region)}`}
              className="road-sign flex h-full flex-col items-center justify-center rounded-xl px-1.5 py-3 text-center transition-[filter] hover:brightness-115 sm:py-4"
            >
              <span className="text-[13px] font-bold leading-tight sm:text-xl">{region}</span>
              <span className="mt-1 text-[11px] text-white/85 sm:text-sm">
                {settlements.filter((s) => s.region === region).length} יישובים
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
