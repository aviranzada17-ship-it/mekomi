import type { Business, Settlement } from "../types";

export const settlements: Settlement[] = [
  { id: "argaman", name: "ארגמן", region: "בקעת הירדן", lat: 32.1725, lng: 35.5220 },
  { id: "bikaot", name: "בקעות", region: "בקעת הירדן", lat: 32.2431, lng: 35.4548 },
  { id: "gitit", name: "גיתית", region: "בקעת הירדן", lat: 32.1028, lng: 35.3943 },
  { id: "gilgal", name: "גלגל", region: "בקעת הירדן", lat: 31.9998, lng: 35.4446 },
  { id: "hemdat", name: "חמדת", region: "בקעת הירדן", lat: 32.2527, lng: 35.5280 },
  { id: "hamra", name: "חמרה", region: "בקעת הירדן", lat: 32.1989, lng: 35.4358 },
  { id: "yitav", name: "ייט\"ב", region: "בקעת הירדן", lat: 31.9487, lng: 35.4221 },
  { id: "yafit", name: "יפית", region: "בקעת הירדן", lat: 32.0638, lng: 35.4750 },
  { id: "mevoot-yericho", name: "מבואות יריחו", region: "בקעת הירדן", lat: 31.9079, lng: 35.4170 },
  { id: "mehola", name: "מחולה", region: "בקעת הירדן", lat: 32.3652, lng: 35.5150 },
  { id: "mechora", name: "מכורה", region: "בקעת הירדן", lat: 32.1606, lng: 35.4222 },
  { id: "masua", name: "משואה", region: "בקעת הירדן", lat: 32.1134, lng: 35.4924 },
  { id: "maskiot", name: "משכיות", region: "בקעת הירדן", lat: 32.3174, lng: 35.5022 },
  { id: "naama", name: "נעמ\"ה", region: "בקעת הירדן", lat: 31.9067, lng: 35.4673 },
  { id: "naaran", name: "נערן", region: "בקעת הירדן", lat: 31.9672, lng: 35.4560 },
  { id: "netiv-hagdud", name: "נתיב הגדוד", region: "בקעת הירדן", lat: 31.9889, lng: 35.4445 },
  { id: "petzael", name: "פצאל", region: "בקעת הירדן", lat: 32.0441, lng: 35.4492 },
  { id: "roi", name: "רועי", region: "בקעת הירדן", lat: 32.2483, lng: 35.4832 },
  { id: "rotem", name: "רותם", region: "בקעת הירדן", lat: 32.3366, lng: 35.5184 },
  { id: "shadmot-mehola", name: "שדמות מחולה", region: "בקעת הירדן", lat: 32.3440, lng: 35.5363 },
  { id: "tomer", name: "תומר", region: "בקעת הירדן", lat: 32.0169, lng: 35.4421 },
  { id: "beit-yosef", name: "בית יוסף", region: "עמק בית שאן והמעיינות", lat: 32.5592, lng: 35.5511 },
  { id: "gesher", name: "גשר", region: "עמק בית שאן והמעיינות", lat: 32.6206, lng: 35.5512 },
  { id: "hamadia", name: "חמדיה", region: "עמק בית שאן והמעיינות", lat: 32.5204, lng: 35.5199 },
  { id: "tirat-tzvi", name: "טירת צבי", region: "עמק בית שאן והמעיינות", lat: 32.4209, lng: 35.5289 },
  { id: "yardena", name: "ירדנה", region: "עמק בית שאן והמעיינות", lat: 32.5653, lng: 35.5647 },
  { id: "kfar-ruppin", name: "כפר רופין", region: "עמק בית שאן והמעיינות", lat: 32.4573, lng: 35.5568 },
  { id: "meital", name: "מיטל", region: "עמק בית שאן והמעיינות", lat: 32.4387, lng: 35.4134 },
  { id: "merav", name: "מירב", region: "עמק בית שאן והמעיינות", lat: 32.4528, lng: 35.4220 },
  { id: "menachemia", name: "מנחמיה", region: "עמק בית שאן והמעיינות", lat: 32.6660, lng: 35.5551 },
  { id: "mesilot", name: "מסילות", region: "עמק בית שאן והמעיינות", lat: 32.4956, lng: 35.4742 },
  { id: "maoz-chaim", name: "מעוז חיים", region: "עמק בית שאן והמעיינות", lat: 32.4930, lng: 35.5508 },
  { id: "maale-gilboa", name: "מעלה גלבוע", region: "עמק בית שאן והמעיינות", lat: 32.4765, lng: 35.4189 },
  { id: "neve-ur", name: "נווה אור", region: "עמק בית שאן והמעיינות", lat: 32.5886, lng: 35.5533 },
  { id: "neve-eitan", name: "נווה איתן", region: "עמק בית שאן והמעיינות", lat: 32.4920, lng: 35.5319 },
  { id: "nir-david", name: "ניר דוד", region: "עמק בית שאן והמעיינות", lat: 32.5046, lng: 35.4555 },
  { id: "ein-hanatziv", name: "עין הנצי\"ב", region: "עמק בית שאן והמעיינות", lat: 32.4704, lng: 35.5015 },
  { id: "revaya", name: "רוויה", region: "עמק בית שאן והמעיינות", lat: 32.4487, lng: 35.4733 },
  { id: "rehov", name: "רחוב", region: "עמק בית שאן והמעיינות", lat: 32.4507, lng: 35.4898 },
  { id: "reshafim", name: "רשפים", region: "עמק בית שאן והמעיינות", lat: 32.4816, lng: 35.4770 },
  { id: "sde-eliyahu", name: "שדה אליהו", region: "עמק בית שאן והמעיינות", lat: 32.4404, lng: 35.5138 },
  { id: "sde-nachum", name: "שדה נחום", region: "עמק בית שאן והמעיינות", lat: 32.5269, lng: 35.4808 },
  { id: "sde-trumot", name: "שדי תרומות", region: "עמק בית שאן והמעיינות", lat: 32.4401, lng: 35.4860 },
  { id: "shluchot", name: "שלוחות", region: "עמק בית שאן והמעיינות", lat: 32.4704, lng: 35.4808 },
  { id: "tel-teomim", name: "תל תאומים", region: "עמק בית שאן והמעיינות", lat: 32.4427, lng: 35.4954 },
  { id: "beit-shean", name: "בית שאן", region: "עמק בית שאן והמעיינות", lat: 32.4973, lng: 35.4978 },
  { id: "alumot", name: "אלומות", region: "עמק הירדן", lat: 32.7069, lng: 35.5464 },
  { id: "almagor", name: "אלמגור", region: "עמק הירדן", lat: 32.9121, lng: 35.6024 },
  { id: "afikim", name: "אפיקים", region: "עמק הירדן", lat: 32.6812, lng: 35.5780 },
  { id: "ashdot-yaakov-ichud", name: "אשדות יעקב איחוד", region: "עמק הירדן", lat: 32.6582, lng: 35.5803 },
  { id: "ashdot-yaakov-meuhad", name: "אשדות יעקב מאוחד", region: "עמק הירדן", lat: 32.6623, lng: 35.5824 },
  { id: "beit-zera", name: "בית זרע", region: "עמק הירדן", lat: 32.6889, lng: 35.5734 },
  { id: "ginosar", name: "גינוסר", region: "עמק הירדן", lat: 32.8475, lng: 35.5228 },
  { id: "degania-alef", name: "דגניה א'", region: "עמק הירדן", lat: 32.7080, lng: 35.5745 },
  { id: "degania-bet", name: "דגניה ב'", region: "עמק הירדן", lat: 32.7003, lng: 35.5751 },
  { id: "haon", name: "האון", region: "עמק הירדן", lat: 32.7247, lng: 35.6218 },
  { id: "hukok", name: "חוקוק", region: "עמק הירדן", lat: 32.8799, lng: 35.4958 },
  { id: "kinneret-moshava", name: "כנרת (מושבה)", region: "עמק הירדן", lat: 32.7225, lng: 35.5643 },
  { id: "masada", name: "מסדה", region: "עמק הירדן", lat: 32.6837, lng: 35.5983 },
  { id: "maagan", name: "מעגן", region: "עמק הירדן", lat: 32.7064, lng: 35.6002 },
  { id: "ein-gev", name: "עין גב", region: "עמק הירדן", lat: 32.7828, lng: 35.6396 },
  { id: "poriya-kfar-avoda", name: "פוריה כפר עבודה", region: "עמק הירדן", lat: 32.7195, lng: 35.5466 },
  { id: "poriya-neve-oved", name: "פוריה נווה עובד", region: "עמק הירדן", lat: 32.7442, lng: 35.5373 },
  { id: "poriya-illit", name: "פוריה עילית", region: "עמק הירדן", lat: 32.7305, lng: 35.5468 },
  { id: "kvutzat-kinneret", name: "קבוצת כנרת", region: "עמק הירדן", lat: 32.7134, lng: 35.5625 },
  { id: "ravid", name: "רביד", region: "עמק הירדן", lat: 32.8506, lng: 35.4627 },
  { id: "shaar-hagolan", name: "שער הגולן", region: "עמק הירדן", lat: 32.6869, lng: 35.6038 },
  { id: "tel-katzir", name: "תל קציר", region: "עמק הירדן", lat: 32.7050, lng: 35.6177 },
  { id: "tzemach", name: "צמח", region: "עמק הירדן", lat: 32.7049, lng: 35.5876 },
];

export const REGIONS: Settlement["region"][] = ["בקעת הירדן", "עמק בית שאן והמעיינות", "עמק הירדן"];

// Settlement filters can also hold a whole region, encoded as "region:<name>".
export const REGION_PREFIX = "region:";

export const matchesSettlementFilter = (settlementId: string, filter: string): boolean => {
  if (!filter) return true;
  if (filter.startsWith(REGION_PREFIX)) {
    return settlementById(settlementId)?.region === filter.slice(REGION_PREFIX.length);
  }
  return settlementId === filter;
};

export const settlementById = (id: string) =>
  settlements.find((s) => s.id === id);

export const OTHER_SETTLEMENT_ID = "other";

// The id stored for a settlement that was typed by hand.
export const customSettlementId = (name: string) =>
  `custom-${name.trim().toLowerCase().replace(/[^\u05D0-\u05EAa-z0-9\s]/g, "").replace(/\s+/g, "-") || "yishuv"}`;

// A business can be in a settlement outside our fixed list (settlementName is
// set when that happens) - this is the name to show for it either way.
export const settlementLabel = (business: Pick<Business, "settlementId" | "settlementName">) =>
  settlementById(business.settlementId)?.name ?? business.settlementName ?? "";
