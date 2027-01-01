import { Footer } from "../components/Footer";
import { GALLERY_CREDITS, HERO_CREDIT } from "../lib/photoCredits";

export function Credits() {
  return (
    <>
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-display text-2xl font-bold text-ink">קרדיט לתמונות</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          תמונות הנוף באתר צולמו על ידי צלמים ששיתפו אותן ברישיון Creative Commons. תודה להם. הגרסאות ששינינו
          מתמונות ברישיון BY-SA זמינות לשימוש חוזר באותו רישיון. הצלמים אינם קשורים למרחב 90 ואינם ממליצים עליו.
        </p>
        <ul className="mt-6 divide-y divide-border">
          {[HERO_CREDIT, ...GALLERY_CREDITS].map((c) => (
            <li key={c.sourceUrl} className="py-3 text-sm text-ink">
              <div className="font-bold">{c.what}</div>
              <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-1">
                <span>צילום: {c.author}</span>
                <a href={c.sourceUrl} target="_blank" rel="noreferrer" className="font-semibold text-spring underline">לתמונה המקורית</a>
                <a href={c.licenseUrl} target="_blank" rel="noreferrer" className="font-semibold text-spring underline"><bdi>{c.license}</bdi></a>
              </div>
              <div className="mt-0.5 text-muted">{c.changes}. מופיעה ב: {c.where}.</div>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm leading-relaxed text-muted">
          תמונות הקטגוריות נוצרו בבינה מלאכותית ואינן מציגות עסקים אמיתיים. תמונות של עסקים, מוצרים ודירות הועלו על ידי
          המפרסמים ובאחריותם. המפות: © OpenStreetMap contributors.
        </p>
      </div>
      <Footer />
    </>
  );
}
