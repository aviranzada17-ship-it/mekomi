import { useState, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import type { Business, ListingDetails } from "../types";
import { useBusinesses } from "../context/BusinessesContext";
import { DEFAULT_CENTER } from "../lib/geo";
import { OTHER_SETTLEMENT_ID, customSettlementId, settlementById } from "../data/settlements";
import { newBusinessId } from "../lib/aiAgent";
import { isValidPhone } from "../lib/format";
import { recordTermsAcceptance } from "../lib/terms";
import {
  CONDITIONS, FEATURES, LISTING_DAYS, MAX_PROPERTY_PHOTOS, PROPERTY_TYPES, ROOM_OPTIONS,
  isProperty, listingEndDate, propertyFacts, propertyTitle, roomsLabel,
} from "../lib/property";
import { EMPTY_CONSENT, TermsConsent, isConsentGiven } from "../components/TermsConsent";
import { TermsButton } from "../components/TermsDialog";
import { Field } from "../components/Field";
import { LocationPicker } from "../components/LocationPicker";
import { PhotoUploader } from "../components/PhotoUploader";
import { SettlementPicker } from "../components/SettlementPicker";
import { PropertyCard } from "../components/listing/PropertyCard";
import { Button } from "../components/ui/Button";
import { Chip, Segmented } from "../components/ui/Choice";

type Kind = "rent" | "sale";
type EntryMode = "מיידית" | "גמישה" | "date";

export function PublishProperty() {
  const [params] = useSearchParams();
  const { businesses, loading, myBusinessIds } = useBusinesses();
  const editId = params.get("edit");

  if (!editId) return <PropertyForm key="new" initialKind={params.get("kind") === "sale" ? "sale" : "rent"} />;
  if (loading) return <p className="px-4 py-20 text-center text-sm text-muted">טוען...</p>;
  const existing = businesses.find((b) => b.id === editId && isProperty(b) && myBusinessIds.includes(b.id));
  if (!existing) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-xl font-bold text-ink">לא מצאנו את המודעה</h1>
        <p className="mt-2 text-sm text-muted">אפשר לערוך מודעה רק מהמכשיר שבו היא פורסמה.</p>
        <Link to="/publish-property" className="mt-4 inline-block"><Button>פרסום דירה חדשה</Button></Link>
      </div>
    );
  }
  return <PropertyForm key={existing.id} initialKind={existing.listingKind as Kind} existing={existing} />;
}

const digits = (text: string) => text.replace(/\D/g, "").slice(0, 9);
const toNumber = (text: string) => (text ? Number(text) : undefined);
const toText = (n?: number) => (n === undefined ? "" : String(n));

