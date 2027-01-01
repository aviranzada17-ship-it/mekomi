import { Link } from "react-router-dom";
import { GALLERY_CREDITS } from "../lib/photoCredits";
import palmAvenue from "../assets/images/region/date-palm-avenue.webp";
import springsPath from "../assets/images/region/springs-path.webp";
import sakhne from "../assets/images/region/sakhne.webp";
import jordanRiver from "../assets/images/region/jordan-river.webp";
import fishPond from "../assets/images/region/fish-pond.webp";
import ploughing from "../assets/images/region/ploughing.webp";

const photos = [
  { src: palmAvenue, caption: "שדרת דקלים בבקעת בית שאן" },
  { src: sakhne, caption: "הסחנה, גן השלושה" },
  { src: springsPath, caption: "בין התעלות של עמק המעיינות" },
  { src: jordanRiver, caption: "הירדן, ליד הכנרת" },
  { src: ploughing, caption: "חריש בשדות העמק" },
  { src: fishPond, caption: "בריכת דגים בעמק" },
];

export function GallerySection() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-8">
      <h2 className="font-display text-xl font-bold text-ink">הנופים שלנו</h2>
      <p className="mb-4 mt-1 text-sm text-muted">דקלים, מעיינות ושדות, מהבקעה ועד הכנרת.</p>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((p) => (
          <figure key={p.caption} className="relative h-36 overflow-hidden rounded-[18px] sm:h-52">
            <img src={p.src} alt="" loading="lazy" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/0 to-black/0" />
            <figcaption className="absolute bottom-2 left-3 right-3 text-xs font-semibold text-white sm:text-sm">
              {p.caption}
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-muted">
        צילומים מוויקישיתוף, הוקטנו ונחתכו:{" "}
        {GALLERY_CREDITS.map((c, i) => (
          <span key={c.sourceUrl} className="inline-block">
            {c.what}: <a href={c.sourceUrl} target="_blank" rel="noreferrer" className="underline">{c.author}</a>{" "}
            <bdi>(<a href={c.licenseUrl} target="_blank" rel="noreferrer" className="underline">{c.license}</a>)</bdi>
            {i < GALLERY_CREDITS.length - 1 ? <>;&nbsp;</> : ". "}
          </span>
        ))}
        <Link to="/credits" className="underline">לכל הקרדיטים</Link>
      </p>
    </section>
  );
}
