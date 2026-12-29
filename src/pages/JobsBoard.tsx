import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useBusinesses } from "../context/BusinessesContext";
import { useUser } from "../context/UserContext";
import { matchesSettlementFilter, settlementLabel } from "../data/settlements";
import { SettlementOptions } from "../components/SettlementOptions";
import { telLink, whatsappLink } from "../lib/format";
import { Button } from "../components/ui/Button";
import { Footer } from "../components/Footer";
import clsx from "clsx";

type Track = "hiring" | "seeking";

const EMPLOYMENT_TYPES = ["משרה מלאה", "משרה חלקית", "פרילנס"];

export function JobsBoard() {
  const { businesses, addLead } = useBusinesses();
  const { savedJobIds, isJobSaved, toggleSaveJob } = useUser();
  const [track, setTrack] = useState<Track>("hiring");
  const [settlementId, setSettlementId] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);

  const allJobs = useMemo(() => businesses.filter((b) => b.categoryId === "jobs"), [businesses]);

  const jobs = useMemo(() => {
    let list = allJobs.filter((b) =>
      track === "seeking" ? b.listingDetails?.seeking === true : !b.listingDetails?.seeking
    );
    if (settlementId) list = list.filter((b) => matchesSettlementFilter(b.settlementId, settlementId));
    if (employmentType) list = list.filter((b) => b.listingDetails?.employmentType === employmentType);
    if (savedOnly) list = list.filter((b) => savedJobIds.includes(b.id));
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((b) => `${b.name} ${b.shortDescription} ${b.description}`.toLowerCase().includes(q));
    }
    return [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [allJobs, track, settlementId, employmentType, savedOnly, savedJobIds, query]);

  return (
    <>
    <div className="mx-auto max-w-4xl px-4 py-8 pb-24">
      <h1 className="font-display text-2xl font-bold text-ink">💼 לוח הדרושים של הבקעה, עמק המעיינות ועמק הירדן</h1>
      <p className="mt-1 text-sm text-muted">המקום שבו מעסיקים ומחפשי עבודה באזור נפגשים - בחינם, בלי תיווך.</p>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Link
          to="/new-business?category=jobs"
          className="rounded-2xl bg-palm-deep p-4 text-white shadow-soft transition-transform hover:-translate-y-0.5"
        >
          <div className="font-bold">מעסיקים? 🔍</div>
          <div className="mt-1 text-sm text-white/80">פרסמו משרה פנויה בחינם תוך דקה ומצאו מועמד/ת מהאזור.</div>
        </Link>
        <Link
          to="/new-business?category=jobs&seeking=true"
          className="rounded-2xl bg-action p-4 text-white shadow-soft transition-transform hover:-translate-y-0.5"
        >
          <div className="font-bold">מחפשים עבודה? 👋</div>
          <div className="mt-1 text-sm text-white/90">פרסמו את עצמכם בחינם ותנו למעסיקים באזור למצוא אתכם.</div>
        </Link>
      </div>

      <div className="mt-6 flex gap-2 border-b border-border">
        <button
          onClick={() => setTrack("hiring")}
          className={clsx(
            "-mb-px border-b-2 px-3 py-2 text-sm font-bold transition-colors",
            track === "hiring" ? "border-spring text-spring" : "border-transparent text-muted"
          )}
        >
          משרות פנויות ({allJobs.filter((b) => !b.listingDetails?.seeking).length})
        </button>
        <button
          onClick={() => setTrack("seeking")}
          className={clsx(
            "-mb-px border-b-2 px-3 py-2 text-sm font-bold transition-colors",
            track === "seeking" ? "border-spring text-spring" : "border-transparent text-muted"
          )}
        >
          מחפשי עבודה ({allJobs.filter((b) => b.listingDetails?.seeking).length})
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-soft sm:flex-row sm:items-center sm:flex-wrap">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="חיפוש לפי תפקיד או מילת מפתח..."
          className="input min-w-0 flex-1"
        />
        <select value={settlementId} onChange={(e) => setSettlementId(e.target.value)} className="input sm:w-auto">
          <option value="">כל היישובים</option>
          <SettlementOptions withRegions />
        </select>
        <select value={employmentType} onChange={(e) => setEmploymentType(e.target.value)} className="input sm:w-auto">
          <option value="">כל סוגי המשרה</option>
          {EMPLOYMENT_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <label className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          <input type="checkbox" checked={savedOnly} onChange={(e) => setSavedOnly(e.target.checked)} />
          רק שמורים ({savedJobIds.length})
        </label>
      </div>

      <div className="mt-4 space-y-3">
        {jobs.length === 0 ? (
          <div className="rounded-xl bg-surface p-8 text-center text-sm text-muted shadow-soft">
            לא נמצאו {track === "hiring" ? "משרות" : "מחפשי עבודה"} התואמים את הסינון.
          </div>
        ) : (
          jobs.map((b) => {
            const settlementName = settlementLabel(b);
            const d = b.listingDetails;
            const saved = isJobSaved(b.id);
            return (
              <div key={b.id} className="rounded-2xl bg-bg p-4 shadow-soft">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <Link to={`/business/${b.id}`} className="font-bold text-ink hover:underline">
                      {b.name}
                    </Link>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                      <span>{settlementName}</span>
                      {d?.employmentType && <span>· {d.employmentType}</span>}
                      {d?.price !== undefined && <span>· {d.price.toLocaleString("he-IL")} ₪</span>}
                      {(b.leadCount ?? 0) > 0 && <span>· {b.leadCount} פניות</span>}
                    </div>
                  </div>
                  <button
                    onClick={() => toggleSaveJob(b.id)}
                    aria-label={saved ? "הסרה מהשמורים" : "שמירה"}
                    className={clsx("shrink-0 text-xl", saved ? "text-gold" : "text-muted")}
                  >
                    {saved ? "★" : "☆"}
                  </button>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-ink/90">{b.shortDescription}</p>
                <div className="mt-3 flex gap-2">
                  <a
                    href={whatsappLink(b.whatsapp, `שלום, ראיתי את "${b.name}" בלוח הדרושים`)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => addLead(b.id, "whatsapp")}
                    className="flex-1"
                  >
                    <Button size="sm" fullWidth>💬 וואטסאפ</Button>
                  </a>
                  <a href={telLink(b.phone)} onClick={() => addLead(b.id, "phone")} className="flex-1">
                    <Button size="sm" variant="secondary" fullWidth>📞 התקשרו</Button>
                  </a>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
    <Footer />
    </>
  );
}
