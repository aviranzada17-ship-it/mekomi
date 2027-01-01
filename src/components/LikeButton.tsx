import { useUser } from "../context/UserContext";
import clsx from "clsx";

export function LikeButton({
  businessId,
  likeCount,
  size = "md",
  tone = "photo",
}: {
  businessId: string;
  likeCount: number;
  size?: "sm" | "md";
  /** "photo" floats on a picture, "page" sits on the page itself */
  tone?: "photo" | "page";
}) {
  const { isLiked, toggleLike } = useUser();
  const liked = isLiked(businessId);

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        toggleLike(businessId);
      }}
      title={liked ? "הסרת לייק" : "אהבתי! (+5 נקודות)"}
      className={clsx(
        "tap flex items-center gap-1 rounded-full font-semibold transition-colors",
        size === "sm" ? "px-2.5 py-1.5 text-xs" : "px-3 py-1.5 text-sm",
        liked ? "bg-action text-white" : tone === "page" ? "bg-surface text-ink shadow-soft" : "bg-black/35 text-white backdrop-blur-sm hover:bg-black/50"
      )}
    >
      <span>{liked ? "❤️" : "🤍"}</span>
      {likeCount}
    </button>
  );
}
