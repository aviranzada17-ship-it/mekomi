import beauty from "../assets/images/stock/beauty.png";
import carpentry from "../assets/images/stock/carpentry.png";
import kids from "../assets/images/stock/kids.png";
import fashion from "../assets/images/stock/fashion.png";
import automotive from "../assets/images/stock/automotive.png";
import finance from "../assets/images/stock/finance.png";
import cafe from "../assets/images/stock/cafe.webp";
import winery from "../assets/images/stock/winery.webp";
import pilates from "../assets/images/stock/pilates.webp";
import candles from "../assets/images/ai/shabbat-candles.webp";
import valley from "../assets/images/ai/valley.webp";

// An ad for a home must never show a picture of some other home.
const noHomePhoto = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400"><rect width="600" height="400" fill="#C9DAD4"/><path d="M0 330h600v70H0z" fill="#AFC7BE"/><g fill="none" stroke="#2F5D43" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"><path d="M210 200l90-76 90 76"/><path d="M230 186v144h140V186"/><path d="M280 330v-68h40v68"/></g></svg>'
)}`;

export const categoryImages: Record<string, string> = {
  food: winery,
  bakery: cafe,
  beauty: beauty,
  health: pilates,
  "home-services": carpentry,
  education: kids,
  kids: kids,
  fashion: fashion,
  "home-goods": fashion,
  gifts: winery,
  automotive: automotive,
  sports: pilates,
  finance: finance,
  religion: candles,
  jobs: carpentry,
  rentals: noHomePhoto,
  sales: noHomePhoto,
};

export const imageForCategory = (categoryId: string): string =>
  categoryImages[categoryId] ?? valley;
