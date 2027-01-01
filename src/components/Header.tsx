import { Link, matchPath, useLocation } from "react-router-dom";
import { Button } from "./ui/Button";
import { useDarkMode } from "../lib/useDarkMode";
import { useBusinesses } from "../context/BusinessesContext";
import { Logo } from "./Logo";
import { EmergencyButton } from "./EmergencyButton";

const PROPERTY = { to: "/publish-property", label: "פרסום דירה" };
const JOB = { to: "/new-business?category=jobs", label: "פרסום משרה" };
const BUSINESS = { to: "/new-business", label: "הוספת עסק" };

// The button offers to publish what fits the area you are in.
function usePublishLink() {
  const { pathname, search } = useLocation();
  const { getById } = useBusinesses();
  if (pathname === "/real-estate" || pathname === "/publish-property") return PROPERTY;
  if (pathname === "/jobs" || (pathname === "/new-business" && search.includes("category=jobs"))) return JOB;
  const id = matchPath("/business/:id", pathname)?.params.id;
  const kind = id ? getById(decodeURIComponent(id))?.listingKind : undefined;
  if (kind === "rent" || kind === "sale") return PROPERTY;
  return kind === "job" ? JOB : BUSINESS;
}

export function Header() {
  const publish = usePublishLink();
  const [dark, toggleDark] = useDarkMode();
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-4">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <span className="flex min-w-0 flex-col leading-tight">
            <Logo />
            <span className="mt-1 truncate text-[11px] max-[379px]:text-[10px] max-[379px]:tracking-tight font-medium text-muted">
              <span className="lg:hidden">הבקעה, בית שאן ועמק הירדן</span>
              <span className="hidden lg:inline">הבקעה, עמק בית שאן והמעיינות ועמק הירדן</span>
            </span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <EmergencyButton />
          <button
            onClick={toggleDark}
            aria-label="החלפת מצב כהה"
            title={dark ? "מצב בהיר" : "מצב כהה"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bg text-base max-[349px]:hidden text-ink transition-colors hover:bg-border"
          >
            {dark ? "☀️" : "🌙"}
          </button>
          <Link to="/deals" className="hidden text-sm font-semibold text-ink/80 hover:text-spring min-[860px]:inline">
            הטבות
          </Link>
          <Link to="/jobs" className="hidden text-sm font-semibold text-ink/80 hover:text-spring min-[860px]:inline">
            דרושים
          </Link>
          <Link to="/community" className="hidden text-sm font-semibold text-ink/80 hover:text-spring min-[860px]:inline">
            לוח קהילתי
          </Link>
          <Link to="/dashboard" className="hidden text-sm font-semibold text-ink/80 hover:text-spring min-[860px]:inline">
            ניהול העסק
          </Link>
          <Link to={publish.to}>
            <Button size="sm" className="whitespace-nowrap max-sm:px-3">+ {publish.label}</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
