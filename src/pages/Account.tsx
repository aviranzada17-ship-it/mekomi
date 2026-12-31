import { useState } from "react";
import { Link } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { useBusinesses } from "../context/BusinessesContext";
import { useRaffles } from "../context/RafflesContext";
import { usePropertyRequests } from "../context/PropertyRequestsContext";
import { BusinessCard } from "../components/BusinessCard";
import { PushNotificationsToggle } from "../components/PushNotificationsToggle";
import { Button } from "../components/ui/Button";
import { categoryById } from "../data/categories";
import { settlements } from "../data/settlements";
import { isFreeNow } from "../lib/pricing";

const LEVELS = [
  { min: 0, label: "חבר/ת קהילה", icon: "🌱" },
  { min: 50, label: "תומך/ת מקומי/ת", icon: "🌿" },
  { min: 150, label: "שגריר/ת האזור", icon: "🌳" },
  { min: 400, label: "אלוף/ת מקומי", icon: "🏆" },
];

export function Account() {
  const {
    points,
    likedIds,
    orders,
    joinedRaffleIds,
    referralCode,
    justClaimedReferralBonus,
    dismissReferralBonusNotice,
    priceAlerts,
    removePriceAlert,
  } = useUser();
  const { businesses, myBusinessIds } = useBusinesses();
  const { raffles } = useRaffles();
  const { myRequests, removeRequest } = usePropertyRequests();
  const [linkCopied, setLinkCopied] = useState(false);

  const referralLink = `${window.location.origin}${window.location.pathname}?ref=${referralCode}`;
  const copyReferralLink = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  const level = [...LEVELS].reverse().find((l) => points >= l.min) ?? LEVELS[0];
  const nextLevel = LEVELS.find((l) => l.min > points);
  const likedBusinesses = businesses.filter((b) => likedIds.includes(b.id));
  const myBusinesses = businesses.filter((b) => myBusinessIds.includes(b.id));

  const matchesByRequest = myRequests.map((req) => ({
    request: req,
    matches: businesses.filter((b) => {
      if (b.template !== "listing" || b.listingKind !== req.kind) return false;
      if (req.settlementId && b.settlementId !== req.settlementId) return false;
      if (req.minRooms !== undefined && (b.listingDetails?.rooms ?? 0) < req.minRooms) return false;
      if (req.maxPrice !== undefined && b.listingDetails?.price !== undefined && b.listingDetails.price > req.maxPrice) return false;
      return true;
    }),
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 pb-24">
      {justClaimedReferralBonus && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-xl bg-success/10 p-3">
          <span className="text-sm font-bold text-success">🎉 קיבלתם 10 נקודות בונוס על הצטרפות מהפניה!</span>
          <button onClick={dismissReferralBonusNotice} aria-label="סגירה" className="tap px-1 text-xs text-muted">✕</button>
        </div>
      )}

      <h1 className="font-display text-2xl font-bold text-ink">האזור האישי שלי</h1>
      <p className="mt-1 text-sm text-muted">הנקודות, הלייקים וההזמנות שלכם במקום אחד</p>

      <div className="mt-5 flex flex-wrap items-center gap-4 rounded-2xl bg-surface p-5 shadow-soft">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gold/20 text-3xl">
          {level.icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs text-muted">הדרגה שלכם</div>
          <div className="text-lg font-bold text-ink">{level.label}</div>
          <div className="text-sm font-semibold text-spring">{points} נקודות</div>
          {nextLevel && (
            <div className="mt-1 text-xs text-muted">
              עוד {nextLevel.min - points} נקודות לדרגת "{nextLevel.label}" {nextLevel.icon}
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4">
        <StatTile label="נקודות" value={points} icon="⭐" />
        <StatTile label="מקומות שאהבתי" value={likedBusinesses.length} icon="❤️" />
        <StatTile label="הזמנות ותורים" value={orders.length} icon="🧾" />
      </div>

      <div className="mt-4 rounded-2xl bg-bg px-4 py-3 text-xs text-muted">
        💡 כל לייק שווה 5 נקודות, כל הזמנה או תור שווה 15 נקודות. עסקים שמקבלים הרבה לייקים עולים
        לראש רשימות החיפוש — ככה כולנו מחזקים את העסקים המקומיים ביחד.
      </div>

      <div className="mt-4">
        <PushNotificationsToggle
          withSettlementPicker
          description="עדכונים חדשים בלוח הקהילתי של היישוב שבחרתם"
        />
      </div>

      <section className="mt-6">
        <h2 className="mb-3 font-display text-lg font-bold text-ink">❤️ המקומות שאהבתי</h2>
        {likedBusinesses.length === 0 ? (
          <div className="rounded-xl bg-surface p-6 text-center text-sm text-muted shadow-soft">
            עוד לא סימנתם לייק לאף עסק. מצאו עסקים שאתם אוהבים ותנו להם ❤️!
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {likedBusinesses.map((b) => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-6">
        <h2 className="mb-3 font-display text-lg font-bold text-ink">🧾 הזמנות ותורים אחרונים</h2>
        {orders.length === 0 ? (
          <div className="rounded-xl bg-surface p-6 text-center text-sm text-muted shadow-soft">
            עדיין לא ביצעתם הזמנה או קביעת תור דרך המערכת.
          </div>
        ) : (
          <div className="space-y-2">
            {orders.map((o) => (
              <div key={o.id} className="flex items-center justify-between rounded-xl bg-surface p-3 shadow-soft">
                <div>
                  <div className="text-sm font-bold text-ink">{o.businessName}</div>
                  <div className="text-xs text-muted">{o.summary}</div>
                </div>
                <div className="text-left text-xs text-muted">
                  <div>{new Date(o.date).toLocaleDateString("he-IL")}</div>
                  <div className="font-bold text-success">+{o.pointsEarned} נק'</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {joinedRaffleIds.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 font-display text-lg font-bold text-ink">🎁 ההגרלות שלי</h2>
          <div className="space-y-2">
            {raffles
              .filter((r) => joinedRaffleIds.includes(r.id))
              .map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-xl bg-surface p-3 shadow-soft">
                  <div>
                    <div className="text-sm font-bold text-ink">{r.title}: {r.prize}</div>
                    <div className="text-xs text-muted">בחסות {r.sponsorName}</div>
                  </div>
                  <div className="text-xs font-bold text-success">✅ רשום/ה</div>
                </div>
              ))}
          </div>
        </section>
      )}

      <section className="mt-6 rounded-2xl bg-surface p-5 shadow-soft">
        <h2 className="mb-2 font-display text-lg font-bold text-ink">🎁 הזמינו חברים</h2>
        <p className="mb-3 text-sm text-muted">
          כל חבר/ה שמצטרף/ת עם הקישור שלכם מקבל/ת 10 נקודות בונוס מתנה.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <input readOnly value={referralLink} className="input min-w-0 flex-1 text-xs" />
          <Button size="sm" onClick={copyReferralLink}>{linkCopied ? "הקישור הועתק! ✓" : "העתקת קישור"}</Button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`מצטרפים אליי ל"מרחב 90" - פלטפורמת העסקים של הבקעה, עמק בית שאן והמעיינות ועמק הירדן! ${referralLink}`)}`}
            target="_blank"
            rel="noreferrer"
          >
            <Button size="sm" variant="secondary">📤 שיתוף בוואטסאפ</Button>
          </a>
        </div>
      </section>

      {priceAlerts.length > 0 && (
        <section className="mt-6 rounded-2xl bg-surface p-5 shadow-soft">
          <h2 className="mb-2 font-display text-lg font-bold text-ink">🔔 התראות שמורות</h2>
          <div className="space-y-2">
            {priceAlerts.map((a) => {
              const cat = categoryById(a.categoryId);
              const settlement = settlements.find((s) => s.id === a.settlementId);
              const newMatches = businesses.filter((b) => {
                if (b.categoryId !== a.categoryId || new Date(b.createdAt) <= new Date(a.createdAt)) return false;
                if (a.settlementId && b.settlementId !== a.settlementId) return false;
                const price = b.listingDetails?.price;
                return a.maxPrice === undefined || price === undefined || price <= a.maxPrice;
              }).length;
              return (
                <div key={a.id} className="flex items-center justify-between rounded-xl bg-bg p-3">
                  <div className="text-sm text-ink">
                    {cat ? cat.name : a.categoryId}
                    {settlement && ` · ${settlement.name}`}
                    {a.maxPrice && ` · עד ₪${a.maxPrice}`}
                    <div className="text-xs text-muted">
                      {newMatches > 0 ? (
                        <Link
                          to={`/search?category=${a.categoryId}${a.settlementId ? `&settlement=${a.settlementId}` : ""}`}
                          className="font-bold text-success"
                        >
                          {newMatches === 1 ? "תוצאה חדשה אחת" : `${newMatches} תוצאות חדשות`} מאז ששמרתם
                        </Link>
                      ) : (
                        "עוד אין תוצאות חדשות"
                      )}
                    </div>
                  </div>
                  <button onClick={() => removePriceAlert(a.id)} className="tap text-xs text-muted">הסרה ✕</button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {myRequests.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 font-display text-lg font-bold text-ink">🏠 חיפוש דירה - הבקשות שלי</h2>
          <div className="space-y-4">
            {matchesByRequest.map(({ request, matches }) => {
              const settlement = settlements.find((s) => s.id === request.settlementId);
              return (
                <div key={request.id} className="rounded-2xl bg-surface p-4 shadow-soft">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm text-ink">
                      <strong>{request.kind === "rent" ? "להשכרה" : "לקנייה"}</strong>
                      {settlement && ` · ${settlement.name}`}
                      {request.minRooms && ` · ${request.minRooms}+ חדרים`}
                      {request.maxPrice && ` · עד ₪${request.maxPrice.toLocaleString("he-IL")}`}
                    </div>
                    <button onClick={() => removeRequest(request.id)} className="tap text-xs text-muted">הסרה ✕</button>
                  </div>
                  {matches.length === 0 ? (
                    <p className="mt-2 text-xs text-muted">עדיין אין התאמה - נעדכן אתכם כאן ברגע שתתפרסם דירה מתאימה.</p>
                  ) : (
                    <>
                      <p className="mt-2 text-xs font-semibold text-success">✅ נמצאו {matches.length} התאמות!</p>
                      <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {matches.map((b) => (
                          <BusinessCard key={b.id} business={b} />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="mt-6 rounded-2xl bg-surface p-5 shadow-soft">
        <h2 className="mb-2 font-display text-lg font-bold text-ink">💼 העסקים שלי</h2>
        {myBusinesses.length === 0 ? (
          <>
            <p className="mb-3 text-sm text-muted">עדיין לא פרסמתם עסק באפליקציה.</p>
            <Link to="/new-business">
              <Button>{isFreeNow() ? "פרסמו עסק חדש בחינם" : "פרסמו עסק חדש"}</Button>
            </Link>
          </>
        ) : (
          <>
            <ul className="mb-3 space-y-1 text-sm text-ink">
              {myBusinesses.map((b) => (
                <li key={b.id}>
                  <Link to={b.template === "listing" ? `/business/${b.id}` : `/dashboard?business=${encodeURIComponent(b.id)}`} className="font-semibold text-spring hover:underline">{b.name}</Link>
                </li>
              ))}
            </ul>
            <Link to="/dashboard">
              <Button variant="secondary">לאזור האישי של העסק</Button>
            </Link>
          </>
        )}
      </section>
    </div>
  );
}

function StatTile({ label, value, icon }: { label: string; value: number; icon: string }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl bg-surface p-3 shadow-soft sm:p-4">
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 flex items-center gap-1 text-xl sm:text-2xl font-bold text-ink">
        <span>{icon}</span> {value}
      </div>
    </div>
  );
}
