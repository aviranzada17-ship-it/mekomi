import { useId, useState } from "react";
import clsx from "clsx";
import { REGIONS, REGION_PREFIX, settlementById, settlements } from "../data/settlements";

interface Option {
  id: string;
  label: string;
  region?: string;
}

// People write the same name with and without quotes, dashes or "קיבוץ".
const normalize = (text: string) =>
  text
    .replace(/["'׳״`().]/g, "")
    .replace(/[-־]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(קיבוץ|מושב|מושבה)\s+/, "");

// Names that start with the typed text first, then a later word, then anywhere.
const rank = (label: string, typed: string) => {
  const name = normalize(label);
  if (name.startsWith(typed)) return 0;
  if (name.includes(` ${typed}`)) return 1;
  if (name.includes(typed)) return 2;
  return typed.split(" ").every((word) => name.includes(word)) ? 3 : -1;
};

/**
 * A text field for choosing a settlement: type a few letters, or open it and
 * pick from the list. `value` is a settlement id, "region:<name>" or "".
 */
export function SettlementPicker({
  value,
  onChange,
  allLabel,
  withRegions = false,
  otherName,
  onOther,
  placeholder = "כתבו שם יישוב",
  disabled = false,
  className,
  inputClassName = "input",
}: {
  value: string;
  onChange: (value: string) => void;
  /** Set in filters: the label of the "no filter" choice. */
  allLabel?: string;
  withRegions?: boolean;
  /** The name shown when a settlement outside the list was entered. */
  otherName?: string;
  /** Set where a settlement that isn't on the list may be entered. */
  onOther?: (name: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  // null = showing the current choice; a string = the person is typing
  const [typed, setTyped] = useState<string | null>(null);
  const [active, setActive] = useState(-1);

  const currentLabel = value.startsWith(REGION_PREFIX)
    ? `כל ${value.slice(REGION_PREFIX.length)}`
    : settlementById(value)?.name ?? otherName ?? "";

  const all: Option[] = REGIONS.flatMap((region) => [
    ...(withRegions ? [{ id: REGION_PREFIX + region, label: `כל ${region}`, region }] : []),
    ...settlements.filter((s) => s.region === region).map((s) => ({ id: s.id, label: s.name, region })),
  ]);

  const query = normalize(typed ?? "");
  const matches = query
    ? all
        .map((option) => ({ option, score: rank(option.label, query) }))
        .filter((m) => m.score >= 0)
        .sort((a, b) => a.score - b.score)
        .map((m) => m.option)
    : allLabel
      ? [{ id: "", label: allLabel }, ...all]
      : all;
  const exact = query ? matches.find((m) => normalize(m.label) === query) : undefined;
  const canAddOther = !!onOther && query.length >= 2 && !exact;

  const close = () => {
    setOpen(false);
    setTyped(null);
    setActive(-1);
  };

  const pick = (option: Option) => {
    onChange(option.id);
    close();
  };

  const addOther = () => {
    onOther?.(typed!.trim());
    close();
  };

  // Leaving the field keeps what was clearly meant: a full name, the only
  // match, or an empty field. Anything else returns to the previous choice.
  const handleBlur = () => {
    if (typed !== null) {
      const only = exact ?? (matches.length === 1 && query ? matches[0] : undefined);
      if (!query) onChange("");
      else if (only) onChange(only.id);
      else if (canAddOther && matches.length === 0) onOther?.(typed.trim());
    }
    close();
  };

  const move = (step: number) => {
    const count = matches.length + (canAddOther ? 1 : 0);
    if (!count) return;
    const next = !open ? 0 : (active + step + count) % count;
    setOpen(true);
    setActive(next);
    requestAnimationFrame(() => document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" }));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      move(e.key === "ArrowDown" ? 1 : active < 0 ? 0 : -1);
    } else if (e.key === "Enter" && open && (active >= 0 || query)) {
      e.preventDefault();
      const chosen = active >= 0 ? matches[active] : matches[0];
      if (chosen) pick(chosen);
      else if (canAddOther) addOther();
    } else if (e.key === "Escape" && open) {
      e.stopPropagation();
      close();
    }
  };

  const optionClass = (index: number) =>
    clsx("cursor-pointer px-4 py-2.5 text-sm text-ink", active === index ? "bg-spring/15" : "hover:bg-bg");

  return (
    <div className={clsx("relative", className)}>
      <input
        type="text"
        role="combobox"
        aria-label="יישוב"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        disabled={disabled}
        value={typed ?? currentLabel}
        placeholder={placeholder}
        onFocus={(e) => {
          setOpen(true);
          e.target.select();
        }}
        onClick={() => setOpen(true)}
        onChange={(e) => {
          setTyped(e.target.value);
          setActive(-1);
          setOpen(true);
        }}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        className={clsx(inputClassName, "disabled:opacity-50")}
      />

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="יישובים"
          // keep the focus in the field, so a tap is handled before the blur
          onMouseDown={(e) => e.preventDefault()}
          // and keep a surrounding <label> from re-opening the list
          onClick={(e) => e.preventDefault()}
          className="absolute inset-x-0 top-full z-50 mt-1.5 max-h-64 min-w-52 overflow-y-auto overscroll-contain rounded-2xl border border-border bg-surface py-1.5 text-right font-normal shadow-float"
        >
          {matches.map((option, i) => {
            const startsRegion = !query && option.region && matches[i - 1]?.region !== option.region;
            return (
              <li key={option.id || "all"} role="presentation">
                {startsRegion && (
                  <div className="px-4 pb-1 pt-3 text-xs font-bold text-spring" aria-hidden="true">{option.region}</div>
                )}
                <div
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={option.id === value}
                  onClick={() => pick(option)}
                  className={clsx(optionClass(i), option.id === value && "font-bold", "flex justify-between gap-3")}
                >
                  <span>{option.label}</span>
                  {query && option.region && !option.id.startsWith(REGION_PREFIX) && (
                    <span className="text-xs text-muted">{option.region}</span>
                  )}
                </div>
              </li>
            );
          })}
          {canAddOther && (
            <li
              id={`${listId}-${matches.length}`}
              role="option"
              aria-selected={false}
              onClick={addOther}
              className={clsx(optionClass(matches.length), "font-bold text-spring")}
            >
              הוספת "{typed!.trim()}" כיישוב שלי
            </li>
          )}
          {matches.length === 0 && !canAddOther && (
            <li role="presentation" className="px-4 py-2.5 text-sm text-muted">
              אין יישוב כזה ברשימה. נסו לכתוב רק את תחילת השם.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
