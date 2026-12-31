export const formatPrice = (price: number) =>
  new Intl.NumberFormat("he-IL", { maximumFractionDigits: 0 }).format(price);

export const formatViews = (views: number) => {
  if (views >= 1000) {
    return `${(views / 1000).toFixed(views % 1000 === 0 ? 0 : 1)}K`;
  }
  return String(views);
};

const dayNames = ["יום א׳", "יום ב׳", "יום ג׳", "יום ד׳", "יום ה׳", "יום ו׳", "שבת"];
export const dayName = (day: number) => dayNames[day] ?? "";

// Owners type numbers every which way (050-1234567, +972 50..., 972...);
// wa.me only accepts the bare international form.
const toInternational = (phone: string): string => {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) return digits.slice(2);
  if (digits.startsWith("0")) return `972${digits.slice(1)}`;
  return digits;
};

export const isValidPhone = (phone: string): boolean => {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15;
};

// Every chat opened from the app starts by telling the business where the
// customer came from.
const WHATSAPP_GREETING = "שלום, הגעתי דרך אפליקציית מרחב 90";

export const whatsappLink = (phone: string, text?: string) =>
  `https://wa.me/${toInternational(phone)}?text=${encodeURIComponent(text ? `${WHATSAPP_GREETING}. ${text}` : WHATSAPP_GREETING)}`;

export const telLink = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("972") ? `tel:+${digits}` : `tel:${digits}`;
};

// Navigates to the pin the owner placed - a street name alone, without the
// settlement, sends Waze to the wrong town.
export const wazeLink = ({ lat, lng }: { lat: number; lng: number }) =>
  `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`;
