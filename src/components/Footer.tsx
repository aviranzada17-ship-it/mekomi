import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="mt-6 border-t border-border bg-surface pb-24 pt-8">
      <div className="mx-auto max-w-5xl px-4">
        <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:justify-between sm:text-right">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold/20 text-sm">
              🌿
            </span>
            <span className="font-display font-bold text-ink">
              מקומי<span className="text-coral">.</span>
            </span>
          </div>
          <nav className="flex flex-wrap justify-center gap-4 text-sm text-muted">
            <Link to="/search" className="hover:text-coral">כל העסקים</Link>
            <Link to="/new-business" className="hover:text-coral">הוספת עסק</Link>
            <Link to="/account" className="hover:text-coral">אזור אישי</Link>
            <Link to="/dashboard" className="hover:text-coral">ניהול העסק</Link>
          </nav>
        </div>
        <p className="mt-6 text-center text-xs text-muted/70">
          © {new Date().getFullYear()} מקומי · פלטפורמת הפרסום והמסחר המקומית של גוש שילה ומטה בנימין
        </p>
      </div>
    </footer>
  );
}
