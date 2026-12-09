import { useEffect, useState } from "react";
import { isShabbatNow } from "./shabbat";

export function useShabbatMode(): boolean {
  const [active, setActive] = useState(() => isShabbatNow());

  useEffect(() => {
    const id = setInterval(() => setActive(isShabbatNow()), 60_000);
    return () => clearInterval(id);
  }, []);

  return active;
}
