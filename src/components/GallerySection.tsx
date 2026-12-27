import hills from "../assets/images/stock/hills.webp";
import winery from "../assets/images/stock/winery.webp";
import cabin from "../assets/images/stock/cabin.webp";
import cafe from "../assets/images/stock/cafe.webp";

const photos = [
  { src: hills, caption: "הנוף מבית שאן אל עמק הירדן" },
  { src: winery, caption: "מטעי התמרים של הבקעה" },
  { src: cabin, caption: "בין הבריכות והמעיינות, עמק המעיינות" },
  { src: cafe, caption: "בקרים שקטים לאורך כביש 90" },
];

export function GallerySection() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-4">
        <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-coral">
          <span>📷</span>
          גלריה
        </div>
        <h2 className="font-display text-xl font-bold text-ink">הנופים של הבקעה והעמקים</h2>
        <p className="mt-1 text-sm text-muted">האזור שלנו, כמו שהוא - תמרים, מעיינות ונהר הירדן.</p>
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
      <p className="mt-2 text-[10px] text-muted">
        תמונות: ויקימדיה קומונס (Grauesel, Avishai Teicher, Baruch Niv - Pikiwiki Israel), ברישיון CC BY
      </p>
    </section>
  );
}
