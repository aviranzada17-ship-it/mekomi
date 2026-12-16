import type { ReactNode } from "react";
import clsx from "clsx";

export function Badge({
  children,
  tone = "default",
  icon,
}: {
  children: ReactNode;
  tone?: "success" | "muted" | "coral" | "default" | "dark" | "gold";
  icon?: ReactNode;
}) {
  const tones: Record<string, string> = {
    success: "bg-success/15 text-success",
    muted: "bg-black/5 text-ink/70",
    coral: "bg-coral/15 text-coral",
    default: "bg-surface text-ink",
    dark: "bg-black/45 text-white backdrop-blur-sm",
    gold: "bg-gold text-ink",
  };
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
        tones[tone]
      )}
    >
      {icon}
      {children}
    </span>
  );
}
