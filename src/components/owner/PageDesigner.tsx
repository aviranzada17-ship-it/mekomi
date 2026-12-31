import { useState } from "react";
import { useBusinesses } from "../../context/BusinessesContext";
import type { Business } from "../../types";
import { HIGHLIGHT_IDEAS, MAX_HIGHLIGHTS, PAGE_THEMES, parsePageStyle, socialUrl, type PageStyle } from "../../lib/pageStyle";
import { itemsLabel } from "../../lib/pageProgress";
import { BusinessHero } from "../BusinessHero";
import { Button } from "../ui/Button";

const LINK_FIELDS = [
  { key: "instagram", label: "אינסטגרם", placeholder: "שם המשתמש או קישור" },
  { key: "facebook", label: "פייסבוק", placeholder: "שם הדף או קישור" },
  { key: "website", label: "אתר", placeholder: "www.example.co.il" },
] as const;

// Rendered with key={business.id} so switching business resets the draft.
export function PageDesigner({ business }: { business: Business }) {
  const { updateBusiness } = useBusinesses();
  const saved = business.pageStyle ?? parsePageStyle(null);
  const [draft, setDraft] = useState<PageStyle>(saved);
  const [custom, setCustom] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const set = (patch: Partial<PageStyle>) => {
    setStatus("idle");
    setDraft((d) => ({ ...d, ...patch }));
  };
  const full = draft.highlights.length >= MAX_HIGHLIGHTS;
  const toggle = (h: string) => {
    if (draft.highlights.includes(h)) set({ highlights: draft.highlights.filter((x) => x !== h) });
    else if (!full) set({ highlights: [...draft.highlights, h] });
  };
  const addCustom = () => {
    const h = custom.trim();
    if (!h || full || draft.highlights.includes(h)) return;
    set({ highlights: [...draft.highlights, h] });
    setCustom("");
  };
  const badLinks = LINK_FIELDS.filter((f) => draft[f.key].trim() && !socialUrl(f.key, draft[f.key]));
  const dirty = JSON.stringify({ ...draft, hidden: saved.hidden }) !== JSON.stringify(saved);

  const save = async () => {
    setStatus("saving");
    const next = { ...draft, tagline: draft.tagline.trim(), hidden: saved.hidden };
    const ok = await updateBusiness(business.id, { pageStyle: next });
    if (ok) setDraft(next);
    setStatus(ok ? "saved" : "error");
  };

  const sample = [
    ...(business.menu ?? []),
    ...(business.products ?? []),
    ...(business.services ?? []),
  ].slice(0, 2);
  const sampleItems = sample.length ? sample : [{ id: "a", name: "הפריט הראשון שלכם", price: 35 }, { id: "b", name: "ועוד אחד", price: 48 }];

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="order-2 space-y-6 rounded-2xl bg-surface p-4 shadow-soft sm:p-5 lg:order-1">
        <fieldset>
          <legend className="mb-2 font-bold text-ink">הצבעים של הדף</legend>
          <div className="grid grid-cols-3 gap-2">
            {PAGE_THEMES.map((t) => (
              <button
                key={t.key}
                type="button"
                aria-pressed={draft.theme === t.key}
                onClick={() => set({ theme: t.key })}
                className={`page-theme-${t.key} rounded-xl p-1 text-center text-xs font-bold text-ink ${
                  draft.theme === t.key ? "ring-3 ring-gold" : "ring-1 ring-border"
                }`}
              >
                <span className="mb-1 flex h-12 overflow-hidden rounded-lg">
                  <span className="flex-1" style={{ background: "var(--theme-deep)" }} />
                  <span className="flex-1 bg-action" />
                  <span className="w-1/5 bg-spring-light" />
                </span>
                {t.name}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="block">
          <span className="mb-1 block font-bold text-ink">משפט פתיחה</span>
          <input
            value={draft.tagline}
            maxLength={80}
            onChange={(e) => set({ tagline: e.target.value })}
            placeholder="לדוגמה: מאפים שיוצאים מהתנור כל בוקר ב-6"
            className="input"
          />
          <span className="mt-1 block text-xs text-muted">שורה אחת, גדולה, מתחת לשם העסק.</span>
        </label>

        <fieldset>
          <legend className="mb-1 font-bold text-ink">מה מיוחד אצלכם</legend>
          <p className="mb-2 text-xs text-muted">בחרו עד {MAX_HIGHLIGHTS}. סמנו רק מה שבאמת נכון, הלקוחות מסתמכים על זה.</p>
          <div className="flex flex-wrap gap-2">
            {[...HIGHLIGHT_IDEAS, ...draft.highlights.filter((h) => !HIGHLIGHT_IDEAS.includes(h))].map((h) => {
              const on = draft.highlights.includes(h);
              return (
                <button
                  key={h}
                  type="button"
                  aria-pressed={on}
                  disabled={!on && full}
                  onClick={() => toggle(h)}
                  className={`rounded-full px-3 py-2 text-sm font-semibold disabled:opacity-40 ${on ? "bg-action text-white" : "bg-bg text-ink"}`}
                >
                  {h}
                </button>
              );
            })}
          </div>
          {!full && (
            <div className="mt-2 flex gap-2">
              <input
                value={custom}
                maxLength={30}
                onChange={(e) => setCustom(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addCustom()}
                aria-label="משהו אחר שמיוחד אצלכם"
                placeholder="משהו אחר? כתבו כאן"
                className="input min-w-0 flex-1"
              />
              <Button size="sm" variant="secondary" disabled={!custom.trim()} onClick={addCustom}>הוספה</Button>
            </div>
          )}
        </fieldset>

        {business.template !== "service" && (
          <fieldset>
            <legend className="mb-2 font-bold text-ink">איך להציג את ה{itemsLabel(business)}</legend>
            <div className="grid grid-cols-2 gap-2">
              {([["list", "רשימה"], ["cards", "כרטיסים עם תמונות"]] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={draft.itemsLayout === key}
                  onClick={() => set({ itemsLayout: key })}
                  className={`rounded-xl bg-bg px-3 py-3 text-sm font-semibold text-ink ${
                    draft.itemsLayout === key ? "ring-3 ring-gold" : "ring-1 ring-border"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset className="space-y-3">
          <legend className="mb-2 font-bold text-ink">קישורים</legend>
          {LINK_FIELDS.map((f) => (
            <label key={f.key} className="flex items-center gap-3">
              <span className="w-20 shrink-0 text-sm font-semibold text-ink">{f.label}</span>
              <input
                value={draft[f.key]}
                maxLength={200}
                onChange={(e) => set({ [f.key]: e.target.value })}
                placeholder={f.placeholder}
                className="input min-w-0 flex-1"
              />
            </label>
          ))}
          {badLinks.length > 0 && (
            <p className="text-xs font-semibold text-red-600">הכתובת של {badLinks.map((f) => f.label).join(" ושל ")} לא תקינה. העתיקו אותה מהדפדפן.</p>
          )}
        </fieldset>
      </div>

      <div className="sticky top-[116px] z-20 order-1 lg:top-32 lg:order-2 lg:self-start">
        <div className={`page-theme-${draft.theme} overflow-hidden rounded-3xl border-4 border-basalt bg-bg shadow-float lg:rounded-[28px] lg:border-[6px]`} inert>
          <BusinessHero business={business} style={draft} compact />
          <div className="hidden space-y-2 p-3 lg:block">
            <div className="flex gap-3 border-b border-border text-sm font-bold">
              <span className="border-b-2 border-spring px-1 pb-2 text-spring">{itemsLabel(business)}</span>
              <span className="px-1 pb-2 text-muted">אודות</span>
            </div>
            <div className={draft.itemsLayout === "cards" && business.template !== "service" ? "grid grid-cols-2 gap-2" : "space-y-2"}>
              {sampleItems.map((i) => (
                <div key={i.id} className="rounded-xl bg-surface p-3 shadow-soft">
                  <div className="truncate text-sm font-semibold text-ink">{i.name}</div>
                  <div className="text-sm font-bold text-spring">{i.price} ₪</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className={`sticky bottom-24 z-20 order-3 lg:static lg:col-start-2 ${dirty || status !== "idle" ? "" : "max-lg:hidden"}`}>
        <Button fullWidth className="shadow-float" disabled={!dirty || badLinks.length > 0 || status === "saving"} onClick={save}>
          {status === "saving" ? "שומר..." : status === "saved" && !dirty ? "העיצוב נשמר" : "שמירת העיצוב"}
        </Button>
        {status === "error" && (
          <p className="mt-2 rounded-lg bg-surface p-2 text-xs font-semibold text-red-600">העיצוב לא נשמר. בדקו את החיבור לאינטרנט ונסו שוב.</p>
        )}
      </div>
    </div>
  );
}
