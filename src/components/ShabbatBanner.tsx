import { useShabbatMode } from "../lib/useShabbatMode";

export function ShabbatBanner() {
  const shabbat = useShabbatMode();
  if (!shabbat) return null;

  return (
    <div className="bg-plum-dark px-4 py-2 text-center text-xs font-semibold text-white">
      🕯️ שבת שלום! האפליקציה במצב מנוחה - הזמנות ותשלומים חוזרים במוצאי שבת. גלישה ועיון עדיין פתוחים.
    </div>
  );
}
