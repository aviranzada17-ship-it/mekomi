import beauty from "../assets/images/stock/beauty.png";
import carpentry from "../assets/images/stock/carpentry.png";
import kids from "../assets/images/stock/kids.png";
import fashion from "../assets/images/stock/fashion.png";
import automotive from "../assets/images/stock/automotive.png";
import finance from "../assets/images/stock/finance.png";
import cabin from "../assets/images/stock/cabin.webp";
import cafe from "../assets/images/stock/cafe.webp";
import winery from "../assets/images/stock/winery.webp";
import pilates from "../assets/images/stock/pilates.webp";
import hills from "../assets/images/stock/hills.webp";

export const categoryImages: Record<string, string> = {
  food: cafe,
  bakery: winery,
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
  religion: hills,
  jobs: carpentry,
  rentals: cabin,
  sales: cabin,
};

export const imageForCategory = (categoryId: string): string =>
  categoryImages[categoryId] ?? hills;

export const heroBackgroundImage = hills;
