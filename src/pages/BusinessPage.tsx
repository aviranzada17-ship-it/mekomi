import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { categoryById } from "../data/categories";
import { settlementLabel } from "../data/settlements";
import { isOpenNow } from "../data/businesses";
import { useBusinesses } from "../context/BusinessesContext";
import { useCart } from "../context/CartContext";
import { useUser } from "../context/UserContext";
import { useBusinessPosts } from "../context/BusinessPostsContext";
import { hasActiveOffer } from "../lib/deals";
import { parsePageStyle } from "../lib/pageStyle";
import { ConfirmDelete } from "../components/ConfirmDelete";
import { coverImage, isVideoUrl } from "../lib/businessImage";
import { LikeButton } from "../components/LikeButton";
import { dayName, formatViews, telLink, wazeLink, whatsappLink } from "../lib/format";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Footer } from "../components/Footer";
import { BusinessHero } from "../components/BusinessHero";
import { OwnerWindow } from "../components/owner/OwnerWindow";
import { OwnerStats } from "../components/owner/OwnerStats";
import { useShabbatMode } from "../lib/useShabbatMode";
import { LoyaltyCard } from "../components/LoyaltyCard";
import { CustomerChatWidget } from "../components/CustomerChatWidget";
import { ShareButton } from "../components/ShareButton";
import type { Business, MenuItem, ServiceItem, Product } from "../types";

type Tab = "offer" | "about" | "updates" | "reviews";

