import clsx from "clsx";

// A short row of options shown side by side, where one is always picked.
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-2xl bg-border/60 p-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={clsx(
            "min-h-10 flex-1 rounded-xl px-2 text-sm font-bold transition-colors",
            value === o.id ? "bg-surface text-ink shadow-soft" : "text-muted"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={clsx(
        "min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors",
        on ? "border-action bg-action text-white" : "border-border bg-surface text-ink hover:border-spring"
      )}
    >
      {children}
    </button>
  );
}
