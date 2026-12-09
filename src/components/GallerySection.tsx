import hills from "../assets/images/stock/hills.webp";
import winery from "../assets/images/stock/winery.webp";
import cabin from "../assets/images/stock/cabin.webp";
import cafe from "../assets/images/stock/cafe.webp";

const photos = [
  { src: hills, caption: "הגבעות והטרסות של שילה" },
  { src: winery, caption: "כרמי היין של גוש שילה" },
  { src: cabin, caption: "בין הזיתים, שבות רחל" },
  { src: cafe, caption: "בקרים שקטים בעופרה" },
];

export function GallerySection() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-4">
        <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-coral">
          <span>📷</span>
          גלריה
        </div>
        <h2 className="font-display text-xl font-bold text-ink">הנופים של השומרון</h2>
        <p className="mt-1 text-sm text-muted">האזור שלנו, כמו שהוא - גבעות, כרמים וזיתים.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map((p, i) => (
          <div key={i} className="group relative h-36 overflow-hidden rounded-[18px] sm:h-44">
            <img
              src={p.src}
              alt={p.caption}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/0 to-black/0" />
            <div className="absolute bottom-2 right-2 left-2 text-xs font-semibold text-white drop-shadow">
              {p.caption}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
