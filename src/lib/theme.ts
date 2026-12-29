export type CoverKey = "coral" | "gold" | "plum" | "success";

// The keys are stored in the database (businesses.cover_color), so they keep
// their original names even though the colours behind them have changed.
const gradients: Record<CoverKey, string> = {
  coral: "linear-gradient(135deg, var(--color-action), var(--color-spring-light))",
  gold: "linear-gradient(135deg, var(--color-gold), #F0CD85)",
  plum: "linear-gradient(135deg, var(--color-palm-deep), var(--color-palm))",
  success: "linear-gradient(135deg, var(--color-palm), var(--color-spring-light))",
};

export const coverGradient = (key: string): string => gradients[key as CoverKey] ?? gradients.coral;
