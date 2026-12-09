import type { Category } from "../types";

export const categories: Category[] = [
  { id: "food", name: "מזון ומסעדות", icon: "🍔", image: "coral", template: "food" },
  { id: "bakery", name: "מאפים וקונדיטוריות", icon: "🥐", image: "gold", template: "food" },
  { id: "beauty", name: "יופי וטיפוח", icon: "💇‍♀️", image: "plum", template: "service" },
  { id: "health", name: "בריאות ורפואה", icon: "🩺", image: "success", template: "service" },
  { id: "home-services", name: "בעלי מלאכה ושירותי בית", icon: "🛠️", image: "coral", template: "service" },
  { id: "education", name: "חינוך והעשרה", icon: "📚", image: "gold", template: "service" },
  { id: "kids", name: "ילדים ומשפחה", icon: "🧸", image: "plum", template: "service" },
  { id: "fashion", name: "אופנה ואקססוריז", icon: "👗", image: "coral", template: "shop" },
  { id: "home-goods", name: "בית ועיצוב", icon: "🛋️", image: "gold", template: "shop" },
  { id: "gifts", name: "מתנות ואירועים", icon: "🎁", image: "plum", template: "shop" },
  { id: "automotive", name: "רכב ותחבורה", icon: "🚗", image: "success", template: "service" },
  { id: "sports", name: "ספורט ופנאי", icon: "⚽", image: "coral", template: "service" },
  { id: "finance", name: "פיננסים וביטוח", icon: "💼", image: "plum", template: "service" },
  { id: "religion", name: "כשרות ודת", icon: "🕯️", image: "gold", template: "service" },
  {
    id: "jobs",
    name: "דרושים",
    icon: "💻",
    image: "plum",
    template: "listing",
    listingKind: "job",
  },
  {
    id: "rentals",
    name: "השכרת דירות",
    icon: "🏠",
    image: "gold",
    template: "listing",
    listingKind: "rent",
  },
  {
    id: "sales",
    name: "מכירת דירות",
    icon: "🏡",
    image: "coral",
    template: "listing",
    listingKind: "sale",
  },
];

export const categoryById = (id: string) => categories.find((c) => c.id === id);
