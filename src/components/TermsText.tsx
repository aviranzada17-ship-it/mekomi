import { OPERATOR, TERMS, type TermsDoc } from "../lib/terms";
import { BUSINESS_SECTIONS } from "./BusinessTerms";
import { JOB_SECTIONS, PROPERTY_SECTIONS } from "./ListingTerms";

export type Clause = string | { strong: string };
export interface TermsSection {
  title: string;
  clauses: Clause[];
}

const SECTIONS: Record<TermsDoc, TermsSection[]> = {
  business: BUSINESS_SECTIONS,
  job: JOB_SECTIONS,
  property: PROPERTY_SECTIONS,
};

const operatorDetails = [
  OPERATOR.name,
  OPERATOR.registrationNumber && `ח.פ / ע.מ ${OPERATOR.registrationNumber}`,
  OPERATOR.address,
  OPERATOR.phone && `טלפון ${OPERATOR.phone}`,
  OPERATOR.email && `דוא"ל ${OPERATOR.email}`,
].filter(Boolean);

// The full text of one terms document - the /terms page and the window next to
// the approval show this same component, so the two can never drift apart.
export function TermsText({ doc }: { doc: TermsDoc }) {
  const sections = [
    ...SECTIONS[doc],
    ...(operatorDetails.length ? [{ title: "פרטי המפעיל", clauses: [operatorDetails.join(", ")] }] : []),
  ];
  return (
    <div className="space-y-5 text-sm leading-relaxed text-ink">
      <p className="text-muted">{TERMS[doc].title}, מרחב 90. בתוקף מיום {TERMS[doc].updated}.</p>
      {sections.map((section, i) => (
        <section key={section.title}>
          <h3 className="mb-1.5 font-bold text-ink">
            {i + 1}. {section.title}
          </h3>
          <ol className="space-y-1.5">
            {section.clauses.map((clause, j) => (
              <li key={j} className="flex gap-2">
                <span className="w-8 shrink-0 text-muted">
                  {i + 1}.{j + 1}
                </span>
                {typeof clause === "string" ? <span>{clause}</span> : <strong className="font-bold">{clause.strong}</strong>}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
