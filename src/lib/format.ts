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

export const whatsappLink = (phone: string, text?: string) =>
  `https://wa.me/${phone}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const telLink = (phone: string) => `tel:${phone.replace(/\D/g, "")}`;

export const wazeLink = (address: string) =>
  `https://waze.com/ul?q=${encodeURIComponent(address)}&navigate=yes`;
