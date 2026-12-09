import { Link, useLocation, type Location } from "react-router-dom";
import clsx from "clsx";

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.3 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

function StoreIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.3 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 10 5 4h14l1 6" />
      <path d="M4 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" />
      <path d="M5 10v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9" />
      <path d="M10 20v-5h4v5" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.4" />
    </svg>
  );
}

function BuildingIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.3 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="3" width="10" height="18" rx="1" />
      <path d="M15 8h4v13h-4" />
      <path d="M8 7h.01M12 7h.01M8 11h.01M12 11h.01M8 15h.01M12 15h.01" />
    </svg>
  );
}

function UserIcon({ active }: { active: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.3 : 1.8} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="3.4" />
      <path d="M5 20c1.4-3.6 4.2-5.5 7-5.5s5.6 1.9 7 5.5" />
    </svg>
  );
}

const items = [
  { to: "/", label: "בית", Icon: HomeIcon, match: (loc: Location) => loc.pathname === "/" },
  {
    to: "/search",
    label: "עסקים",
    Icon: StoreIcon,
    match: (loc: Location) => loc.pathname === "/search" && new URLSearchParams(loc.search).get("view") !== "realestate",
  },
  { to: "/map", label: "מסביבי", emphasized: true, match: (loc: Location) => loc.pathname.startsWith("/map") },
  {
    to: "/search?view=realestate",
    label: "דירות",
    Icon: BuildingIcon,
    match: (loc: Location) => loc.pathname === "/search" && new URLSearchParams(loc.search).get("view") === "realestate",
  },
  { to: "/account", label: "אזור אישי", Icon: UserIcon, match: (loc: Location) => loc.pathname.startsWith("/account") },
];

export function BottomNav() {
  const location = useLocation();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 shadow-[0_-4px_20px_rgba(30,34,32,0.06)] backdrop-blur-md">
      <div className="mx-auto flex max-w-md items-stretch justify-between px-2 pb-[env(safe-area-inset-bottom)] md:max-w-lg md:px-6">
        {items.map((item) => {
          const active = item.match(location);

          if (item.emphasized) {
            return (
              <Link key={item.to} to={item.to} className="relative flex flex-1 flex-col items-center">
                <span
                  className={clsx(
                    "-mt-6 flex h-13 w-13 items-center justify-center rounded-full text-white shadow-float ring-4 ring-bg transition-transform",
                    active ? "scale-105" : ""
                  )}
                  style={{ background: "linear-gradient(135deg,#C46D51,#2C3E2D)", height: "3.25rem", width: "3.25rem" }}
                >
                  <PinIcon />
                </span>
                <span className={clsx("mt-1 text-[11px] font-bold", active ? "text-coral" : "text-muted")}>
                  {item.label}
                </span>
              </Link>
            );
          }

          const Icon = item.Icon!;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={clsx(
                "flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition-colors",
                active ? "text-coral" : "text-muted"
              )}
            >
              <Icon active={active} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
