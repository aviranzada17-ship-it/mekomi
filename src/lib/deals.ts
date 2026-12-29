import type { Business } from "../types";

export const hasActiveOffer = (b: Pick<Business, "offerText" | "offerExpiresAt">): boolean =>
  !!b.offerText && (!b.offerExpiresAt || new Date(b.offerExpiresAt) > new Date());

export const hasLoyaltyCard = (b: Pick<Business, "loyaltyGoal" | "loyaltyReward">): boolean =>
  !!b.loyaltyGoal && !!b.loyaltyReward;
