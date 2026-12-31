// The look an owner chooses for their business page. Stored as one JSON column
// (businesses.page_style) that the owner writes and every visitor reads, so
// everything is checked on the way in.

export const PAGE_THEMES = [
  { key: "spring", name: "מעיין" },
  { key: "palm", name: "מטע תמרים" },
  { key: "honey", name: "דבש תמרים" },
  { key: "sunset", name: "שקיעה בגלעד" },
  { key: "pomegranate", name: "רימון" },
  { key: "kinneret", name: "כנרת" },
] as const;

export type PageTheme = (typeof PAGE_THEMES)[number]["key"];

export interface PageStyle {
  theme: PageTheme;
  tagline: string;
  highlights: string[];
  itemsLayout: "list" | "cards";
  instagram: string;
  facebook: string;
  website: string;
  hidden: boolean; // the owner cancelled publishing; only they still see the page
}

export const MAX_HIGHLIGHTS = 5;

export const HIGHLIGHT_IDEAS = [
  "🚚 משלוחים באזור",
  "🏡 תוצרת בית",
  "👨‍👩‍👧 מתאים למשפחות",
  "🅿️ חניה במקום",
  "♿ כניסה נגישה",
  "💳 אשראי וביט",
  "🌙 פתוח במוצאי שבת",
  "🐾 כלבים מוזמנים",
  "🌿 ישיבה בחוץ",
  "📅 בתיאום מראש",
];

const text = (value: unknown, max: number) => (typeof value === "string" ? value.slice(0, max) : "");

export function parsePageStyle(raw: unknown): PageStyle {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    theme: PAGE_THEMES.find((t) => t.key === r.theme)?.key ?? "spring",
    tagline: text(r.tagline, 80),
    highlights: (Array.isArray(r.highlights) ? r.highlights : []).map((h) => text(h, 30)).filter(Boolean).slice(0, MAX_HIGHLIGHTS),
    itemsLayout: r.itemsLayout === "cards" ? "cards" : "list",
    instagram: text(r.instagram, 200),
    facebook: text(r.facebook, 200),
    website: text(r.website, 200),
    hidden: r.hidden === true,
  };
}

// Owners paste a full link, a bare address or just a user name. Only http(s)
// links ever reach the page.
export function socialUrl(kind: "instagram" | "facebook" | "website", value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  const isAddress = /^https?:\/\//i.test(v) || /^[^\s/@]+\.[a-z]{2,}(\/|$)/i.test(v);
  const full = /^https?:\/\//i.test(v)
    ? v
    : isAddress && (kind === "website" || /(instagram|facebook|fb)\.com/i.test(v))
      ? `https://${v}`
      : kind === "website"
        ? null
        : `https://www.${kind}.com/${encodeURIComponent(v.replace(/^@/, ""))}`;
  if (!full) return null;
  try {
    const url = new URL(full);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}
