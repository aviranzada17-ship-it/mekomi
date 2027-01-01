import { Link, useSearchParams } from "react-router-dom";
import clsx from "clsx";
import { TermsText } from "../components/TermsText";
import { TERMS, type TermsDoc } from "../lib/terms";

const TABS: { doc: TermsDoc; label: string }[] = [
  { doc: "business", label: "עסקים" },
  { doc: "job", label: "דרושים" },
  { doc: "property", label: "דירות" },
];

export function Terms() {
  const [params] = useSearchParams();
  const doc = TABS.find((t) => t.doc === params.get("doc"))?.doc ?? "business";
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 pb-24">
      <h1 className="font-display text-2xl font-bold text-ink">{TERMS[doc].title}</h1>
      <nav aria-label="סוגי תקנון" className="mb-5 mt-3 flex gap-2 border-b border-border">
        {TABS.map((t) => (
          <Link
            key={t.doc}
            to={`/terms?doc=${t.doc}`}
            replace
            aria-current={doc === t.doc ? "page" : undefined}
            className={clsx("-mb-px border-b-2 px-3 py-2.5 text-sm font-bold", doc === t.doc ? "border-spring text-spring" : "border-transparent text-muted")}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <TermsText doc={doc} />
    </div>
  );
}
