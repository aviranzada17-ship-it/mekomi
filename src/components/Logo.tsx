// The "90" is set as an Israeli road sign: green plate, white inner line.
export function Logo() {
  return (
    <span className="inline-flex items-center gap-1.5 font-display text-lg font-bold leading-none text-ink">
      מרחב
      <span className="road-sign rounded-md px-1.5 py-1 text-base leading-none">90</span>
    </span>
  );
}
