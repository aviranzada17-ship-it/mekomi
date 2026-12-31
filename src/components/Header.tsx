import { Link } from "react-router-dom";
import { Button } from "./ui/Button";
import { useDarkMode } from "../lib/useDarkMode";
import { Logo } from "./Logo";
import { EmergencyButton } from "./EmergencyButton";

export function Header() {
  const [dark, toggleDark] = useDarkMode();
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex flex-col leading-tight">
            <Logo />
            <span className="mt-1 whitespace-nowrap text-[11px] font-medium text-muted">
              <span className="lg:hidden">הבקעה, בית שאן ועמק הירדן</span>
              <span className="hidden lg:inline">הבקעה, עמק בית שאן והמעיינות ועמק הירדן</span>
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <EmergencyButton />
          <button
            onClick={toggleDark}
            aria-label="החלפת מצב כהה"
            title={dark ? "מצב בהיר" : "מצב כהה"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bg text-base text-ink transition-colors hover:bg-border"
          >
            {dark ? "☀️" : "🌙"}
          </button>
          <Link to="/deals" className="hidden text-sm font-semibold text-ink/80 hover:text-spring sm:inline">
            הטבות
          </Link>
          <Link to="/jobs" className="hidden text-sm font-semibold text-ink/80 hover:text-spring sm:inline">
            דרושים
          </Link>
          <Link to="/community" className="hidden text-sm font-semibold text-ink/80 hover:text-spring sm:inline">
            לוח קהילתי
          </Link>
          <Link to="/dashboard" className="hidden text-sm font-semibold text-ink/80 hover:text-spring sm:inline">
            ניהול העסק
          </Link>
          <Link to="/new-business">
            <Button size="sm" className="whitespace-nowrap">+ הוספת עסק</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
