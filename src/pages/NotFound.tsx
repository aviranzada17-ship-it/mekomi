import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";

export function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="font-display text-2xl font-bold text-ink">פספסתם את הפנייה</h1>
      <p className="mt-2 text-sm text-muted">העמוד שחיפשתם לא קיים או שהקישור השתנה.</p>
      <div className="mt-5 flex justify-center gap-3">
        <Link to="/"><Button>לעמוד הבית</Button></Link>
        <Link to="/search"><Button variant="secondary">לכל העסקים</Button></Link>
      </div>
    </div>
  );
}
