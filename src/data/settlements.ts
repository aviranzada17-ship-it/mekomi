import type { Business, Settlement } from "../types";

export const settlements: Settlement[] = [
  { id: "shilo", name: "שילה", region: "גוש שילה", lat: 32.0558, lng: 35.2886 },
  { id: "eli", name: "עלי", region: "גוש שילה", lat: 32.0683, lng: 35.2908 },
  { id: "maale-levona", name: "מעלה לבונה", region: "גוש שילה", lat: 32.0419, lng: 35.3144 },
  { id: "shvut-rachel", name: "שבות רחל", region: "גוש שילה", lat: 32.0650, lng: 35.3010 },
  { id: "alon-moreh", name: "אלון מורה", region: "גוש שילה", lat: 32.2399, lng: 35.3878 },
  { id: "esh-kodesh", name: "אש קודש", region: "גוש שילה", lat: 32.0608, lng: 35.2975 },
  { id: "adei-ad", name: "עדי עד", region: "גוש שילה", lat: 32.0292, lng: 35.3283 },
  { id: "ofra", name: "עופרה", region: "מטה בנימין", lat: 31.9586, lng: 35.2719 },
  { id: "beit-el", name: "בית אל", region: "מטה בנימין", lat: 31.9398, lng: 35.2168 },
  { id: "psagot", name: "פסגות", region: "מטה בנימין", lat: 31.9064, lng: 35.2347 },
  { id: "rimonim", name: "רימונים", region: "מטה בנימין", lat: 31.9897, lng: 35.3511 },
  { id: "kochav-hashachar", name: "כוכב השחר", region: "מטה בנימין", lat: 31.9928, lng: 35.3817 },
  { id: "maale-mikhmash", name: "מעלה מכמש", region: "מטה בנימין", lat: 31.8716, lng: 35.3222 },
  { id: "talmon", name: "טלמון", region: "מטה בנימין", lat: 31.9270, lng: 35.1584 },
  { id: "dolev", name: "דולב", region: "מטה בנימין", lat: 31.9494, lng: 35.1397 },
  { id: "nachliel", name: "נחליאל", region: "מטה בנימין", lat: 31.9509, lng: 35.1719 },
  { id: "halamish", name: "נווה צוף (חלמיש)", region: "מטה בנימין", lat: 31.9697, lng: 35.1397 },
  { id: "kfar-adumim", name: "כפר אדומים", region: "מטה בנימין", lat: 31.8114, lng: 35.3822 },
  { id: "anatot", name: "ענתות", region: "מטה בנימין", lat: 31.8126, lng: 35.2614 },
  { id: "almon", name: "אלמון", region: "מטה בנימין", lat: 31.8168, lng: 35.2706 },
  { id: "geva-binyamin", name: "גבע בנימין (עדם)", region: "מטה בנימין", lat: 31.8360, lng: 35.2560 },
  { id: "kochav-yaakov", name: "כוכב יעקב", region: "מטה בנימין", lat: 31.8763, lng: 35.2552 },
  { id: "nili", name: "נילי", region: "מטה בנימין", lat: 31.9272, lng: 35.0742 },
  { id: "ateret", name: "עתרת", region: "מטה בנימין", lat: 31.9663, lng: 35.1844 },
  { id: "amichai", name: "עמיחי", region: "מטה בנימין", lat: 32.0586, lng: 35.2314 },
  { id: "migron", name: "מגרון", region: "מטה בנימין", lat: 31.8818, lng: 35.2662 },
  { id: "givat-harel", name: "גבעת הראל", region: "מטה בנימין", lat: 31.9373, lng: 35.1699 },
  { id: "givat-haroeh", name: "גבעת הרואה", region: "מטה בנימין", lat: 31.9336, lng: 35.1632 },
  { id: "maale-shlomo", name: "מעלה שלמה", region: "מטה בנימין", lat: 31.9276, lng: 35.1489 },
  { id: "haresha", name: "חרשה", region: "מטה בנימין", lat: 31.9134, lng: 35.1215 },
  { id: "beit-horon", name: "בית חורון", region: "מטה בנימין", lat: 31.8697, lng: 35.1319 },
];

export const settlementById = (id: string) =>
  settlements.find((s) => s.id === id);

export const OTHER_SETTLEMENT_ID = "other";

// A business can be in a settlement outside our fixed list (settlementName is
// set when that happens) - this is the name to show for it either way.
export const settlementLabel = (business: Pick<Business, "settlementId" | "settlementName">) =>
  settlementById(business.settlementId)?.name ?? business.settlementName ?? "";
