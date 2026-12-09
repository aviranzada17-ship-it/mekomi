import { Link } from "react-router-dom";
import { Button } from "./ui/Button";
import { useDarkMode } from "../lib/useDarkMode";
import { EmergencyButton } from "./EmergencyButton";

export function Header() {
  const [dark, toggleDark] = useDarkMode();
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/20 text-lg">
            🌿
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg font-bold text-ink">
              מקומי<span className="text-coral">.</span>
            </span>
            <span className="text-[11px] font-medium text-muted">גוש שילה ובנימין</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <EmergencyButton />
          <button
            onClick={toggleDark}
            aria-label="החלפת מצב כהה"
            title={dark ? "מצב בהיר" : "מצב כהה"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bg text-base text-ink transition-colors hover:bg-border"
          >
            {dark ? "☀️" : "🌙"}
          </button>
          <Link to="/jobs" className="hidden text-sm font-semibold text-ink/80 hover:text-coral sm:inline">
            דרושים
          </Link>
          <Link to="/community" className="hidden text-sm font-semibold text-ink/80 hover:text-coral sm:inline">
            לוח קהילתי
          </Link>
          <Link to="/dashboard" className="hidden text-sm font-semibold text-ink/80 hover:text-coral sm:inline">
            ניהול העסק
          </Link>
          <Link to="/new-business">
            <Button size="sm">+ הוספת עסק חדש</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