function PropertyForm({ initialKind, existing }: { initialKind: Kind; existing?: Business }) {
  const navigate = useNavigate();
  const { addBusiness, updateBusiness } = useBusinesses();
  const was: ListingDetails = existing?.listingDetails ?? {};
  const wasCustom = existing?.settlementName;

  const [kind, setKind] = useState<Kind>(initialKind);
  const [type, setType] = useState(was.propertyType ?? PROPERTY_TYPES[0]);
  const [settlementId, setSettlementId] = useState(wasCustom ? OTHER_SETTLEMENT_ID : (existing?.settlementId ?? ""));
  const [otherSettlement, setOtherSettlement] = useState(wasCustom ?? "");
  const [address, setAddress] = useState(existing?.address ?? "");
  const [position, setPosition] = useState<[number, number]>(existing ? [existing.lat, existing.lng] : DEFAULT_CENTER);
  const [rooms, setRooms] = useState(toText(was.rooms));
  const [size, setSize] = useState(toText(was.sizeSqm));
  const [floor, setFloor] = useState(toText(was.floor));
  const [totalFloors, setTotalFloors] = useState(toText(was.totalFloors));
  const [condition, setCondition] = useState(was.condition ?? "");
  const [features, setFeatures] = useState<string[]>(was.features ?? []);
  const [price, setPrice] = useState(toText(was.price));
  const [buildingFee, setBuildingFee] = useState(toText(was.buildingFee));
  const [cityTax, setCityTax] = useState(toText(was.cityTax));
  const wasDate = was.entry && !Number.isNaN(new Date(was.entry).getTime()) ? was.entry : "";
  const [entryMode, setEntryMode] = useState<EntryMode>(wasDate ? "date" : ((was.entry as EntryMode | undefined) ?? "מיידית"));
  const [entryDate, setEntryDate] = useState(wasDate);
  const [photos, setPhotos] = useState<string[]>(existing?.photoUrls ?? []);
  const [description, setDescription] = useState(existing?.description ?? "");
  const [contactName, setContactName] = useState(was.contactName ?? "");
  const [phone, setPhone] = useState(existing?.phone ?? "");
  const [broker, setBroker] = useState<"private" | "broker">(was.broker ? "broker" : "private");
  const [consent, setConsent] = useState(EMPTY_CONSENT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isOther = settlementId === OTHER_SETTLEMENT_ID;
  const chooseSettlement = (id: string) => {
    setSettlementId(id);
    const s = settlementById(id);
    if (s) setPosition([s.lat, s.lng]);
  };
  const toggleFeature = (f: string) =>
    setFeatures((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));

  const missing = [
    (isOther ? otherSettlement.trim().length < 2 : !settlementId) && "יישוב",
    !rooms && "מספר חדרים",
    !price && "מחיר",
    entryMode === "date" && !entryDate && "תאריך כניסה",
    !isValidPhone(phone) && "מספר טלפון תקין",
  ].filter(Boolean) as string[];
  const approved = !!existing || isConsentGiven(consent);

  const details: ListingDetails = {
    propertyType: type,
    price: toNumber(price),
    rooms: toNumber(rooms),
    sizeSqm: toNumber(size),
    floor: toNumber(floor),
    totalFloors: toNumber(totalFloors),
    condition: condition || undefined,
    features: FEATURES.filter((f) => features.includes(f)),
    entry: entryMode === "date" ? entryDate || undefined : entryMode,
    buildingFee: kind === "rent" ? toNumber(buildingFee) : undefined,
    cityTax: kind === "rent" ? toNumber(cityTax) : undefined,
    broker: broker === "broker",
    contactName: contactName.trim() || undefined,
    publishedUntil: was.publishedUntil,
  };

  const listing: Business = {
    id: existing?.id ?? "preview",
    name: propertyTitle(kind, type, details.rooms),
    categoryId: kind === "rent" ? "rentals" : "sales",
    template: "listing",
    listingKind: kind,
    listingDetails: details,
    settlementId: isOther ? customSettlementId(otherSettlement) : settlementId,
    settlementName: isOther ? otherSettlement.trim() : undefined,
    shortDescription: (description.trim() || [...propertyFacts(details), ...(details.features ?? [])].join(", ")).slice(0, 160),
    description: description.trim(),
    phone: phone.trim(),
    whatsapp: phone.trim(),
    address: address.trim(),
    lat: position[0],
    lng: position[1],
    rating: 0,
    reviewCount: 0,
    viewCount: existing?.viewCount ?? 0,
    likeCount: existing?.likeCount ?? 0,
    isFeatured: false,
    isPremium: false,
    coverColor: "gold",
    openingHours: [],
    reviews: [],
    gallery: [],
    photoUrls: photos,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  };

  const save = async () => {
    if (saving || missing.length > 0 || !approved) return;
    setSaving(true);
    setError("");
    try {
      if (existing) {
        const { name, categoryId, listingKind, settlementId: sid, settlementName, shortDescription, description: text, phone: tel, whatsapp, address: street, lat, lng, photoUrls } = listing;
        const ok = await updateBusiness(existing.id, {
          name, categoryId, listingKind, settlementId: sid, settlementName, shortDescription, description: text,
          phone: tel, whatsapp, address: street, lat, lng, photoUrls, listingDetails: details,
        });
        if (!ok) throw new Error("השמירה נכשלה. בדקו את החיבור לאינטרנט ונסו שוב.");
        navigate(`/business/${existing.id}`);
      } else {
        const id = newBusinessId(listing.name);
        // no ad goes live without a saved record of who approved the terms
        await recordTermsAcceptance(id, listing.name, consent.signerName, "property");
        await addBusiness({ ...listing, id, listingDetails: { ...details, publishedUntil: listingEndDate() } });
        navigate(`/business/${id}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "הפרסום נכשל, נסו שוב.");
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 pb-28">
      <h1 className="font-display text-2xl font-bold text-ink">{existing ? "עריכת מודעת הדירה" : "פרסום דירה"}</h1>
      {!existing && (
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <p className="text-sm text-muted">בחינם, בלי תיווך מצדנו. המודעה מוצגת {LISTING_DAYS} יום ואפשר להאריך.</p>
          <TermsButton doc="property" />
        </div>
      )}

      <div className="mt-6 grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-5">
          <Segmented
            label="סוג העסקה"
            options={[{ id: "rent", label: "להשכרה" }, { id: "sale", label: "למכירה" }]}
            value={kind}
            onChange={setKind}
          />

          <Group title="תמונות">
            <PhotoUploader
              photos={photos}
              onChange={setPhotos}
              max={MAX_PROPERTY_PHOTOS}
              label={`עד ${MAX_PROPERTY_PHOTOS} תמונות (${photos.length}/${MAX_PROPERTY_PHOTOS})`}
              hint="הראשונה היא התמונה הראשית. צלמו לרוחב ובאור יום: סלון, מטבח, חדר שינה ומבט מבחוץ."
            />
          </Group>

          <Group title="הנכס">
            <div className="grid grid-cols-2 gap-3">
              <Field label="סוג הנכס">
                <select value={type} onChange={(e) => setType(e.target.value)} className="input">
                  {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="חדרים">
                <select value={rooms} onChange={(e) => setRooms(e.target.value)} className="input">
                  <option value="">בחרו</option>
                  {ROOM_OPTIONS.map((r) => <option key={r} value={r}>{roomsLabel(r)}</option>)}
                </select>
              </Field>
            </div>
            <Field label="יישוב">
              <SettlementPicker
                value={settlementId}
                onChange={chooseSettlement}
                otherName={isOther ? otherSettlement : undefined}
                onOther={(name) => {
                  setOtherSettlement(name);
                  chooseSettlement(OTHER_SETTLEMENT_ID);
                }}
                placeholder="כתבו את שם היישוב"
              />
            </Field>
            <Field label="רחוב או שכונה (לא חובה)">
              <input value={address} onChange={(e) => setAddress(e.target.value)} maxLength={80} className="input" />
            </Field>
            <div className="grid grid-cols-3 gap-3">
              <NumberField label="מ״ר" value={size} onChange={setSize} />
              <NumberField label="קומה" value={floor} onChange={setFloor} hint="0 = קרקע" />
              <NumberField label="קומות בבניין" value={totalFloors} onChange={setTotalFloors} />
            </div>
            <div>
              <div className="mb-2 text-sm font-semibold text-ink">מצב הנכס</div>
              <div className="flex flex-wrap gap-2">
                {CONDITIONS.map((c) => (
                  <Chip key={c} on={condition === c} onClick={() => setCondition(condition === c ? "" : c)}>{c}</Chip>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-2 text-sm font-semibold text-ink">מה יש בנכס? סמנו כל מה שנכון</div>
              <div className="flex flex-wrap gap-2">
                {FEATURES.map((f) => (
                  <Chip key={f} on={features.includes(f)} onClick={() => toggleFeature(f)}>{f}</Chip>
                ))}
              </div>
            </div>
          </Group>

          <Group title="מחיר וכניסה">
            <NumberField label={kind === "rent" ? "שכר דירה לחודש" : "מחיר מבוקש"} value={price} onChange={setPrice} unit="₪" />
            {kind === "rent" && (
              <div className="grid grid-cols-2 gap-3">
                <NumberField label="ועד בית לחודש" value={buildingFee} onChange={setBuildingFee} unit="₪" />
                <NumberField label="ארנונה לחודש" value={cityTax} onChange={setCityTax} unit="₪" />
              </div>
            )}
            <div>
              <div className="mb-2 text-sm font-semibold text-ink">מתי אפשר להיכנס?</div>
              <Segmented
                label="מועד כניסה"
                options={[{ id: "מיידית", label: "מיידית" }, { id: "גמישה", label: "גמיש" }, { id: "date", label: "בתאריך" }]}
                value={entryMode}
                onChange={setEntryMode}
              />
              {entryMode === "date" && (
                <input type="date" aria-label="תאריך כניסה" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} className="input mt-2" />
              )}
            </div>
          </Group>

          <Group title="כמה מילים על הנכס">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              maxLength={1500}
              aria-label="תיאור הנכס"
              placeholder="מה מיוחד בו, מה קרוב אליו, ומה חשוב לדעת לפני שבאים לראות"
              className="input resize-none"
            />
          </Group>

          <Group title="יצירת קשר">
            <Segmented
              label="מי מפרסם"
              options={[{ id: "private", label: "בעל הנכס" }, { id: "broker", label: "מתווך" }]}
              value={broker}
              onChange={setBroker}
            />
            <div className="grid grid-cols-2 gap-3">
              <Field label="שם">
                <input value={contactName} onChange={(e) => setContactName(e.target.value)} maxLength={40} autoComplete="name" className="input" />
              </Field>
              <Field label="טלפון (גם לוואטסאפ)">
                <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" autoComplete="tel" placeholder="050-1234567" className="input" />
              </Field>
            </div>
            <details className="text-sm">
              <summary className="cursor-pointer py-1 font-bold text-spring">דיוק המיקום לניווט (לא חובה)</summary>
              <div className="mt-2">
                <LocationPicker
                  lat={position[0]}
                  lng={position[1]}
                  onChange={(la, ln) => setPosition([la, ln])}
                  hint="ברירת המחדל היא מרכז היישוב. גררו את הסיכה אם תרצו שיגיעו עד הבית."
                />
              </div>
            </details>
          </Group>

          {!existing && <TermsConsent doc="property" value={consent} onChange={setConsent} />}

          <div>
            <Button fullWidth size="lg" disabled={saving || missing.length > 0 || !approved} onClick={save}>
              {saving ? "שומר..." : existing ? "שמירת השינויים" : "פרסום הדירה בחינם"}
            </Button>
            {missing.length > 0 ? (
              <p className="mt-2 text-center text-sm text-muted">עוד חסר: {missing.join(", ")}</p>
            ) : (
              !approved && <p className="mt-2 text-center text-sm text-muted">כתבו את שמכם המלא וסמנו שאתם מאשרים את התקנון.</p>
            )}
            {error && <p role="alert" className="mt-2 text-center text-sm font-semibold text-red-600">{error}</p>}
          </div>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-20 lg:self-start">
          <h2 className="mb-2 text-sm font-bold text-muted">כך זה ייראה בלוח</h2>
          {/* inert: the sample must not be liked or opened */}
          <div inert><PropertyCard property={listing} /></div>
        </aside>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-2xl bg-surface p-4 shadow-soft">
      <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

// Digits only, shown with thousands separators while typing.
function NumberField({ label, value, onChange, unit, hint }: { label: string; value: string; onChange: (v: string) => void; unit?: string; hint?: string }) {
  return (
    <Field label={unit ? `${label} (${unit})` : label}>
      <input
        value={value && Number(value).toLocaleString("he-IL")}
        onChange={(e) => onChange(digits(e.target.value))}
        inputMode="numeric"
        placeholder={hint}
        className="input"
      />
    </Field>
  );
}
