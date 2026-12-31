import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useBusinesses } from "../context/BusinessesContext";
import { useStories } from "../context/StoriesContext";
import { useBusinessPosts } from "../context/BusinessPostsContext";
import { respond, proactiveTips, type ChatMessage } from "../lib/aiAssistant";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { PhotoUploader } from "../components/PhotoUploader";
import { AdMediaUploader } from "../components/AdMediaUploader";
import { ItemsManager } from "../components/ItemsManager";
import { WeeklyLeads } from "../components/WeeklyLeads";
import { BusinessDetailsEditor } from "../components/BusinessDetailsEditor";
import { PushNotificationsToggle } from "../components/PushNotificationsToggle";
import { OwnerStats } from "../components/owner/OwnerStats";
import { PageDesigner } from "../components/owner/PageDesigner";
import { PageRoad } from "../components/owner/PageRoad";
import { PlanCard } from "../components/owner/PlanCard";
import { TermsStatus } from "../components/owner/TermsStatus";
import { itemsLabel, pageSteps, type OwnerTab } from "../lib/pageProgress";

const STORY_EMOJIS = ["🍞", "☕", "🔥", "🎉", "✨", "🛍️", "📦", "⏰"];
const MAX_AD_SLOTS = 8;
const TABS: OwnerTab[] = ["overview", "design", "items", "photos", "promote", "settings"];

