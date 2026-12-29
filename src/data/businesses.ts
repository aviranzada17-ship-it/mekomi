import type { Business, OpeningHoursRange } from "../types";
import { settlementById } from "./settlements";

// deterministic pseudo-random offset so businesses with no exact coordinates don't all
// sit on the exact same point as their settlement, and get a believable-looking like count
function seededOffset(seed: string, range: number) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 100000;
  return ((h % 1000) / 1000 - 0.5) * range;
}

export const standardHours: OpeningHoursRange[] = [
  { day: 0, open: "09:00", close: "20:00" },
  { day: 1, open: "09:00", close: "20:00" },
  { day: 2, open: "09:00", close: "20:00" },
  { day: 3, open: "09:00", close: "20:00" },
  { day: 4, open: "09:00", close: "15:00" },
];

type SeedBusiness = Omit<Business, "lat" | "lng" | "likeCount">;

// Production starts with zero businesses — real owners publish their own via /new-business.
const rawBusinesses: SeedBusiness[] = [];

export const businesses: Business[] = rawBusinesses.map((b) => {
  const settlement = settlementById(b.settlementId);
  const baseLat = settlement?.lat ?? 31.95;
  const baseLng = settlement?.lng ?? 35.25;
  return {
    ...b,
    lat: baseLat + seededOffset(b.id + "lat", 0.012),
    lng: baseLng + seededOffset(b.id + "lng", 0.012),
    likeCount: Math.max(3, Math.round(b.viewCount / 18 + seededOffset(b.id + "like", 40) + 10)),
  };
});

export const featuredBusinesses = businesses.filter((b) => b.isPremium).slice(0, 7);

export const businessById = (id: string) => businesses.find((b) => b.id === id);

export const isOpenNow = (business: Pick<Business, "openingHours">, now: Date = new Date()): boolean => {
  const day = now.getDay();
  const yesterday = (day + 6) % 7;
  const current = now.getHours() * 60 + now.getMinutes();
  const minutes = (time: string) => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
  };
  return business.openingHours.some((range) => {
    const open = minutes(range.open);
    const close = minutes(range.close);
    // closing at or before the opening hour means it runs past midnight
    if (close <= open) {
      return (range.day === day && current >= open) || (range.day === yesterday && current < close);
    }
    return range.day === day && current >= open && current < close;
  });
};