export function BusinessPage() {
  const { id } = useParams();
  const { getById, loading, myBusinessIds, recordView, addLead } = useBusinesses();
  const { postsForBusiness } = useBusinessPosts();
  const cart = useCart();
  const cartOpen = cart.businessId === id && cart.count > 0;
  const business = id ? getById(id) : undefined;
  const [tab, setTab] = useState<Tab>("offer");
  const exists = !!business;
  const isOwnBusiness = !!id && myBusinessIds.includes(id);

  useEffect(() => {
    // wait for the data: until then we can't tell a visitor from the owner
    if (id && exists && !isOwnBusiness) recordView(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, exists, isOwnBusiness]);

  if (loading) {
    return <div className="px-4 py-20 text-center text-sm text-muted">טוען...</div>;
  }

  if (!business) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-muted">
        העסק לא נמצא. <Link to="/search" className="font-bold text-spring">חזרה לחיפוש</Link>
      </div>
    );
  }

  const settlementName = settlementLabel(business);
  const open = isOpenNow(business);
  const offerLabel =
    business.template === "food" ? "תפריט" : business.template === "service" ? "שירותים" : "מוצרים";
  const showOffer = hasActiveOffer(business);
  const style = business.pageStyle ?? parsePageStyle(null);
  const businessPosts = postsForBusiness(business.id);

  if (business.template === "listing") {
    return <ListingDetailPage business={business} />;
  }

  return (
    <div className={`page-theme-${style.theme} pb-24`}>
      {isOwnBusiness && <OwnerWindow business={business} postCount={businessPosts.length} />}
      <BusinessHero
        business={business}
        style={style}
        badges={
          <>
            {business.openingHours.length > 0 && (
              <Badge tone={open ? "open" : "dark"}>{open ? "פתוח עכשיו" : "סגור כעת"}</Badge>
            )}
            <Badge tone="dark">👁 {formatViews(business.viewCount)} צפו</Badge>
            {showOffer && <Badge tone="gold">🎁 הטבה</Badge>}
            <LikeButton businessId={business.id} likeCount={business.likeCount} size="sm" />
            <ShareButton text={`תראו את ${business.name} ב"מרחב 90"`} tone="dark" />
          </>
        }
      >
        <Link
          to="/search"
          aria-label="חזרה לכל העסקים"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/30 backdrop-blur-sm"
        >
          →
        </Link>
      </BusinessHero>

      {/* quick info row */}
      <div className="mx-auto grid max-w-5xl grid-cols-3 gap-2 px-4 py-3">
        <a href={wazeLink(business)} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-1 rounded-xl bg-surface p-3 text-center shadow-soft">
          <span className="text-xl">🧭</span>
          <span className="text-xs font-semibold text-ink">ניווט</span>
        </a>
        <a href={whatsappLink(business.whatsapp || business.phone)} target="_blank" rel="noreferrer" onClick={() => addLead(business.id, "whatsapp")} className="flex flex-col items-center gap-1 rounded-xl bg-surface p-3 text-center shadow-soft">
          <span className="text-xl">💬</span>
          <span className="text-xs font-semibold text-ink">וואטסאפ</span>
        </a>
        <a href={telLink(business.phone)} onClick={() => addLead(business.id, "phone")} className="flex flex-col items-center gap-1 rounded-xl bg-surface p-3 text-center shadow-soft">
          <span className="text-xl">📞</span>
          <span className="text-xs font-semibold text-ink">התקשרו</span>
        </a>
      </div>

      <div className="mx-auto max-w-5xl px-4">
        {showOffer && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl bg-spring/10 p-4 text-ink">
            <span className="text-2xl">🎁</span>
            <div>
              <div className="text-sm font-bold">הטבה פעילה</div>
              <div className="text-sm">{business.offerText}</div>
            </div>
          </div>
        )}

        <div className="mb-4">
          <LoyaltyCard business={business} />
        </div>

        {/* gallery */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {(business.photoUrls ?? []).map((url, i) =>
            isVideoUrl(url) ? (
              <video
                key={i}
                src={url}
                className="h-20 w-28 shrink-0 rounded-xl object-cover"
                muted
                loop
                autoPlay
                playsInline
              />
            ) : (
              <img key={i} src={url} alt="" className="h-20 w-28 shrink-0 rounded-xl object-cover" />
            )
          )}
        </div>

        {/* tabs */}
        <div className="mt-4 flex gap-2 border-b border-border">
          {(
            [
              ["offer", offerLabel],
              ["about", "אודות"],
              ...(businessPosts.length ? ([["updates", `עדכונים (${businessPosts.length})`]] as [Tab, string][]) : []),
              ["reviews", `ביקורות (${business.reviewCount})`],
            ] as [Tab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`-mb-px border-b-2 px-3 py-2 text-sm font-bold transition-colors ${
                tab === key ? "border-spring text-spring" : "border-transparent text-muted"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="py-4">
          {tab === "offer" && business.template === "food" && <FoodTab businessId={business.id} menu={business.menu ?? []} cards={style.itemsLayout === "cards"} />}
          {tab === "offer" && business.template === "service" && (
            <ServicesTab business={business} services={business.services ?? []} />
          )}
          {tab === "offer" && business.template === "shop" && (
            <ShopTab businessId={business.id} products={business.products ?? []} cards={style.itemsLayout === "cards"} />
          )}
          {tab === "about" && (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-ink/90">{business.description}</p>
              <div className="rounded-xl bg-surface p-4 text-sm shadow-soft">
                <div className="font-bold text-ink">שעות פתיחה</div>
                {business.openingHours.length === 0 && (
                  <p className="mt-1 text-muted">לא פורסמו שעות. כדאי להתקשר לפני שמגיעים.</p>
                )}
                <ul className="mt-2 space-y-1 text-muted">
                  {business.openingHours.map((h, i) => (
                    <li key={i} className="flex justify-between">
                      <span>{dayName(h.day)}</span>
                      <span>{h.open} - {h.close}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-surface p-4 text-sm shadow-soft">
                <div className="font-bold text-ink">כתובת</div>
                <p className="mt-1 text-muted">{business.address && business.address !== settlementName ? `${business.address}, ${settlementName}` : settlementName}</p>
              </div>
            </div>
          )}
          {tab === "updates" && (
            <div className="space-y-3">
              {businessPosts.map((p) => (
                <div key={p.id} className="rounded-xl bg-surface p-4 shadow-soft">
                  <p className="text-sm leading-relaxed text-ink">{p.text}</p>
                  {p.imageUrl &&
                    (isVideoUrl(p.imageUrl) ? (
                      <video
                        src={p.imageUrl}
                        className="mt-2 max-h-72 w-full rounded-xl object-cover"
                        muted
                        loop
                        autoPlay
                        playsInline
                      />
                    ) : (
                      <img src={p.imageUrl} alt="" className="mt-2 max-h-72 w-full rounded-xl object-cover" />
                    ))}
                  <p className="mt-2 text-xs text-muted">
                    {new Date(p.createdAt).toLocaleDateString("he-IL", { day: "numeric", month: "long" })}
                  </p>
                </div>
              ))}
            </div>
          )}
          {tab === "reviews" && <ReviewsTab business={business} />}
        </div>
      </div>

      {business.template === "food" && <CartBar business={business} />}
      {business.template === "shop" && <CartBar business={business} />}

      {!cartOpen && <CustomerChatWidget business={business} />}

      <Footer />
    </div>
  );
}

function FoodTab({ businessId, menu, cards }: { businessId: string; menu: MenuItem[]; cards: boolean }) {
  const { addItem, items, businessId: cartBiz } = useCart();
  const shabbat = useShabbatMode();
  const grouped = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    menu.forEach((m) => {
      map.set(m.category, [...(map.get(m.category) ?? []), m]);
    });
    return map;
  }, [menu]);

  if (!menu.length) return <EmptyState text="התפריט עדיין לא עודכן." />;

  return (
    <div className="space-y-6">
      {[...grouped.entries()].map(([cat, list]) => (
        <div key={cat}>
          <h3 className="mb-2 font-bold text-ink">{cat}</h3>
          <div className={cards ? "grid grid-cols-2 gap-3 sm:grid-cols-3" : "space-y-2"}>
            {list.map((item) => {
              const qty =
                cartBiz === businessId
                  ? items.find((i) => i.menuItemId === item.id)?.quantity ?? 0
                  : 0;
              return (
                <ItemCard key={item.id} item={item} cards={cards}>
                  <QuantityButton qty={qty} itemId={item.id} disabled={shabbat} onAdd={() => addItem(businessId, item)} />
                </ItemCard>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// One dish or product, as a row or as a photo card - the owner chooses which.
function ItemCard({ item, cards, children }: { item: MenuItem | Product; cards: boolean; children: React.ReactNode }) {
  const description = "description" in item ? item.description : undefined;
  const details = (
    <div className="min-w-0 flex-1">
      <div className="font-semibold text-ink">{item.name}</div>
      {description && <div className="text-xs text-muted">{description}</div>}
      <div className="mt-1 text-sm font-bold text-spring">{item.price} ₪</div>
    </div>
  );
  if (cards) {
    return (
      <div className="flex flex-col overflow-hidden rounded-xl bg-surface shadow-soft">
        {item.image ? (
          <img src={item.image} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
        ) : (
          <div aria-hidden="true" className="h-14 w-full bg-gradient-to-br from-action to-spring-light" />
        )}
        <div className="flex flex-1 flex-col gap-2 p-3">
          {details}
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-surface p-3 shadow-soft">
      {item.image && <img src={item.image} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-lg object-cover" />}
      {details}
      {children}
    </div>
  );
}

function ShopTab({ businessId, products, cards }: { businessId: string; products: Product[]; cards: boolean }) {
  const { addItem, items, businessId: cartBiz } = useCart();
  const shabbat = useShabbatMode();
  if (!products.length) return <EmptyState text="הקטלוג עדיין לא עודכן." />;

  return (
    <div className={cards ? "grid grid-cols-2 gap-3 sm:grid-cols-3" : "space-y-2"}>
      {products.map((p) => {
        const qty = cartBiz === businessId ? items.find((i) => i.menuItemId === p.id)?.quantity ?? 0 : 0;
        return (
          <ItemCard key={p.id} item={p} cards={cards}>
            {!p.inStock ? (
              <span className="shrink-0 text-xs text-muted">לא במלאי</span>
            ) : (
              <QuantityButton qty={qty} itemId={p.id} disabled={shabbat} onAdd={() => addItem(businessId, p)} />
            )}
          </ItemCard>
        );
      })}
    </div>
  );
}

function QuantityButton({
  qty,
  itemId,
  disabled,
  onAdd,
}: {
  qty: number;
  itemId: string;
  disabled: boolean;
  onAdd: () => void;
}) {
  const { updateQuantity } = useCart();
  if (qty === 0) {
    return (
      <Button size="sm" className="shrink-0" disabled={disabled} title={disabled ? "זמין במוצאי שבת" : undefined} onClick={onAdd}>
        הוסיפו לסל
      </Button>
    );
  }
  const step = "flex h-9 w-9 items-center justify-center rounded-full border border-border bg-bg text-lg font-bold text-ink";
  return (
    <div className="flex shrink-0 items-center gap-2">
      <button type="button" aria-label="הוספת יחידה" disabled={disabled} onClick={onAdd} className={step}>+</button>
      <span className="min-w-5 text-center text-sm font-bold text-ink">{qty}</span>
      <button type="button" aria-label="הסרת יחידה" onClick={() => updateQuantity(itemId, qty - 1)} className={step}>−</button>
    </div>
  );
}

// Orders and bookings reach the business as a WhatsApp message - there is no
// payment or calendar behind them, so the business confirms with the customer.
const sendToBusiness = (business: Business, message: string) =>
  window.open(whatsappLink(business.whatsapp || business.phone, message), "_blank", "noopener");

const SLOTS = ["08:00", "09:30", "11:00", "12:30", "14:00", "15:30", "17:00", "18:30", "20:00"];

function ServicesTab({ business, services }: { business: Business; services: ServiceItem[] }) {
  const { addOrder } = useUser();
  const { addLead } = useBusinesses();
  const shabbat = useShabbatMode();
  const [selected, setSelected] = useState<ServiceItem | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  // Only offer times the business is actually open and that haven't passed.
  const nextDays = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 10 })
      .map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        d.setHours(0, 0, 0, 0);
        const slots = SLOTS.filter((t) => {
          const [h, m] = t.split(":").map(Number);
          const at = new Date(d);
          at.setHours(h, m);
          return at > now && (business.openingHours.length === 0 || isOpenNow(business, at));
        });
        return { date: d, slots };
      })
      .filter((d) => d.slots.length > 0)
      .slice(0, 7);
  }, [business]);

  const slots = nextDays.find((d) => d.date.toISOString() === date)?.slots ?? [];

  if (!services.length) return <EmptyState text="רשימת השירותים עדיין לא עודכנה." />;

  if (confirmed && selected && date && time) {
    return (
      <div className="rounded-2xl bg-success/10 p-6 text-center">
        <div className="text-3xl">✅</div>
        <h3 className="mt-2 font-bold text-ink">בקשת התור מוכנה בוואטסאפ</h3>
        <p className="mt-1 text-sm text-muted">
          {selected.name} · {new Date(date).toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "numeric" })} בשעה {time}
        </p>
        <p className="mt-2 text-sm text-ink">שלחו את ההודעה שנפתחה. התור נקבע אחרי ש{business.name} יאשרו לכם.</p>
        <Button size="sm" variant="secondary" className="mt-4" onClick={() => { setConfirmed(false); setSelected(null); setDate(null); setTime(null); }}>
          בקשת תור נוסף
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {services.map((s) => (
          <button
            key={s.id}
            onClick={() => setSelected(s)}
            className={`flex w-full items-center justify-between rounded-xl p-3 text-right shadow-soft transition-colors ${
              selected?.id === s.id ? "bg-action text-white" : "bg-surface text-ink"
            }`}
          >
            <div>
              <div className="font-semibold">{s.name}</div>
              <div className={`text-xs ${selected?.id === s.id ? "text-white/80" : "text-muted"}`}>
                {s.durationMinutes} דקות
              </div>
            </div>
            <div className="font-bold">{s.price > 0 ? `${s.price} ₪` : "ללא עלות"}</div>
          </button>
        ))}
      </div>

      {selected && (
        <div className="rounded-xl bg-surface p-4 shadow-soft">
          <div className="mb-2 font-bold text-ink">בחרו יום</div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {nextDays.map(({ date: d }) => {
              const iso = d.toISOString();
              const active = date === iso;
              return (
                <button
                  key={iso}
                  onClick={() => {
                    setDate(iso);
                    setTime(null);
                  }}
                  className={`shrink-0 rounded-xl px-3 py-2 text-center text-xs font-bold ${
                    active ? "bg-palm text-white" : "bg-bg text-ink"
                  }`}
                >
                  <div>{d.toLocaleDateString("he-IL", { weekday: "short" })}</div>
                  <div>{d.getDate()}/{d.getMonth() + 1}</div>
                </button>
              );
            })}
          </div>

          {date && (
            <>
              <div className="mb-2 mt-4 font-bold text-ink">בחרו שעה</div>
              <div className="flex flex-wrap gap-2">
                {slots.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTime(t)}
                    className={`rounded-full px-3 py-1.5 text-sm font-bold ${
                      time === t ? "bg-action text-white" : "bg-bg text-ink"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </>
          )}

          {date && time && (
            <Button
              fullWidth
              className="mt-4"
              disabled={shabbat}
              title={shabbat ? "זמין במוצאי שבת" : undefined}
              onClick={() => {
                const when = `${new Date(date).toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "numeric" })} בשעה ${time}`;
                sendToBusiness(business, `אשמח לקבוע תור: ${selected.name}, ${when}. אפשר לאשר?`);
                addLead(business.id, "whatsapp");
                addOrder({
                  businessId: business.id,
                  businessName: business.name,
                  summary: `בקשת תור: ${selected.name}, ${when}`,
                  pointsEarned: 15,
                });
                setConfirmed(true);
              }}
            >
              שליחת בקשת תור בוואטסאפ
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function ReviewsTab({ business }: { business: Business }) {
  const { addReview } = useBusinesses();
  const { hasReviewed, markReviewed } = useUser();
  const [writing, setWriting] = useState(false);
  const [author, setAuthor] = useState("");
  const [stars, setStars] = useState(5);
  const [text, setText] = useState("");
  const [thanked, setThanked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);

  const reviewed = hasReviewed(business.id);
  const reviews = business.reviews;

  const submit = async () => {
    if (!author.trim() || !text.trim() || submitting) return;
    setSubmitting(true);
    setFailed(false);
    try {
      await addReview(business.id, { authorName: author.trim(), rating: stars, text: text.trim() });
      markReviewed(business.id);
      setWriting(false);
      setThanked(true);
      setAuthor("");
      setText("");
      setStars(5);
    } catch (e) {
      console.error(e); // eslint-disable-line no-console
      setFailed(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      {(!reviewed || thanked) && (
        <div className="rounded-xl bg-surface p-4 shadow-soft">
          {thanked ? (
            <p className="text-sm font-semibold text-success">✅ תודה על הביקורת שלכם!</p>
          ) : !writing ? (
            <Button size="sm" onClick={() => setWriting(true)}>✍️ כתבו ביקורת</Button>
          ) : (
            <div className="space-y-2">
              <input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="השם שלכם"
                className="input"
              />
              <div className="flex gap-1 text-2xl">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setStars(n)}
                    aria-label={`${n} כוכבים`}
                    className={n <= stars ? "text-gold" : "text-border"}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={3}
                placeholder="איך היה? שתפו את החוויה שלכם..."
                className="input w-full resize-none"
              />
              <div className="flex gap-2">
                <Button size="sm" disabled={!author.trim() || !text.trim() || submitting} onClick={submit}>
                  {submitting ? "מפרסם..." : "פרסום ביקורת"}
                </Button>
                <button onClick={() => setWriting(false)} className="tap px-1 text-xs text-muted">ביטול</button>
              </div>
              {failed && (
                <p className="text-xs font-semibold text-red-600">הביקורת לא נשמרה. בדקו את החיבור לאינטרנט ונסו שוב.</p>
              )}
            </div>
          )}
        </div>
      )}
      {!reviews.length ? (
        <EmptyState text="עדיין אין ביקורות - היו הראשונים לכתוב!" />
      ) : (
        reviews.map((r) => (
          <div key={r.id} className="rounded-xl bg-surface p-4 shadow-soft">
            <div className="flex items-center justify-between">
              <span className="font-bold text-ink">{r.author}</span>
              <span className="text-gold">{"★".repeat(r.rating)}</span>
            </div>
            <p className="mt-1 text-sm text-muted">{r.text}</p>
          </div>
        ))
      )}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <div className="rounded-xl bg-surface p-8 text-center text-sm text-muted shadow-soft">{text}</div>;
}

function CartBar({ business }: { business: Business }) {
  const { businessId: cartBiz, items, total, count, clear } = useCart();
  const { addOrder } = useUser();
  const { addLead } = useBusinesses();
  const shabbat = useShabbatMode();
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="fixed inset-x-0 bottom-24 z-30 mx-auto max-w-5xl px-4" role="status">
        <div className="rounded-2xl bg-success-fill p-4 text-center text-sm font-semibold text-white shadow-float">
          ההזמנה מוכנה בוואטסאפ. שלחו אותה, ו{business.name} יאשרו לכם ויתאמו תשלום.
        </div>
      </div>
    );
  }

  if (cartBiz !== business.id || count === 0) return null;

  const sendOrder = () => {
    const lines = items.map((i) => `• ${i.name} × ${i.quantity} - ${i.price * i.quantity} ₪`).join("\n");
    sendToBusiness(business, `אשמח להזמין:\n${lines}\nסה"כ: ${total} ₪`);
    addLead(business.id, "whatsapp");
    addOrder({
      businessId: business.id,
      businessName: business.name,
      summary: count === 1 ? "הזמנה (פריט אחד)" : `הזמנה (${count} פריטים)`,
      pointsEarned: 15,
    });
    clear();
    setDone(true);
    setTimeout(() => setDone(false), 6000);
  };

  return (
    <div className="fixed inset-x-0 bottom-24 z-30 mx-auto max-w-5xl px-4">
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-palm-deep p-3 text-white shadow-float">
        <div className="shrink-0 text-sm font-bold whitespace-nowrap">
          {count === 1 ? "פריט אחד" : `${count} פריטים`}, {total} ₪
        </div>
        <Button size="sm" disabled={shabbat} title={shabbat ? "זמין במוצאי שבת" : undefined} onClick={sendOrder}>
          <span className="sm:hidden">הזמנה בוואטסאפ</span>
          <span className="hidden sm:inline">שליחת ההזמנה בוואטסאפ</span>
        </Button>
      </div>
    </div>
  );
}

function ListingDetailPage({ business }: { business: ReturnType<typeof useBusinesses>["businesses"][number] }) {
  const category = categoryById(business.categoryId);
  const settlementName = settlementLabel(business);
  const { addLead, myBusinessIds, removeBusiness } = useBusinesses();
  const navigate = useNavigate();
  const { isJobSaved, toggleSaveJob } = useUser();
  const d = business.listingDetails;
  const isJob = business.categoryId === "jobs";
  const saved = isJobSaved(business.id);

  const logLead = (channel: "whatsapp" | "phone") => addLead(business.id, channel);

  return (
    <div className="pb-24">
      <div className="relative flex h-44 flex-col justify-end p-4 text-white">
        <img
          src={coverImage(business)}
          alt={business.name}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-black/0" />
        <Link to="/search" className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/30">→</Link>
        <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
          <ShareButton text={`תראו את "${business.name}" ב"מרחב 90"`} tone="dark" />
          {isJob && (
            <button
              onClick={() => toggleSaveJob(business.id)}
              aria-label={saved ? "הסרה מהשמורים" : "שמירת המשרה"}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-black/30 text-lg"
            >
              {saved ? "★" : "☆"}
            </button>
          )}
        </div>
        <div className="relative z-10">
          <Badge tone="dark">{category?.name}</Badge>
          <h1 className="font-display mt-1 text-xl font-bold">{business.name}</h1>
          <div className="text-sm opacity-90">{settlementName}</div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl space-y-4 px-4 py-4">
        {business.photoUrls && business.photoUrls.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {business.photoUrls.map((url, i) => (
              <img key={i} src={url} alt="" className="h-20 w-28 shrink-0 rounded-xl object-cover" />
            ))}
          </div>
        )}

        {d && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {d.price !== undefined && (
              <Stat label={business.listingKind === "job" ? "שכר" : business.listingKind === "rent" ? "שכירות לחודש" : "מחיר"} value={`${d.price.toLocaleString("he-IL")} ₪`} />
            )}
            {d.rooms !== undefined && <Stat label="חדרים" value={String(d.rooms)} />}
            {d.sizeSqm !== undefined && <Stat label="מ״ר" value={String(d.sizeSqm)} />}
            {d.floor !== undefined && <Stat label="קומה" value={String(d.floor)} />}
            {d.employmentType && <Stat label="סוג משרה" value={d.employmentType} />}
            {(business.leadCount ?? 0) > 0 && <Stat label="פניות" value={String(business.leadCount)} />}
          </div>
        )}

        <p className="rounded-xl bg-surface p-4 text-sm leading-relaxed text-ink/90 shadow-soft">
          {business.description}
        </p>

        <div className="grid grid-cols-3 gap-2">
          <a href={wazeLink(business)} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-1 rounded-xl bg-surface p-3 text-center shadow-soft">
            <span className="text-xl">🧭</span><span className="text-xs font-semibold">ניווט</span>
          </a>
          <a href={whatsappLink(business.whatsapp || business.phone)} target="_blank" rel="noreferrer" onClick={() => logLead("whatsapp")} className="flex flex-col items-center gap-1 rounded-xl bg-surface p-3 text-center shadow-soft">
            <span className="text-xl">💬</span><span className="text-xs font-semibold">וואטסאפ</span>
          </a>
          <a href={telLink(business.phone)} onClick={() => logLead("phone")} className="flex flex-col items-center gap-1 rounded-xl bg-surface p-3 text-center shadow-soft">
            <span className="text-xl">📞</span><span className="text-xs font-semibold">התקשרו</span>
          </a>
        </div>

        {myBusinessIds.includes(business.id) && (
          <div className="rounded-xl bg-surface p-4 shadow-soft">
            <div className="mb-3 rounded-xl bg-palm-deep p-4"><OwnerStats business={business} /></div>
            <div className="text-sm font-bold text-ink">זו המודעה שלכם</div>
            {d?.publishedUntil && (
              <p className="mt-1 text-xs text-muted">
                {new Date(d.publishedUntil).getTime() > Date.now() ? "מפורסמת עד " : "לא מוצגת לאחרים מאז "}
                {new Date(d.publishedUntil).toLocaleDateString("he-IL")}
              </p>
            )}
            <ConfirmDelete
              label="הסרת המודעה"
              question="למחוק את המודעה לצמיתות?"
              onDelete={async () => {
                await removeBusiness(business.id);
                navigate("/account");
              }}
            />
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface p-3 text-center shadow-soft">
      <div className="text-xs text-muted">{label}</div>
      <div className="font-bold text-ink">{value}</div>
    </div>
  );
}
