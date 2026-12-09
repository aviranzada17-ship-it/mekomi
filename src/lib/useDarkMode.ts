import { useEffect, useState } from "react";

const KEY = "bp_dark_mode_v1";

function loadInitial(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function useDarkMode(): [boolean, () => void] {
  const [dark, setDark] = useState(() => loadInitial());

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem(KEY, dark ? "1" : "0");
  }, [dark]);

  return [dark, () => setDark((d) => !d)];
}
