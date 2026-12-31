import type { Business } from "../types";

export type OwnerTab = "overview" | "design" | "items" | "photos" | "promote" | "settings";

export interface PageStep {
  label: string;
  tab: OwnerTab;
  done: boolean;
}

export const itemsLabel = (b: Pick<Business, "template">) =>
  b.template === "food" ? "תפריט" : b.template === "service" ? "שירותים" : "מוצרים";

const itemCount = (b: Business) => (b.menu?.length ?? 0) + (b.services?.length ?? 0) + (b.products?.length ?? 0);

// What turns a bare page into one people contact, in the order worth doing it.
export const pageSteps = (b: Business, postCount: number): PageStep[] => [
  { label: "תמונת שער", tab: "photos", done: b.photoUrls.length > 0 },
  { label: `3 פריטים ב${itemsLabel(b)}`, tab: "items", done: itemCount(b) >= 3 },
  { label: "משפט פתיחה", tab: "design", done: !!b.pageStyle?.tagline },
  { label: "מה מיוחד אצלכם", tab: "design", done: (b.pageStyle?.highlights.length ?? 0) > 0 },
  { label: "תיאור מפורט", tab: "settings", done: b.description.length >= 80 },
  { label: "3 תמונות בגלריה", tab: "photos", done: b.photoUrls.length >= 3 },
  { label: "הטבה או כרטיס נאמנות", tab: "promote", done: !!b.offerText || !!b.loyaltyGoal },
  { label: "עדכון ראשון", tab: "photos", done: postCount > 0 },
];
