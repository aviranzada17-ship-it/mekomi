// Simple heuristic (not real halachic zmanim): Friday 15:00 through Saturday 20:00 local time.
// Good enough to demonstrate a culturally-aware "quiet mode" without wiring a zmanim API.
export function isShabbatNow(date: Date = new Date()): boolean {
  const day = date.getDay(); // 0=Sunday .. 6=Saturday
  const hour = date.getHours();
  if (day === 5) return hour >= 15; // Friday afternoon onward
  if (day === 6) return hour < 20; // Saturday until the evening
  return false;
}