export function Dashboard() {
  const { businesses, loading, myBusinessIds, updateBusiness } = useBusinesses();
  const { storyForBusiness, addStory } = useStories();
  const { postsForBusiness, addPost, removePost } = useBusinessPosts();
  const myBusinesses = businesses.filter((b) => myBusinessIds.includes(b.id) && b.template !== "listing");

  // Which business and which tab live in the address, so every "edit" link
  // elsewhere in the app can open the right place.
  const [params, setParams] = useSearchParams();
  const business = myBusinesses.find((b) => b.id === params.get("business")) ?? myBusinesses[0];
  const tab = TABS.find((t) => t === params.get("tab")) ?? "overview";
  const open = (next: { business?: string; tab?: OwnerTab }) =>
    setParams({ business: next.business ?? business?.id ?? "", tab: next.tab ?? tab }, { replace: true });

  // on a phone the tabs scroll sideways: keep the open one in sight
  const activeTabRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    activeTabRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [tab, loading]);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);

  const [premiumConfirming, setPremiumConfirming] = useState(false);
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

  if (loading) {
    return <div className="px-4 py-20 text-center text-sm text-muted">טוען...</div>;
  }

  if (!business) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-xl font-bold text-ink">אין לכם עדיין עסק מפורסם</h1>
        <p className="mt-2 text-sm text-muted">פרסמו עסק, וכאן תראו מי מבקר בו ותעצבו את הדף.</p>
        <Link to="/new-business"><Button className="mt-4">פרסום עסק חדש</Button></Link>
      </div>
    );
  }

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

  const posts = postsForBusiness(business.id);
  const tabLabels: Record<OwnerTab, string> = {
    overview: "מה קורה",
    design: "עיצוב הדף",
    items: itemsLabel(business),
    photos: "תמונות ועדכונים",
    promote: "קידום",
    settings: "פרטים ומחיר",
  };

  return (
    <div className="pb-24">
      <div className={`page-theme-${business.pageStyle?.theme ?? "spring"} text-white`} style={{ background: "var(--theme-deep)" }}>
        <div className="mx-auto max-w-5xl px-4 pt-6 pb-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display min-w-0 text-2xl font-bold">
              {myBusinesses.length > 1 ? (
                <select
                  value={business.id}
                  onChange={(e) => open({ business: e.target.value })}
                  aria-label="בחירת עסק"
                  className="max-w-full rounded-lg bg-white/15 px-3 py-1.5 [&>option]:text-basalt"
                >
                  {myBusinesses.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              ) : (
                business.name
              )}
            </h1>
            <Link to={`/business/${business.id}`} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-basalt">
              לדף שלי
            </Link>
          </div>
          <OwnerStats business={business} withChart={tab === "overview"} />
        </div>
      </div>

      <nav aria-label="ניהול העסק" className="sticky top-[66px] z-30 border-b border-border bg-bg/95 backdrop-blur-md">
        <div className="scroll-snap-x mx-auto flex max-w-5xl gap-1 overflow-x-auto px-3">
          {TABS.map((t) => (
            <button
              key={t}
              ref={tab === t ? activeTabRef : undefined}
              type="button"
              aria-current={tab === t ? "page" : undefined}
              onClick={() => open({ tab: t })}
              className={`shrink-0 border-b-3 px-3 py-3 text-sm font-bold ${
                tab === t ? "border-spring text-spring" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {tabLabels[t]}
            </button>
          ))}
        </div>
      </nav>

      <div className="mx-auto max-w-5xl space-y-4 px-4 py-5">
        <TermsStatus key={`terms-${business.id}`} business={business} onlyIfMissing />
        {business.pageStyle?.hidden && tab !== "settings" && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gold/20 p-4 text-sm text-ink">
            <p><strong>הפרסום מבוטל.</strong> רק אתם רואים את הדף.</p>
            <Button size="sm" onClick={() => open({ tab: "settings" })}>החזרה לאוויר</Button>
          </div>
        )}

        {tab === "overview" && (
          <>
            <PageRoad steps={pageSteps(business, posts.length)} onOpen={(t) => open({ tab: t })} />
            <PushNotificationsToggle
              label="קבלו התראות על פניות חדשות"
              description="נודיע לכם ברגע שמישהו יוצר קשר עם העסק או משאיר ביקורת"
            />
            <div className="rounded-2xl bg-surface p-4 shadow-soft">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-bold text-ink">פניות בשבוע האחרון</h2>
                <Badge tone={isPremium ? "spring" : "muted"}>{isPremium ? "פרימיום פעיל" : "פרסום בסיסי"}</Badge>
              </div>
              <WeeklyLeads businessId={business.id} />
            </div>
          <div className="rounded-2xl bg-surface p-4 shadow-soft">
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
                      m.role === "user" ? "mr-auto bg-palm text-white" : "ml-auto bg-surface text-ink"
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
          </>
        )}

        {tab === "design" && <PageDesigner key={business.id} business={business} />}

        {tab === "items" && business.template === "food" && (
          <ItemsManager businessId={business.id} kind="menu" items={business.menu ?? []} />
        )}
        {tab === "items" && business.template === "service" && (
          <ItemsManager businessId={business.id} kind="services" items={business.services ?? []} />
        )}
        {tab === "items" && business.template === "shop" && (
          <ItemsManager businessId={business.id} kind="products" items={business.products ?? []} />
        )}

        {tab === "photos" && (
          <>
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
            <div className="rounded-2xl bg-surface p-4 shadow-soft">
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

              {posts.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-border pt-3">
                  {posts.map((p) => (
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
          </>
        )}

        {tab === "promote" && (
          <div className="grid gap-4 lg:grid-cols-2">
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
                      storyEmoji === e ? "bg-spring/20 ring-2 ring-spring" : "bg-bg"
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
                  placeholder="היום טרי: לחם מחמצת"
                  maxLength={60}
                  className="input min-w-0 flex-1"
                />
                <Button size="sm" disabled={!storyText.trim()} onClick={postStory}>פרסום</Button>
              </div>
              {storyPosted && <p className="mt-2 text-xs font-semibold text-success">✅ הסטורי פורסם ל-24 שעות</p>}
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
                  <div className="flex flex-col gap-2 sm:flex-row">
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
                    className="input"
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
        )}

        {tab === "settings" && (
          <>
            <BusinessDetailsEditor key={business.id} business={business} />
            <PlanCard key={`plan-${business.id}`} business={business} />
            <TermsStatus key={`terms-full-${business.id}`} business={business} />
          </>
        )}
      </div>
    </div>
  );
}
