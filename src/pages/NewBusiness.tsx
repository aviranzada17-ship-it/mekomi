import { useMemo, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { categories } from "../data/categories";
import { settlementById, OTHER_SETTLEMENT_ID } from "../data/settlements";
import { standardHours } from "../data/businesses";
import { useBusinesses } from "../context/BusinessesContext";
import { generateAiDraft, newBusinessId } from "../lib/aiAgent";
import type { Business, MenuItem, ServiceItem, Product } from "../types";
import { Button } from "../components/ui/Button";
import { BusinessCard } from "../components/BusinessCard";
import { LocationPicker } from "../components/LocationPicker";
import { PhotoUploader } from "../components/PhotoUploader";
import { OpeningHoursEditor } from "../components/OpeningHoursEditor";
import { SettlementPicker } from "../components/SettlementPicker";
import { EMPTY_CONSENT, TermsConsent, isConsentGiven } from "../components/TermsConsent";
import { recordTermsAcceptance } from "../lib/terms";
import { currentStage, isFreeNow } from "../lib/pricing";
import { DEFAULT_CENTER } from "../lib/geo";
import { isValidPhone } from "../lib/format";

export function NewBusiness() {
  const navigate = useNavigate();
  const { addBusiness } = useBusinesses();
  const [params] = useSearchParams();

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState(
    categories.find((c) => c.id === params.get("category"))?.id ?? categories[0].id
  );
  const [settlementId, setSettlementId] = useState("");
  const [customSettlementName, setCustomSettlementName] = useState("");
  const isOtherSettlement = settlementId === OTHER_SETTLEMENT_ID;
  const [rawDescription, setRawDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [address, setAddress] = useState("");
  const [lat, setLat] = useState(DEFAULT_CENTER[0]);
  const [lng, setLng] = useState(DEFAULT_CENTER[1]);
  const [openingHours, setOpeningHours] = useState(standardHours);
  const [wantsGrowthContact, setWantsGrowthContact] = useState(false);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [offerText, setOfferText] = useState("");

  const [seeking, setSeeking] = useState(params.get("seeking") === "true");
  const [listingPrice, setListingPrice] = useState("");
  const [rooms, setRooms] = useState("");
  const [sizeSqm, setSizeSqm] = useState("");
  const [floor, setFloor] = useState("");
  const [employmentType, setEmploymentType] = useState("משרה מלאה");

  const handleSettlementChange = (id: string) => {
    setSettlementId(id);
    const s = settlementById(id);
    if (s) {
      setLat(s.lat);
      setLng(s.lng);
    }
  };

  const slugify = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/[^֐-׿a-z0-9\s]/g, "")
      .replace(/\s+/g, "-");

  const effectiveSettlementId = isOtherSettlement
    ? `custom-${slugify(customSettlementName) || "yishuv"}`
    : settlementId;
  const effectiveSettlementName = isOtherSettlement ? customSettlementName.trim() : undefined;

  const [generating, setGenerating] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [description, setDescription] = useState("");
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [published, setPublished] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  const category = categories.find((c) => c.id === categoryId)!;
  const isListing = category.template === "listing";
  const isJobListing = category.listingKind === "job";
  const missing = [
    name.trim().length < 2 && (isListing ? "כותרת" : "שם העסק"),
    (isOtherSettlement ? customSettlementName.trim().length < 2 : !settlementId) && "יישוב",
    !isListing && rawDescription.trim().length < 6 && "תיאור קצר",
    !isValidPhone(phone) && "מספר טלפון תקין",
  ].filter(Boolean) as string[];
  const canGenerate = missing.length === 0;

  // The draft's items (menu / services / products) belong to one category type.
  const handleCategoryChange = (id: string) => {
    setCategoryId(id);
    setDraftReady(false);
  };

  const listingDetails = useMemo(() => {
    if (!isListing) return undefined;
    const details: Business["listingDetails"] = {};
    if (listingPrice.trim()) details.price = Number(listingPrice);
    if (isJobListing) {
      details.employmentType = employmentType;
      details.seeking = seeking;
    } else {
      if (rooms.trim()) details.rooms = Number(rooms);
      if (sizeSqm.trim()) details.sizeSqm = Number(sizeSqm);
      if (floor.trim()) details.floor = Number(floor);
    }
    return details;
  }, [isListing, isJobListing, listingPrice, employmentType, seeking, rooms, sizeSqm, floor]);

  const previewBusiness: Business = useMemo(
    () => ({
      id: "preview",
      name: name || "שם העסק שלכם",
      categoryId,
      template: category.template,
      settlementId: effectiveSettlementId,
      settlementName: effectiveSettlementName,
      shortDescription: rawDescription || "כאן יופיע תקציר קצר של העסק",
      description: description || "כאן יופיע התיאור המלא",
      phone: phone || "050-0000000",
      whatsapp: whatsapp || "972500000000",
      address: address || effectiveSettlementName || settlementById(settlementId)?.name || "",
      lat,
      lng,
      rating: 0,
      reviewCount: 0,
      viewCount: 0,
      likeCount: 0,
      isFeatured: false,
      isPremium: false,
      wantsGrowthContact,
      coverColor: category.image,
      openingHours: isListing ? [] : openingHours,
      menu,
      services,
      products,
      reviews: [],
      gallery: ["coral", "gold"],
      photoUrls,
      offerText: offerText.trim() || undefined,
      createdAt: new Date().toISOString(),
      listingKind: category.listingKind,
      listingDetails,
    }),
    [
      name,
      categoryId,
      settlementId,
      effectiveSettlementId,
      effectiveSettlementName,
      rawDescription,
      description,
      phone,
      whatsapp,
      address,
      lat,
      lng,
      wantsGrowthContact,
      menu,
      services,
      products,
      category,
      listingDetails,
      photoUrls,
      offerText,
      openingHours,
      isListing,
    ]
  );

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      const draft = generateAiDraft({
        name,
        categoryId,
        settlementId: effectiveSettlementId,
        shortDescription: rawDescription,
        settlementName: effectiveSettlementName,
      });
      setDescription(draft.description);
      setMenu(draft.menu ?? []);
      setServices(draft.services ?? []);
      setProducts(draft.products ?? []);
      setGenerating(false);
      setDraftReady(true);
    }, 1100);
  };

  const updateOfferName = (kind: "menu" | "services" | "products", index: number, patch: Record<string, unknown>) => {
    if (kind === "menu") setMenu((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)));
    if (kind === "services") setServices((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)));
    if (kind === "products") setProducts((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  };

  const [publishError, setPublishError] = useState("");
  const [consent, setConsent] = useState(EMPTY_CONSENT);
  const termsAccepted = isConsentGiven(consent);
  // approved on arrival: the full text folds into one line, here and above the publish button
  const [termsConfirmed, setTermsConfirmed] = useState(false);
  const detailsRef = useRef<HTMLHeadingElement>(null);
  const confirmTerms = () => {
    setTermsConfirmed(true);
    requestAnimationFrame(() => detailsRef.current?.scrollIntoView({ block: "start" }));
  };

  const handlePublish = async () => {
    if (publishing || !termsAccepted) return;
    setPublishing(true);
    setPublishError("");
    try {
      const id = newBusinessId(name);
      let finalListingDetails = previewBusiness.listingDetails;
      if (isListing && finalListingDetails) {
        const until = new Date();
        until.setDate(until.getDate() + 30);
        finalListingDetails = { ...finalListingDetails, publishedUntil: until.toISOString() };
      }
      // previewBusiness fills blanks with sample text; publish only what was typed.
      const finalBusiness: Business = {
        ...previewBusiness,
        id,
        name: name.trim(),
        shortDescription: rawDescription.trim(),
        description: description.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp.trim() || phone.trim(),
        menu: menu.filter((i) => i.name.trim()),
        services: services.filter((i) => i.name.trim()),
        products: products.filter((i) => i.name.trim()),
        listingDetails: finalListingDetails,
      };
      // no page goes live without a saved record of who approved the terms
      await recordTermsAcceptance(id, finalBusiness.name, consent.signerName);
      await addBusiness(finalBusiness);
      setPublished(id);
    } catch (e) {
      setPublishError(e instanceof Error ? e.message : "הפרסום נכשל, נסו שוב.");
    } finally {
      setPublishing(false);
    }
  };

  if (published) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-20 text-center">
        <div className="text-5xl">🎉</div>
        <h1 className="font-display text-2xl font-bold text-ink">
          {isListing ? "המודעה פורסמה בהצלחה!" : "העסק פורסם בהצלחה!"}
        </h1>
        <p className="text-sm text-muted">
          {isListing
            ? "המודעה חיה עכשיו באפליקציה ותופיע בקטגוריה הרלוונטית."
            : "הדף באוויר. באזור האישי תראו כמה אנשים מבקרים, ותעצבו אותו שייראה בדיוק כמוכם."}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {!isListing && (
            <Button onClick={() => navigate(`/dashboard?business=${encodeURIComponent(published)}`)}>לאזור האישי של העסק</Button>
          )}
          <Button variant={isListing ? "primary" : "secondary"} onClick={() => navigate(`/business/${published}`)}>
            {isListing ? "צפייה במודעה" : "צפייה בדף"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 pb-24">
      <h1 className="font-display text-2xl font-bold text-ink">
        {isListing ? "פרסמו מודעה חדשה" : "פרסמו את העסק שלכם"}
      </h1>
      <p className="mt-1 text-sm text-muted">
        {isListing
          ? "כמה פרטים קצרים ואנחנו נעזור לכם לנסח מודעה מלאה שתוכלו לערוך ולפרסם מיד."
          : "כמה פרטים קצרים ואנחנו נלווה אתכם צעד-צעד לדף עסק מלא שתוכלו לערוך ולפרסם מיד."}
      </p>
      <div className="mt-3 flex items-start gap-2 rounded-xl bg-spring/10 p-3 text-sm text-ink">
        <span className="text-lg">🤝</span>
        <span>
          לא לבד בתהליך - בכל שלב נסביר מה למלא ולמה, ותקבלו טיוטה ראשונית מוכנה לעריכה.{" "}
          <strong>חשוב לדעת:</strong> הטיוטה נבנית מהפרטים שתמלאו (לא בינה מלאכותית אמיתית) - ככה שתמיד
          תעברו עליה ותתאימו אותה לעסק שלכם לפני הפרסום.
        </span>
      </div>

      <div className="mt-6 grid min-w-0 gap-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <section aria-label="אישור התקנון" className="space-y-3">
            {termsConfirmed ? (
              <TermsApproved signerName={consent.signerName} onReopen={() => setTermsConfirmed(false)} />
            ) : (
              <>
                <TermsConsent
                  value={consent}
                  onChange={setConsent}
                  title="שלב 1: התקנון"
                  hint={`זה ההסכם בינינו. קוראים עד הסוף, מאשרים, וממלאים את פרטי ${isListing ? "המודעה" : "העסק"}.`}
                />
                <Button fullWidth disabled={!termsAccepted} onClick={confirmTerms}>
                  אישור התקנון והמשך
                </Button>
              </>
            )}
          </section>

          <h2 ref={detailsRef} className="scroll-mt-20 pt-2 font-display text-lg font-bold text-ink">
            שלב 2: {isListing ? "פרטי המודעה" : "פרטי העסק"}
          </h2>

          <Field label={isJobListing ? (seeking ? "התפקיד שאתם מחפשים" : "שם המשרה") : isListing ? "כותרת המודעה" : "שם העסק"}>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isJobListing ? (seeking ? 'לדוגמה: "מחפש/ת עבודה כחשמלאי/ת"' : 'לדוגמה: "דרוש/ה חשמלאי/ת"') : isListing ? 'לדוגמה: "דירת 4 חדרים להשכרה בטירת צבי"' : 'לדוגמה: "הקפה של המעיין"'}
              className="input"
            />
          </Field>

          <Field label="קטגוריה">
            <select value={categoryId} onChange={(e) => handleCategoryChange(e.target.value)} className="input">
              <optgroup label="עסקים">
                {categories.filter((c) => c.template !== "listing").map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </optgroup>
              <optgroup label="מודעות">
                {categories.filter((c) => c.template === "listing").map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </optgroup>
            </select>
          </Field>

          {isJobListing && (
            <Field label="סוג המודעה">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSeeking(false)}
                  className={`input flex-1 text-sm font-semibold ${!seeking ? "ring-2 ring-spring" : ""}`}
                >
                  מציעים משרה
                </button>
                <button
                  type="button"
                  onClick={() => setSeeking(true)}
                  className={`input flex-1 text-sm font-semibold ${seeking ? "ring-2 ring-spring" : ""}`}
                >
                  מחפש/ת עבודה
                </button>
              </div>
            </Field>
          )}

          <Field label="יישוב">
            <SettlementPicker
              value={settlementId}
              onChange={handleSettlementChange}
              otherName={isOtherSettlement ? customSettlementName : undefined}
              onOther={(other) => {
                setCustomSettlementName(other);
                handleSettlementChange(OTHER_SETTLEMENT_ID);
              }}
              placeholder="כתבו את שם היישוב"
            />
          </Field>

          {!isListing && (
            <div className="rounded-2xl bg-surface p-4 shadow-soft">
              <PhotoUploader
                photos={photoUrls}
                onChange={setPhotoUrls}
                max={4}
                label="תמונת שער ותמונות נוספות"
                hint="התמונה הראשונה תהיה תמונת השער שלכם בחיפוש - הדבר הראשון שלקוחות רואים."
              />
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-gold/15 p-3 text-xs text-ink">
                <span>📸</span>
                <span>
                  <strong>איך לצלם תמונת שער טובה:</strong> צלמו לרוחב (אופקי), באור יום טבעי אם אפשר,
                  מקרוב מספיק שרואים את המוצר/המקום בבירור, ובלי בלגן ברקע. תמונה של המנה, החלל או אתם
                  בעבודה - עדיפה תמיד על לוגו בלבד.
                </span>
              </div>
            </div>
          )}

          <Field label={isListing ? "פרטים נוספים" : "תיאור קצר (2-3 משפטים)"}>
            <textarea
              value={rawDescription}
              onChange={(e) => setRawDescription(e.target.value)}
              rows={3}
              placeholder={isJobListing ? (seeking ? "ספרו על הניסיון שלכם ומה אתם מחפשים..." : "ספרו על המשרה, הדרישות ושעות העבודה...") : isListing ? "ספרו על הנכס - חדרים, מצב, מיקום..." : "ספרו בקצרה מה העסק עושה, מה מייחד אותו ולמי הוא מתאים..."}
              className="input resize-none"
            />
          </Field>

          {isListing && (
            <div className="grid grid-cols-2 gap-3">
              <Field label={isJobListing ? "שכר (אופציונלי)" : "מחיר (₪)"}>
                <input
                  type="number"
                  value={listingPrice}
                  onChange={(e) => setListingPrice(e.target.value)}
                  placeholder={isJobListing ? "6000" : "4500"}
                  className="input"
                />
              </Field>
              {isJobListing ? (
                <Field label="היקף משרה">
                  <select value={employmentType} onChange={(e) => setEmploymentType(e.target.value)} className="input">
                    <option value="משרה מלאה">משרה מלאה</option>
                    <option value="משרה חלקית">משרה חלקית</option>
                    <option value="פרילנס">פרילנס</option>
                  </select>
                </Field>
              ) : (
                <Field label="חדרים">
                  <input type="number" value={rooms} onChange={(e) => setRooms(e.target.value)} placeholder="4" className="input" />
                </Field>
              )}
              {!isJobListing && (
                <>
                  <Field label="מ״ר">
                    <input type="number" value={sizeSqm} onChange={(e) => setSizeSqm(e.target.value)} placeholder="90" className="input" />
                  </Field>
                  <Field label="קומה">
                    <input type="number" value={floor} onChange={(e) => setFloor(e.target.value)} placeholder="2" className="input" />
                  </Field>
                </>
              )}
            </div>
          )}

          {isListing && !isJobListing && (
            <div className="rounded-2xl bg-surface p-4 shadow-soft">
              <PhotoUploader
                photos={photoUrls}
                onChange={setPhotoUrls}
                max={6}
                label="תמונות הנכס"
                hint="דירות עם תמונות אמיתיות מקבלות הרבה יותר פניות - צלמו כל חדר, במיוחד סלון ומטבח, באור יום ובלי בלגן."
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Field label="טלפון"><input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="050-1234567" className="input" /></Field>
            <Field label="וואטסאפ"><input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="ריק = אותו מספר" className="input" /></Field>
          </div>
          <Field label="כתובת"><input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="רחוב ומספר / תיאור מיקום" className="input" /></Field>

          <Field label="מיקום העסק על המפה">
            {isOtherSettlement && (
              <p className="mb-2 text-xs text-muted">
                גררו את הסיכה למיקום המדויק של העסק שלכם - היישוב שלכם עוד לא ברשימה שלנו אז המפה פותחת במיקום כללי.
              </p>
            )}
            <LocationPicker lat={lat} lng={lng} onChange={(la, ln) => { setLat(la); setLng(ln); }} />
          </Field>

          {!isListing && (
            <Field label="הטבה ללקוחות חדשים (אופציונלי)">
              <input
                value={offerText}
                onChange={(e) => setOfferText(e.target.value)}
                placeholder='לדוגמה: "10% הנחה בביקור הראשון" או "משלוח חינם מעל 100 ש״ח"'
                className="input"
              />
              <p className="mt-1 text-xs text-muted">
                🎁 עסקים עם הטבה פעילה בולטים יותר בדף שלהם ומושכים לקוחות חדשים - אפשר להוסיף או לעדכן בכל שלב מניהול העסק.
              </p>
            </Field>
          )}

          <div className="flex items-start gap-2 rounded-xl bg-bg p-3 text-xs text-ink">
            <span>📈</span>
            <span>
              <strong>טיפ לדירוג:</strong> ככל שהעסק שלכם יקבל יותר לייקים מלקוחות מרוצים, כך הוא יופיע
              גבוה יותר בתוצאות החיפוש וההמלצות באזור שלכם.
            </span>
          </div>

          <label className="flex cursor-pointer items-start gap-2 rounded-xl bg-gold/15 p-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={wantsGrowthContact}
              onChange={(e) => setWantsGrowthContact(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              ✨ אשמח שתצרו איתי קשר לגבי <strong>חשיפה נוספת בתשלום</strong> והטמעת <strong>AI</strong> בעסק שלי
            </span>
          </label>

          {!draftReady ? (
            <div>
            <Button fullWidth size="lg" disabled={!canGenerate || generating} onClick={handleGenerate}>
              {generating ? "בונים לכם טיוטה ראשונית..." : isListing ? "✨ הכינו לי טיוטה למודעה" : "✨ הכינו לי טיוטה לדף העסק"}
            </Button>
            {missing.length > 0 && (
              <p className="mt-2 text-center text-xs text-muted">כדי להמשיך חסרים: {missing.join(", ")}</p>
            )}
            </div>
          ) : (
            <div className="space-y-4 rounded-2xl bg-surface p-4 shadow-soft">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-ink">הטיוטה שלכם - ממתינה לעריכה שלכם</h3>
                <button onClick={handleGenerate} className="text-xs font-bold text-spring">🔁 יצירה חדשה</button>
              </div>

              <Field label="תיאור מלא">
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="input resize-none" />
              </Field>

              {menu.length > 0 && (
                <OfferEditor title="פריטי תפריט" examples={["חלה מתוקה", "מאפה תמרים", "קפה הפוך"]} items={menu} onChange={(i, patch) => updateOfferName("menu", i, patch)} />
              )}
              {services.length > 0 && (
                <OfferEditor title="שירותים" examples={["טיפול ראשון", "טיפול מלא", "ייעוץ קצר"]} items={services} onChange={(i, patch) => updateOfferName("services", i, patch)} showDuration />
              )}
              {products.length > 0 && (
                <OfferEditor title="מוצרים" examples={["מארז תמרים", "שמן זית", "סלסלת מתנה"]} items={products} onChange={(i, patch) => updateOfferName("products", i, patch)} />
              )}

              {!isListing && (
                <div>
                  <div className="mb-1 text-sm font-semibold text-ink">שעות פתיחה</div>
                  <p className="mb-2 text-xs text-muted">אלה שעות לדוגמה. עדכנו אותן לשעות שלכם, הן קובעות מתי תופיעו כ"פתוח עכשיו".</p>
                  <OpeningHoursEditor hours={openingHours} onChange={setOpeningHours} />
                </div>
              )}

              {termsConfirmed ? (
                <TermsApproved signerName={consent.signerName} onReopen={() => setTermsConfirmed(false)} />
              ) : (
                <TermsConsent value={consent} onChange={setConsent} />
              )}
              <Button fullWidth size="lg" disabled={publishing || !termsAccepted} onClick={handlePublish}>
                {publishing
                  ? "מפרסם..."
                  : isListing || isFreeNow()
                    ? "אישור התקנון ופרסום, בחינם"
                    : `אישור התקנון ופרסום, ${currentStage().price} ₪ לחודש`}
              </Button>
              {!termsAccepted && (
                <p className="text-center text-xs text-muted">כדי לפרסם: קראו את התקנון עד הסוף, כתבו את שמכם וסמנו את האישור.</p>
              )}
              {publishError && (
                <p className="text-center text-xs font-semibold text-red-600">{publishError}</p>
              )}
            </div>
          )}
        </div>

        <div className="min-w-0 lg:sticky lg:top-20 lg:self-start">
          <div className="mb-2 text-sm font-bold text-muted">תצוגה מקדימה חיה</div>
          {/* inert: tapping the sample card must not like it or log a lead */}
          <div inert><BusinessCard business={previewBusiness} /></div>
        </div>
      </div>
    </div>
  );
}

function TermsApproved({ signerName, onReopen }: { signerName: string; onReopen: () => void }) {
  return (
    <p className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-2xl border-2 border-spring bg-surface px-4 py-3 text-sm text-ink">
      <span>
        <strong>✓ התקנון נקרא ואושר</strong> על ידי {signerName.trim()}
      </span>
      <button type="button" onClick={onReopen} className="tap font-bold text-spring underline underline-offset-4">
        קריאה חוזרת
      </button>
    </p>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>
      {children}
    </label>
  );
}

function OfferEditor({
  title,
  items,
  examples,
  onChange,
  showDuration,
}: {
  title: string;
  examples: string[];
  items: (MenuItem | ServiceItem | Product)[];
  onChange: (index: number, patch: Record<string, unknown>) => void;
  showDuration?: boolean;
}) {
  return (
    <div>
      <div className="text-sm font-semibold text-ink">{title}</div>
      <p className="mb-2 text-xs text-muted">
        שם ומחיר בשקלים{showDuration && ", ומשך בדקות"}. שורה בלי שם לא תפורסם, ואפשר להוסיף עוד מניהול העסק.
      </p>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={item.id} className="flex min-w-0 items-center gap-2">
            <input
              value={item.name}
              placeholder={`לדוגמה: ${examples[i] ?? examples[0]}`}
              aria-label="שם"
              onChange={(e) => onChange(i, { name: e.target.value })}
              className="input min-w-0 flex-1"
            />
            <input
              type="number"
              value={item.price || ""}
              placeholder="₪"
              aria-label="מחיר"
              onChange={(e) => onChange(i, { price: Number(e.target.value) })}
              className="input input-compact w-16 shrink-0"
            />
            {showDuration && "durationMinutes" in item && (
              <input
                type="number"
                value={(item as ServiceItem).durationMinutes}
                onChange={(e) => onChange(i, { durationMinutes: Number(e.target.value) })}
                className="input input-compact w-14 shrink-0"
                title="דקות"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
