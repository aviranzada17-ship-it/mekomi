export function ShareButton({ text, tone = "light" }: { text: string; tone?: "light" | "dark" }) {
  const share = () => {
    const url = `${window.location.origin}${window.location.pathname}`;
    const message = `${text}\n${url}`;
    if (navigator.share) {
      navigator.share({ title: text, url }).catch(() => {
        window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank");
      });
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank");
    }
  };

  return (
    <button
      onClick={share}
      className={
        tone === "dark"
          ? "flex items-center gap-1 rounded-full bg-black/30 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm"
          : "flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-bold text-ink shadow-soft"
      }
    >
      📤 שיתוף
    </button>
  );
}
