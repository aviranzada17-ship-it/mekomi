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

const COMMONS = "https://commons.wikimedia.org/wiki/File:";
const LICENSES = "https://creativecommons.org/licenses/";

// Every photo here (and the hero) is under a Creative Commons licence that
// requires naming the author, linking the licence and saying it was cropped.
const credits = [
  { what: "דקלים, שדרה, חריש ובריכה", author: "דג קטן", file: "בקעת_בית_שאן_1.jpg", license: "CC BY-SA 4.0", path: "by-sa/4.0/" },
  { what: "הסחנה", author: "ברוך ניב, פיקיוויקי", file: "97728_gan_hasholsha_(sakhne)_PikiWiki_Israel.jpg", license: "CC BY 2.5", path: "by/2.5/" },
  { what: "עמק המעיינות", author: "Yair Aronshtam", file: "Valley_of_Springs,_Israel_(29562120222).jpg", license: "CC BY-SA 2.0", path: "by-sa/2.0/" },
  { what: "הירדן", author: "Adam Jones", file: "Jordan_River_and_Reeds_-_Outside_Tiberias_-_Galilee_-_Israel_(5710005735).jpg", license: "CC BY-SA 2.0", path: "by-sa/2.0/" },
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
        צילומים מוויקישיתוף, בחיתוך שלנו:{" "}
        {credits.map((c, i) => (
          <span key={c.what} className="inline-block">
            {i > 0 && "; "}
            {c.what}: <a href={COMMONS + encodeURIComponent(c.file)} target="_blank" rel="noreferrer" className="underline">{c.author}</a>{" "}
            <bdi>(<a href={LICENSES + c.path} target="_blank" rel="noreferrer" className="underline">{c.license}</a>)</bdi>
          </span>
        ))}
      </p>
    </section>
  );
}
