import type { Business } from "../types";
import { imageForCategory } from "./categoryImages";

export function isVideoUrl(url: string) {
  return /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url);
}

// The still image that represents a business in cards, popups and stories: its
// own first photo when there is one (a video can't be shown in an <img>),
// otherwise the generic picture of its category.
export const coverImage = (business: Pick<Business, "photoUrls" | "categoryId">): string =>
  business.photoUrls?.find((url) => !isVideoUrl(url)) ?? imageForCategory(business.categoryId);
