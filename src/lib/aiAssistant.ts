import type { Business } from "../types";
import { isOpenNow } from "../data/businesses";
import { dayName } from "./format";

export interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
}

/**
 * Demo business-growth assistant — canned, keyword-based replies.
 * Swap `respond` for a real model call later; the chat UI itself won't need to change.
 */
export function respond(business: Business, message: string): string {
  const m = message.toLowerCase();

  if (m.includes("תמונ") || m.includes("גלריה")) {
    return `כדאי להוסיף עוד תמונות איכותיות לדף של ${business.name} - עסקים עם 5+ תמונות מקבלים בממוצע הרבה יותר צפיות וקליקים על "התקשרו".`;
  }
  if (m.includes("מחיר") || m.includes("תמחור")) {
    return "אני ממליץ לבדוק את טווח המחירים של עסקים דומים באזור, ולהציג מבצע קטן לזמן מוגבל - זה מעלה משמעותית את שיעור ההמרה מצפיה להזמנה.";
  }
  if (m.includes("חשיפה") || m.includes("פרסום") || m.includes("לקוחות חדשים")) {
    return "כדי להגדיל חשיפה: שתפו את הדף שלכם בקבוצות הוואטסאפ של היישוב, ושקלו לעבור למנוי פרימיום - הוא מעניק מיקום מובלט ומקום בקרוסלת העסקים המומלצים בעמוד הבית.";
  }
  if (m.includes("ביקור") || m.includes("דירוג")) {
    return "בקשו מלקוחות מרוצים להשאיר ביקורת מיד אחרי השירות או הרכישה - הכי יעיל לשלוח להם קישור ישיר דרך וואטסאפ תוך כמה שעות מהביקור.";
  }
  if (m.includes("תיאור") || m.includes("טקסט")) {
    return "תיאור טוב עונה על שלוש שאלות בשתי-שלוש שורות: מה אתם מציעים, למי זה מתאים, ומה מייחד אתכם מהמתחרים. אפשר גם לבקש ממני לנסח גרסה חדשה.";
  }
  if (m.includes("שעות") || m.includes("פתיחה") || m.includes("סגור")) {
    return "חשוב לשמור על שעות פתיחה מדויקות ומעודכנות - זה הדבר הראשון שלקוחות בודקים, ותג \"פתוח עכשיו\" מגדיל משמעותית את הסיכוי לקליק.";
  }

  return `כמה טיפים מהירים לקידום ${business.name}: עדכנו תמונות טריות, ענו מהר להודעות וואטסאפ, ובקשו ביקורות מלקוחות מרוצים. אפשר לשאול אותי גם על תמחור, תיאור או חשיפה.`;
}

/**
 * Demo customer-facing FAQ bot shown on a business page — answers from the
 * business's own data only (hours, address, phone). Not connected to a live model.
 */
export function respondToCustomer(business: Business, message: string): string {
  const m = message.toLowerCase();

  if (m.includes("פתוח") || m.includes("שעות") || m.includes("סגור")) {
    const open = isOpenNow(business);
    const today = new Date().getDay();
    const todayHours = business.openingHours.find((h) => h.day === today);
    if (!todayHours) return `${business.name} סגור היום (${dayName(today)}).`;
    return `${business.name} ${open ? "פתוח עכשיו" : "סגור כרגע"} - היום (${dayName(today)}) השעות הן ${todayHours.open}-${todayHours.close}.`;
  }
  if (m.includes("כתובת") || m.includes("איפה") || m.includes("מיקום") || m.includes("נווט")) {
    return `הכתובת היא ${business.address}. אפשר ללחוץ על כפתור "ניווט" בראש הדף כדי לנווט ישירות עם Waze.`;
  }
  if (m.includes("חני")) {
    return "אין לי מידע מדויק על חניה - הכי בטוח להתקשר לעסק ולשאול לפני ההגעה.";
  }
  if (m.includes("טלפון") || m.includes("להתקשר") || m.includes("וואטסאפ")) {
    return `אפשר להתקשר ל-${business.phone} או לשלוח הודעת וואטסאפ דרך כפתור "וואטסאפ" בראש הדף.`;
  }
  if (m.includes("מחיר") || m.includes("עולה") || m.includes("כמה עולה")) {
    if (business.menu?.length) return `המחירים בתפריט נעים בין ${Math.min(...business.menu.map((i) => i.price))}-${Math.max(...business.menu.map((i) => i.price))} ₪.`;
    if (business.services?.length) return `המחירים לשירותים נעים בין ${Math.min(...business.services.map((i) => i.price))}-${Math.max(...business.services.map((i) => i.price))} ₪.`;
    if (business.products?.length) return `המחירים למוצרים נעים בין ${Math.min(...business.products.map((i) => i.price))}-${Math.max(...business.products.map((i) => i.price))} ₪.`;
    return "המחיר תלוי במוצר/שירות הספציפי - הכי מהיר לשאול בוואטסאפ או בטלפון.";
  }
  if (m.includes("תור") || m.includes("הזמנה") || m.includes("להזמין")) {
    return 'אפשר לקבוע תור/הזמנה ישירות מהדף הזה - גללו למעלה ללשונית המתאימה ובחרו את מה שמעניין אתכם.';
  }

  return `שאלו אותי על שעות פתיחה, כתובת, מחירים או איך ליצור קשר עם ${business.name} - אני אענה לפי הפרטים שבדף.`;
}

export function proactiveTips(business: Business): string[] {
  const tips: string[] = [];
  if ((business.photoUrls?.length ?? 0) < 3) tips.push("הוסיפו עוד תמונות לגלריה - זה מעלה אמון וקליקים.");
  if (business.reviewCount === 0) tips.push("עדיין אין ביקורות - שלחו ללקוחות קישור לדף וכתבו להם מה תרצו שידגישו.");
  if (!business.isPremium) tips.push("שקלו מנוי פרימיום כדי להופיע בקרוסלת העסקים המומלצים בעמוד הבית.");
  if (business.description.length < 80) tips.push("התיאור המלא קצר - תיאור עשיר יותר עוזר ללקוחות להבין מה אתם מציעים.");
  if (tips.length === 0) tips.push("הדף שלכם נראה מצוין! המשיכו לעדכן תמונות ולענות מהר להודעות.");
  return tips;
}
