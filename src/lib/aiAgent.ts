import type { Business, BusinessTemplate, MenuItem, ServiceItem, Product } from "../types";
import { categoryById } from "../data/categories";
import { settlementById } from "../data/settlements";

export interface AiDraft {
  description: string;
  menu?: MenuItem[];
  services?: ServiceItem[];
  products?: Product[];
}

const openers = [
  "ב{name} תמצאו",
  "{name} הוא העסק שמביא ל{settlement}",
  "מחפשים {category} באזור? {name} כאן בשבילכם עם",
];

const closers = [
  "שירות אישי, מהיר ואמין - ממש כאן באזור שלכם.",
  "זמינות גבוהה, מחירים הוגנים ויחס חם לכל לקוח.",
  "ניסיון ומקצועיות, עם דגש על שירות קרוב ואישי לתושבי הסביבה.",
];

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

function seedFromString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000;
  return h;
}

/**
 * Demo AI copywriter — deterministic template composition, not a real model call.
 * Later this can be swapped for an actual LLM request with the same input/output shape.
 */
export function generateAiDescription(
  name: string,
  categoryId: string,
  settlementId: string,
  shortDescription: string,
  settlementName?: string
): string {
  const category = categoryById(categoryId);
  const settlement = settlementById(settlementId);
  const seed = seedFromString(name + categoryId);

  const opener = pick(openers, seed)
    .replace("{name}", name)
    .replace("{settlement}", settlement?.name ?? settlementName ?? "האזור")
    .replace("{category}", category?.name ?? "שירות");

  const closer = pick(closers, seed + 1);

  const userPart = shortDescription.trim()
    ? ` ${shortDescription.trim()}.`
    : "";

  return `${opener}${userPart} ${closer}`;
}

// Empty rows for the owner to fill in. Rows left without a name are dropped on
// publish, so no made-up item or price ever reaches the public page.
function buildMenu(): MenuItem[] {
  return [
    { id: "ai-m1", name: "", price: 0, category: "הכי נמכר" },
    { id: "ai-m2", name: "", price: 0, category: "התפריט שלנו" },
    { id: "ai-m3", name: "", price: 0, category: "תוספות" },
  ];
}

function buildServices(): ServiceItem[] {
  return [
    { id: "ai-s1", name: "", durationMinutes: 45, price: 0 },
    { id: "ai-s2", name: "", durationMinutes: 60, price: 0 },
    { id: "ai-s3", name: "", durationMinutes: 20, price: 0 },
  ];
}

function buildProducts(): Product[] {
  return [
    { id: "ai-p1", name: "", price: 0, inStock: true },
    { id: "ai-p2", name: "", price: 0, inStock: true },
    { id: "ai-p3", name: "", price: 0, inStock: true },
  ];
}

export function generateAiDraft(input: {
  name: string;
  categoryId: string;
  settlementId: string;
  shortDescription: string;
  settlementName?: string;
}): AiDraft {
  const category = categoryById(input.categoryId);
  const template: BusinessTemplate = category?.template ?? "service";
  const description = generateAiDescription(
    input.name,
    input.categoryId,
    input.settlementId,
    input.shortDescription,
    input.settlementName
  );

  if (template === "food") return { description, menu: buildMenu() };
  if (template === "shop") return { description, products: buildProducts() };
  if (template === "listing") return { description };
  return { description, services: buildServices() };
}

export function newBusinessId(name: string): string {
  const base = name
    .trim()
    .toLowerCase()
    .replace(/[^֐-׿a-z0-9\s]/g, "")
    .replace(/\s+/g, "-");
  return `${base || "business"}-${Date.now().toString(36)}`;
}

export const emptyBusinessDefaults: Partial<Business> = {
  rating: 0,
  reviewCount: 0,
  viewCount: 0,
  isFeatured: false,
  isPremium: false,
  reviews: [],
  gallery: ["coral", "gold"],
};
