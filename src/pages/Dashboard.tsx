import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useBusinesses } from "../context/BusinessesContext";
import { useRaffles } from "../context/RafflesContext";
import { useStories } from "../context/StoriesContext";
import { useBusinessPosts } from "../context/BusinessPostsContext";
import { respond, proactiveTips, type ChatMessage } from "../lib/aiAssistant";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { PhotoUploader } from "../components/PhotoUploader";
import { AdMediaUploader } from "../components/AdMediaUploader";
import { ItemsManager } from "../components/ItemsManager";
import { PushNotificationsToggle } from "../components/PushNotificationsToggle";

function pseudoWeeklyViews(seed: number) {
  const base = Math.max(10, Math.round(seed / 20));
  return Array.from({ length: 7 }).map((_, i) => {
    const wiggle = Math.sin(seed + i * 1.7) * 0.3 + 1;
    return Math.max(4, Math.round((base / 7) * wiggle * (1 + i * 0.05)));
  });
}

const STORY_EMOJIS = ["🍞", "☕", "🔥", "🎉", "✨", "🛍️", "📦", "⏰"];
const MAX_AD_SLOTS = 8;

export function Dashboard() {
  const { businesses, myBusinessIds, updateBusiness } = useBusinesses();
  const { addRaffle } = useRaffles();
  const { storyForBusiness, addStory } = useStories();
  const { postsForBusiness, addPost, removePost } = useBusinessPosts();
  const myBusinesses = businesses.filter((b) => myBusinessIds.includes(b.id) && b.template !== "listing");
  const demoPool = businesses.filter((b) => b.template !== "listing");

  const [selectedId, setSelectedId] = useState(myBusinesses[0]?.id ?? demoPool[0]?.id ?? "");
  const business = businesses.find((b) => b.id === selectedId);

  useEffect(() => {
    if (!selectedId || !businesses.some((b) => b.id === selectedId)) {
      setSelectedId(myBusinesses[0]?.id ?? demoPool[0]?.id ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myBusinesses, demoPool]);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);

  const [premiumConfirming, setPremiumConfirming] = useState(false);
  const [raffleForm, setRaffleForm] = useState({ prize: "", minPoints: "5", days: "30" });
  const [rafflePaying, setRafflePaying] = useState(false);
  const [raffleLaunched, setRaffleLaunched] = useState(false);
  const [storyEmoji, setStoryEmoji] = useState(STORY_EMOJIS[0]);
  const [storyText, setStoryText] = useState("");
  const [storyPosted, setStoryPosted] = useState(false);
  const [loyaltyGoal, setLoyaltyGoal] = useState("5");
  const [loyaltyReward, setLoyaltyReward] = useState("");
  const [loyaltySaved, setLoyaltySaved] = useState(false);
  const [offerText, setOfferText] = useState("");
  const [offerSaved, setOfferSaved] = useState(false);
  const [adMode, setAdMode] = useState<"quick" | "custom" | null>(null);
  const [adTitleDraft, setAdTitleDraft] = useState("");
  const [adMediaDraft, setAdMediaDraft] = useState<string | undefined>(undefined);
  const [postText, setPostText] = useState("");
  const [postImageDraft, setPostImageDraft] = useState<string[]>([]);
  const [postError, setPostError] = useState("");
  const [postSubmitting, setPostSubmitting] = useState(false);

  const weekly = useMemo(
    () => (business ? pseudoWeeklyViews(business.viewCount || 100) : []),
    [business]
  );

  if (!business) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-xl font-bold text-ink">אין לכם עדיין עסק מפורסם</h1>
        <p className="mt-2 text-sm text-muted">פרסמו עסק כדי לראות כאן את הדשבורד האישי שלכם.</p>
        <Link to="/new-business"><Button className="mt-4">פרסום עסק חדש</Button></Link>
      </div>
    );
  }

  const isOwned = myBusinessIds.includes(business.id);
  const isPremium = !!business.isPremium;
  const premiumUntilLabel = business.premiumUntil
    ? new Date(business.premiumUntil).toLocaleDateString("he-IL", { day: "numeric", month: "long" })
    : null;
  const activeStory = storyForBusiness(business.id);
  const now = Date.now();
  const isAdActive = !!business.adFeaturedUntil && new Date(business.adFeaturedUntil).getTime() > now;
  const adUntilLabel = isAdActive
    ? new Date(business.adFeaturedUntil!).toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" })
    : null;
  const activeAdSlots = businesses.filter(
    (b) => b.adFeaturedUntil && new Date(b.adFeaturedUntil).getTime() > now
  ).length;
  const adSlotsAvailable = isAdActive || activeAdSlots < MAX_AD_SLOTS;

  const send = () => {
    if (!input.trim()) return;
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", text: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setThinking(true);
    setTimeout(() => {
      const reply = respond(business, userMsg.text);
      setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "assistant", text: reply }]);
      setThinking(false);
    }, 900);
  };

  const confirmPremium = () => {
    const until = new Date();
    until.setDate(until.getDate() + 30);
    updateBusiness(business.id, { isPremium: true, premiumUntil: until.toISOString() });
    setPremiumConfirming(false);
  };

  const cancelPremium = () => updateBusiness(business.id, { isPremium: false, premiumUntil: undefined });

  const claimQuickAd = () => {
    const until = new Date();
    until.setHours(until.getHours() + 24);
    updateBusiness(business.id, { adFeaturedUntil: until.toISOString(), adTitle: undefined, adMediaUrl: undefined });
    setAdMode(null);
  };

  const claimCustomAd = () => {
    if (!adTitleDraft.trim()) return;
    const until = new Date();
    until.setHours(until.getHours() + 24);
    updateBusiness(business.id, {
      adFeaturedUntil: until.toISOString(),
      adTitle: adTitleDraft.trim(),
      adMediaUrl: adMediaDraft,
    });
    setAdMode(null);
    setAdTitleDraft("");
    setAdMediaDraft(undefined);
  };

  const cancelAdSlot = () =>
    updateBusiness(business.id, { adFeaturedUntil: undefined, adTitle: undefined, adMediaUrl: undefined });

  const confirmRaffleLaunch = () => {
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + (Number(raffleForm.days) || 30));
    addRaffle({
      title: "הגרלה שבועית",
      prize: raffleForm.prize || "הטבה מפנקת",
      sponsorName: business.name,
      sponsorBusinessId: business.id,
      minPoints: Number(raffleForm.minPoints) || 5,
      deadline: deadline.toISOString(),
      emoji: "🎁",
    });
    setRafflePaying(false);
    setRaffleLaunched(true);
    setRaffleForm({ prize: "", minPoints: "5", days: "30" });
  };

  const postStory = () => {
    if (!storyText.trim()) return;
    addStory(business.id, storyEmoji, storyText.trim());
    setStoryText("");
    setStoryPosted(true);
    setTimeout(() => setStoryPosted(false), 3000);
  };

  const saveLoyalty = () => {
    if (!loyaltyReward.trim()) return;
    updateBusiness(business.id, { loyaltyGoal: Number(loyaltyGoal) || 5, loyaltyReward: loyaltyReward.trim() });
    setLoyaltySaved(true);
    setTimeout(() => setLoyaltySaved(false), 3000);
  };

  const disableLoyalty = () => updateBusiness(business.id, { loyaltyGoal: undefined, loyaltyReward: undefined });

  const saveOffer = () => {
    if (!offerText.trim()) return;
    updateBusiness(business.id, { offerText: offerText.trim() });
    setOfferText("");
    setOfferSaved(true);
    setTimeout(() => setOfferSaved(false), 3000);
  };

  const disableOffer = () => updateBusiness(business.id, { offerText: undefined, offerExpiresAt: undefined });

  const savePhotos = (urls: string[]) => updateBusiness(business.id, { photoUrls: urls });

  const submitPost = async () => {
    if (!postText.trim()) return;
    setPostSubmitting(true);
    setPostError("");
    try {
      await addPost(business.id, postText.trim(), postImageDraft[0]);
      setPostText("");
      setPostImageDraft([]);
    } catch (e) {
      setPostError(e instanceof Error ? e.message : "הפרסום נכשל, נסו שוב.");
    } finally {
      setPostSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 pb-24">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">ניהול העסק שלי</h1>
          <p className="text-sm text-muted">נהלו את העסק שלכם וקבלו טיפים לשיווק מה-AI</p>
        </div>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="input max-w-[220px]"
        >
          {demoPool.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name} {myBusinessIds.includes(b.id) ? "(שלי)" : "(דמו)"}
            </option>
          ))}
        </select>
      </div>

      {!isOwned && (
        <div className="mb-4 rounded-xl bg-gold/15 px-4 py-2 text-xs font-semibold text-ink">
          💡 מצב תצוגה לדוגמה - בחרתם עסק קיים כדי להתנסות בדשבורד. העסקים שתפרסמו בעצמכם יתווספו כאן אוטומטית.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="צפיות" value={business.viewCount.toLocaleString("he-IL")} icon="👁" />
        <StatCard label="דירוג" value={business.rating ? business.rating.toFixed(1) : "—"} icon="★" />
        <StatCard label="פניות מלקוחות" value={String(business.leadCount ?? 0)} icon="📞" />
      </div>

      {isOwned && (
        <div className="mt-4">
          <PushNotificationsToggle
            label="קבלו התראות על פניות חדשות"
            description="נודיע לכם ברגע שמישהו יוצר קשר עם העסק או משאיר ביקורת"
          />
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl bg-surface p-4 shadow-soft lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-bold text-ink">צפיות בשבוע האחרון</h2>
            <Badge tone={isPremium ? "coral" : "muted"}>{isPremium ? "פרימיום פעיל" : "פרסום בסיסי"}</Badge>
          </div>
          <div className="flex h-32 gap-2">
            {weekly.map((v, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <div
                  className="w-full min-h-[6px] rounded-t-md"
                  style={{ height: `${Math.min(100, v * 3)}%`, background: "linear-gradient(180deg,#D5B983,#C46D51)" }}
                />
                <span className="text-[10px] text-muted">{["א", "ב", "ג", "ד", "ה", "ו", "ש"][i]}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">
            💡 כל פנייה (שיחה/וואטסאפ) שמגיעה מ"דרוש לי שירות עכשיו" נספרת כאן - ככה נראה הערך לפני שגובים על זה עמלה.
          </p>
        </div>

        <div className="rounded-2xl bg-surface p-4 shadow-soft">
          <h2 className="mb-2 font-bold text-ink">שדרוג פרימיום ⭐</h2>
          {isPremium ? (
            <>
              <p className="mb-3 text-xs text-muted">
                אתם מומלצים! תג "מומלץ" + מיקום מוביל בחיפוש ובקרוסלת הבית{premiumUntilLabel ? ` - בתוקף עד ${premiumUntilLabel}` : ""}.
              </p>
              <Button variant="secondary" fullWidth onClick={cancelPremium}>ביטול פרימיום</Button>
            </>
          ) : premiumConfirming ? (
            <>
              <p className="mb-3 text-xs text-muted">
                ₪49 לחודש - תג "מומלץ", מיקום מוביל בחיפוש והופעה בקרוסלת העסקים המומלצים בעמוד הבית.
              </p>
              <Button variant="success" fullWidth onClick={confirmPremium}>אישור תשלום (דמו)</Button>
              <button onClick={() => setPremiumConfirming(false)} className="mt-2 w-full text-center text-xs text-muted">
                ביטול
              </button>
            </>
          ) : (
            <>
              <p className="mb-3 text-xs text-muted">
                ₪49 לחודש - מיקום מובלט + הופעה בקרוסלת העסקים המומלצים בעמוד הבית.
              </p>
              <Button fullWidth onClick={() => setPremiumConfirming(true)}>שדרגו לפרימיום</Button>
            </>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl bg-surface p-4 shadow-soft">
          <h2 className="mb-1 font-bold text-ink">🎁 מימון הגרלה לעסק שלכם</h2>
          <p className="mb-3 text-xs text-muted">
            ₪99 לחודש - ההגרלה שלכם תופיע ב"אזור ההגרלות" בעמוד הבית ותושבים ייכנסו לאפליקציה כדי להשתתף.
          </p>

          {raffleLaunched ? (
            <div className="rounded-xl bg-success/10 p-3 text-center text-sm font-bold text-success">
              ✅ ההגרלה שלכם חיה עכשיו באפליקציה!
            </div>
          ) : rafflePaying ? (
            <div className="space-y-2">
              <p className="text-xs text-muted">
                "{raffleForm.prize || "הטבה מפנקת"}" · מינימום {raffleForm.minPoints} נקודות · {raffleForm.days} ימים
              </p>
              <Button variant="success" fullWidth onClick={confirmRaffleLaunch}>אישור תשלום (דמו) - ₪99</Button>
              <button onClick={() => setRafflePaying(false)} className="w-full text-center text-xs text-muted">ביטול</button>
            </div>
          ) : (
            <div className="space-y-2">
              <input
                value={raffleForm.prize}
                onChange={(e) => setRaffleForm((f) => ({ ...f, prize: e.target.value }))}
                placeholder='הפרס (לדוגמה: "ארוחה זוגית")'
                className="input"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={raffleForm.minPoints}
                  onChange={(e) => setRaffleForm((f) => ({ ...f, minPoints: e.target.value }))}
                  placeholder="נקודות מינימום"
                  className="input"
                />
                <input
                  type="number"
                  value={raffleForm.days}
                  onChange={(e) => setRaffleForm((f) => ({ ...f, days: e.target.value }))}
                  placeholder="משך בימים"
                  className="input"
                />
              </div>
              <Button fullWidth disabled={!raffleForm.prize.trim()} onClick={() => setRafflePaying(true)}>
                יצירת הגרלה
              </Button>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-surface p-4 shadow-soft">
          <h2 className="mb-1 font-bold text-ink">✨ סטורי יומי</h2>
          <p className="mb-3 text-xs text-muted">
            עדכון קצר שמופיע בראש עמוד הבית ונעלם אוטומטית אחרי 24 שעות - מעולה למבצע של היום.
          </p>
          {activeStory && (
            <div className="mb-2 rounded-xl bg-bg px-3 py-2 text-xs text-ink">
              הסטורי הפעיל שלכם: {activeStory.emoji} {activeStory.text}
            </div>
          )}
          <div className="mb-2 flex flex-wrap gap-1.5">
            {STORY_EMOJIS.map((e) => (
              <button
                key={e}
                onClick={() => setStoryEmoji(e)}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-base ${
                  storyEmoji === e ? "bg-coral/20 ring-2 ring-coral" : "bg-bg"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={storyText}
              onChange={(e) => setStoryText(e.target.value)}
              placeholder='לדוגמה: "היום טרי: לחם מחמצת"'
              maxLength={60}
              className="input min-w-0 flex-1"
            />
            <Button size="sm" disabled={!storyText.trim()} onClick={postStory}>פרסום</Button>
          </div>
          {storyPosted && <p className="mt-2 text-xs font-semibold text-success">✅ הסטורי פורסם ל-24 שעות</p>}
        </div>

        <div className="rounded-2xl bg-surface p-4 shadow-soft">
          <h2 className="mb-1 font-bold text-ink">🎟️ כרטיס נאמנות</h2>
          {business.loyaltyGoal && business.loyaltyReward ? (
            <div>
              <p className="mb-2 text-sm text-muted">
                פעיל: {business.loyaltyGoal} חותמות ל"{business.loyaltyReward}"
              </p>
              <Button size="sm" variant="ghost" onClick={disableLoyalty}>בטל כרטיס נאמנות</Button>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-muted">כל הזמנה/תור מוסיף חותמת אוטומטית ללקוח - מעולה לעידוד חזרה.</p>
              <div className="flex items-center gap-2">
                <label className="text-xs text-muted">
                  חותמות
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={loyaltyGoal}
                    onChange={(e) => setLoyaltyGoal(e.target.value)}
                    className="input mt-1 w-20"
                  />
                </label>
                <input
                  value={loyaltyReward}
                  onChange={(e) => setLoyaltyReward(e.target.value)}
                  placeholder="ההטבה, לדוגמה: קפה חינם"
                  className="input min-w-0 flex-1"
                />
              </div>
              <Button size="sm" fullWidth disabled={!loyaltyReward.trim()} onClick={saveLoyalty}>
                הפעלת כרטיס נאמנות
              </Button>
            </div>
          )}
          {loyaltySaved && <p className="mt-2 text-xs font-semibold text-success">✅ כרטיס הנאמנות נשמר ופעיל</p>}
        </div>

        <div className="rounded-2xl bg-surface p-4 shadow-soft">
          <h2 className="mb-1 font-bold text-ink">🎁 הטבה ללקוחות חדשים</h2>
          {business.offerText ? (
            <div>
              <p className="mb-2 text-sm text-muted">פעיל: "{business.offerText}"</p>
              <Button size="sm" variant="ghost" onClick={disableOffer}>בטלו את ההטבה</Button>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-muted">
                עסקים עם הטבה פעילה בולטים יותר בחיפוש ומושכים יותר לקוחות חדשים.
              </p>
              <input
                value={offerText}
                onChange={(e) => setOfferText(e.target.value)}
                placeholder='לדוגמה: "10% הנחה בביקור הראשון"'
                className="input"
              />
              <Button size="sm" fullWidth disabled={!offerText.trim()} onClick={saveOffer}>
                הפעלת ההטבה
              </Button>
            </div>
          )}
          {offerSaved && <p className="mt-2 text-xs font-semibold text-success">✅ ההטבה פעילה ומוצגת בדף העסק</p>}
        </div>

        <div className="rounded-2xl bg-surface p-4 shadow-soft">
          <h2 className="mb-1 font-bold text-ink">📣 קרוסלת פרסום בעמוד הבית</h2>
          {isAdActive ? (
            <div>
              <p className="mb-2 text-sm text-muted">
                מוצגים כרגע בקרוסלה בעמוד הבית{business.adTitle ? "" : " עם פרטי העסק שלכם"}, עד השעה {adUntilLabel}.
              </p>
              <Button size="sm" variant="ghost" onClick={cancelAdSlot}>הסירו מהקרוסלה</Button>
            </div>
          ) : !adSlotsAvailable ? (
            <p className="text-xs text-muted">
              כל המקומות בקרוסלה תפוסים כרגע ({MAX_AD_SLOTS} מתוך {MAX_AD_SLOTS}) - כל שקופית מתפנה אחרי 24 שעות, נסו שוב בקרוב.
            </p>
          ) : adMode === null ? (
            <div className="space-y-2">
              <p className="text-xs text-muted">
                בחינם במבצע ההשקה, לכל שקופית 24 שעות ואז היא מתפנה לעסק הבא - מספר המקומות מוגבל, מי שתופס תופס
                ({activeAdSlots}/{MAX_AD_SLOTS} תפוסים). אפשר לפרסם מה שבא לכם, כולל רילס.
              </p>
              <div className="flex gap-2">
                <Button size="sm" fullWidth onClick={claimQuickAd}>
                  פרסום מהיר (פרטי העסק שלי)
                </Button>
                <Button size="sm" variant="ghost" fullWidth onClick={() => setAdMode("custom")}>
                  פרסומת מותאמת אישית
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-muted">
                כתבו כל מה שתרצו לפרסם, והוסיפו תמונה או רילס - זה יוצג 24 שעות בעמוד הבית.
              </p>
              <input
                value={adTitleDraft}
                onChange={(e) => setAdTitleDraft(e.target.value)}
                placeholder='לדוגמה: "מבצע מטורף היום בלבד!"'
                className="w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm"
              />
              <AdMediaUploader mediaUrl={adMediaDraft} onChange={setAdMediaDraft} />
              <div className="flex gap-2">
                <Button size="sm" fullWidth disabled={!adTitleDraft.trim()} onClick={claimCustomAd}>
                  פרסמו בקרוסלה
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setAdMode(null)}>
                  ביטול
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-surface p-4 shadow-soft">
          <PhotoUploader
            photos={business.photoUrls ?? []}
            onChange={savePhotos}
            max={10}
            allowVideo
            label="📸 גלריית תמונות וסרטונים"
            hint="התמונה הראשונה היא תמונת השער שמוצגת בחיפוש ובדף העסק. אפשר להעלות גם סרטונים קצרים."
          />
        </div>

        {business.template === "food" && (
          <ItemsManager businessId={business.id} kind="menu" items={business.menu ?? []} />
        )}
        {business.template === "service" && (
          <ItemsManager businessId={business.id} kind="services" items={business.services ?? []} />
        )}
        {business.template === "shop" && (
          <ItemsManager businessId={business.id} kind="products" items={business.products ?? []} />
        )}

        <div className="rounded-2xl bg-surface p-4 shadow-soft lg:col-span-3">
          <h2 className="mb-1 font-bold text-ink">📝 עדכונים לדף העסק</h2>
          <p className="mb-3 text-xs text-muted">
            פוסט קבוע שמוצג בדף העסק שלכם - בשונה מהסטורי, הוא לא נעלם אחרי 24 שעות.
          </p>
          <div className="space-y-2">
            <textarea
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              rows={2}
              placeholder='לדוגמה: "פתחנו סניף חדש!" או "עדכון שעות הפעילות לחג"'
              className="input resize-none"
            />
            <PhotoUploader
              photos={postImageDraft}
              onChange={setPostImageDraft}
              max={1}
              allowVideo
              label="תמונה או סרטון (אופציונלי)"
            />
            {postError && <p className="text-xs font-semibold text-red-600">{postError}</p>}
            <Button size="sm" disabled={!postText.trim() || postSubmitting} onClick={submitPost}>
              {postSubmitting ? "מפרסם..." : "פרסום עדכון"}
            </Button>
          </div>

          {postsForBusiness(business.id).length > 0 && (
            <div className="mt-4 space-y-2 border-t border-border pt-3">
              {postsForBusiness(business.id).map((p) => (
                <div key={p.id} className="flex items-start justify-between gap-2 rounded-xl bg-bg p-3">
                  <div className="min-w-0">
                    <p className="text-sm text-ink">{p.text}</p>
                    <p className="mt-1 text-[11px] text-muted">
                      {new Date(p.createdAt).toLocaleDateString("he-IL", { day: "numeric", month: "long" })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void removePost(p.id)}
                    aria-label="מחיקת עדכון"
                    className="shrink-0 rounded-full px-2 py-1 text-sm text-muted hover:text-red-600"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-surface p-4 shadow-soft">
        <h2 className="mb-1 font-bold text-ink">💡 טיפים מהסוכן AI</h2>
        <ul className="mb-3 space-y-1 text-sm text-muted">
          {proactiveTips(business).map((t, i) => (
            <li key={i}>• {t}</li>
          ))}
        </ul>

        <div className="rounded-xl bg-bg p-3">
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
            🤖 עוזר ה-AI של מרחב 90 <span className="text-xs font-normal text-muted">(דמו)</span>
          </div>
          <div className="max-h-56 space-y-2 overflow-y-auto pb-2">
            {messages.length === 0 && (
              <p className="text-xs text-muted">שאלו אותי איך להגדיל חשיפה, אילו תמונות להעלות, או איך לנסח תיאור טוב יותר.</p>
            )}
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                  m.role === "user" ? "mr-auto bg-plum text-white" : "ml-auto bg-surface text-ink"
                }`}
              >
                {m.text}
              </div>
            ))}
            {thinking && <div className="ml-auto max-w-[70%] rounded-xl bg-surface px-3 py-2 text-sm text-muted">כותב תשובה...</div>}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="לדוגמה: איך אני מגדיל חשיפה?"
              className="input min-w-0 flex-1"
            />
            <Button size="sm" onClick={send}>שלח</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="rounded-2xl bg-surface p-4 shadow-soft">
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 flex items-center gap-1 text-2xl font-bold text-ink">
        <span className="text-gold">{icon}</span> {value}
      </div>
    </div>
  );
}
