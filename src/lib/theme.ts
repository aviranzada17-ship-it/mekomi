export type CoverKey = "coral" | "gold" | "plum" | "success";

const gradients: Record<CoverKey, string> = {
  coral: "linear-gradient(135deg, #C46D51 0%, #D5B983 100%)",
  gold: "linear-gradient(135deg, #D5B983 0%, #D68A6F 100%)",
  plum: "linear-gradient(135deg, #1B2A1C 0%, #2C3E2D 100%)",
  success: "linear-gradient(135deg, #4F7A52 0%, #D5B983 100%)",
};

export const coverGradient = (key: string): string =>
  gradients[(key as CoverKey) in gradients ? (key as CoverKey) : "coral"] ?? gradients.coral;

export const heroGradient =
  "linear-gradient(160deg, #1B2A1C 0%, #2C3E2D 35%, #C46D51 75%, #D5B983 100%)";

export const heroOverlayGradient =
  "linear-gradient(180deg, rgba(10,14,11,0.55) 0%, rgba(10,14,11,0.25) 40%, rgba(10,14,11,0.35) 75%, rgba(10,14,11,0.6) 100%)";
