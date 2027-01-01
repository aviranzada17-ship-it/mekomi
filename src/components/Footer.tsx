import { Link } from "react-router-dom";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-6 border-t border-border bg-surface pb-24 pt-8">
      <div className="mx-auto max-w-5xl px-4">
        <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:justify-between sm:text-right">
          <div className="flex items-center gap-2">
            <Logo />
          </div>
          <nav className="flex flex-wrap justify-center gap-x-4 text-sm text-muted [&>a]:py-2">
            <Link to="/search" className="hover:text-spring">כל העסקים</Link>
            <Link to="/deals" className="hover:text-spring">הטבות והגרלות</Link>
            <Link to="/request" className="hover:text-spring">דרוש לי שירות</Link>
            <Link to="/jobs" className="hover:text-spring">דרושים</Link>
            <Link to="/real-estate" className="hover:text-spring">דירות</Link>
            <Link to="/community" className="hover:text-spring">לוח קהילתי</Link>
            <Link to="/new-business" className="hover:text-spring">הוספת עסק</Link>
            <Link to="/account" className="hover:text-spring">אזור אישי</Link>
            <Link to="/dashboard" className="hover:text-spring">ניהול העסק</Link>
            <Link to="/terms" className="hover:text-spring">תקנון</Link>
          </nav>
        </div>
        <p className="mt-6 text-center text-xs text-muted/70">
          © {new Date().getFullYear()} מרחב 90 · פלטפורמת הפרסום והמסחר המקומית של הבקעה, עמק בית שאן והמעיינות ועמק הירדן
        </p>
        <p className="mt-1 text-center text-xs text-muted/70">תמונות הרקע והקטגוריות להמחשה בלבד ונוצרו בבינה מלאכותית</p>
      </div>
    </footer>
  );
}
