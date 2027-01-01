import type { Business, ListingDetails } from "../types";

// The choices of the apartment form, shared with the filters and the page.
export const PROPERTY_TYPES = ["דירה", "דירת גן", "יחידת דיור", "בית פרטי", "פנטהאוז או דופלקס", "משק או נחלה"];
export const CONDITIONS = ["חדש", "משופץ", "שמור", "דורש שיפוץ"];
export const FEATURES = [
  "ממ״ד",
  "מיזוג",
  "חניה",
  "מרפסת",
  "גינה",
  "מעלית",
  "מחסן",
  "דוד שמש",
  "סורגים",
  "מרוהטת",
  "נגישה",
  "בעלי חיים",
];
export const ROOM_OPTIONS = Array.from({ length: 15 }, (_, i) => 1 + i * 0.5);
export const MAX_PROPERTY_PHOTOS = 4;
export const LISTING_DAYS = 30;

export const listingEndDate = () => new Date(Date.now() + LISTING_DAYS * 86_400_000).toISOString();

export const isProperty = (b: Pick<Business, "listingKind">) => b.listingKind === "rent" || b.listingKind === "sale";

export const roomsLabel = (rooms: number) => (rooms === 1 ? "חדר אחד" : `${rooms} חדרים`);

export const propertyTitle = (kind: "rent" | "sale", type: string, rooms?: number) =>
  [type, rooms && roomsLabel(rooms), kind === "rent" ? "להשכרה" : "למכירה"].filter(Boolean).join(", ");

export const shekels = (n: number) => `${n.toLocaleString("he-IL")} ₪`;

export const entryLabel = (entry?: string) => {
  if (!entry) return undefined;
  const date = new Date(entry);
  return Number.isNaN(date.getTime()) ? entry : date.toLocaleDateString("he-IL");
};

// "4 חדרים · 95 מ״ר · קומה 2 מתוך 4"
export const propertyFacts = (d: ListingDetails = {}) => {
  const floor = d.floor === undefined ? undefined : d.floor === 0 ? "קרקע" : `קומה ${d.floor}`;
  return [
    d.rooms !== undefined && roomsLabel(d.rooms),
    d.sizeSqm !== undefined && `${d.sizeSqm} מ״ר`,
    floor && (d.totalFloors ? `${floor} מתוך ${d.totalFloors}` : floor),
  ].filter(Boolean) as string[];
};
