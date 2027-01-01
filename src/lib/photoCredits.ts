// Every landscape photo on the site. All are under Creative Commons licences
// that allow commercial use but require, for each photo: the author's name, a
// link to the original and to the licence, and a note of what was changed.
// The BY-SA ones also ask that the changed version keeps the same licence.
export interface PhotoCredit {
  what: string;
  where: string;
  author: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  changes: string;
}

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`;
const license = (path: string) => `https://creativecommons.org/licenses/${path}/`;
const BY_SA_4 = { license: "CC BY-SA 4.0", licenseUrl: license("by-sa/4.0") };
const BY_SA_2 = { license: "CC BY-SA 2.0", licenseUrl: license("by-sa/2.0") };

export const HERO_CREDIT: PhotoCredit = {
  what: "דקלים גבוהים מעל מטע",
  where: "ראש דף הבית ותמונת השיתוף",
  author: "דג קטן",
  sourceUrl: commons("בקעת_בית_שאן_1.jpg"),
  ...BY_SA_4,
  changes: "הוקטנה, נחתכה והוכהתה",
};

const GALLERY = "הנופים שלנו, בדף הבית";

export const GALLERY_CREDITS: PhotoCredit[] = [
  { what: "שדרת דקלים", where: `${GALLERY}, ותמונת ברירת מחדל לעסקים`, author: "דג קטן", sourceUrl: commons("בקעת_בית_שאן_15.jpg"), ...BY_SA_4, changes: "הוקטנה ונחתכה" },
  { what: "הסחנה", where: GALLERY, author: "ברוך ניב, פיקיוויקי ישראל", sourceUrl: commons("97728_gan_hasholsha_(sakhne)_PikiWiki_Israel.jpg"), license: "CC BY 2.5", licenseUrl: license("by/2.5"), changes: "הוקטנה ונחתכה" },
  { what: "עמק המעיינות", where: GALLERY, author: "Yair Aronshtam", sourceUrl: commons("Valley_of_Springs,_Israel_(29562120222).jpg"), ...BY_SA_2, changes: "הוקטנה ונחתכה" },
  { what: "הירדן", where: GALLERY, author: "Adam Jones", sourceUrl: commons("Jordan_River_and_Reeds_-_Outside_Tiberias_-_Galilee_-_Israel_(5710005735).jpg"), ...BY_SA_2, changes: "הוקטנה ונחתכה" },
  { what: "חריש בשדה", where: GALLERY, author: "דג קטן", sourceUrl: commons("בקעת_בית_שאן_13.jpg"), ...BY_SA_4, changes: "הוקטנה ונחתכה" },
  { what: "בריכת דגים", where: GALLERY, author: "דג קטן", sourceUrl: commons("בקעת_בית_שאן_11.jpg"), ...BY_SA_4, changes: "הוקטנה ונחתכה" },
];
