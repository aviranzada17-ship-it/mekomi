import { useState } from "react";
import { useCommunity } from "../context/CommunityContext";
import { settlements } from "../data/settlements";
import { useSession } from "../context/SessionContext";
import { ConfirmDelete } from "../components/ConfirmDelete";
import { SettlementOptions } from "../components/SettlementOptions";
import { Footer } from "../components/Footer";
import { Button } from "../components/ui/Button";
import { isValidPhone, telLink, whatsappLink } from "../lib/format";
import type { CommunityPostType } from "../types";
import clsx from "clsx";

const TABS: { id: CommunityPostType; label: string; icon: string }[] = [
  { id: "lost-found", label: "אבדות ומציאות", icon: "🔎" },
  { id: "carpool", label: "טרמפים", icon: "🚗" },
  { id: "secondhand", label: "יד שנייה", icon: "♻️" },
  { id: "event", label: "אירועים", icon: "📅" },
];

export function CommunityBoard() {
  const { posts, addPost, removePost } = useCommunity();
  const { userId } = useSession();
  const [tab, setTab] = useState<CommunityPostType>("lost-found");
  const [composing, setComposing] = useState(false);
  const [form, setForm] = useState({ title: "", body: "", settlementId: "", phone: "", eventDate: "" });
  const [posted, setPosted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isEvents = tab === "event";
  const filtered = posts.filter((p) => p.type === tab);
  if (isEvents) {
    filtered.sort((a, b) => new Date(a.eventDate ?? a.createdAt).getTime() - new Date(b.eventDate ?? b.createdAt).getTime());
  }

  const incomplete =
    !form.title.trim() || !form.body.trim() || !isValidPhone(form.phone) || !form.settlementId || (isEvents && !form.eventDate);

  const submit = async () => {
    if (incomplete || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      await addPost({
      type: tab,
      title: form.title.trim(),
      body: form.body.trim(),
      settlementId: form.settlementId,
      phone: form.phone.trim(),
      eventDate: isEvents ? new Date(form.eventDate).toISOString() : undefined,
      });
    } catch (e) {
      console.error(e); // eslint-disable-line no-console
      setError("הפרסום נכשל. בדקו את החיבור לאינטרנט ונסו שוב.");
      return;
    } finally {
      setSubmitting(false);
    }
    setForm({ title: "", body: "", settlementId: "", phone: "", eventDate: "" });
    setComposing(false);
    setPosted(true);
    setTimeout(() => setPosted(false), 3000);
  };

  return (
    <>
    <div className="mx-auto max-w-3xl px-4 py-8 pb-24">
      <h1 className="font-display text-2xl font-bold text-ink">📋 לוח קהילתי</h1>
      <p className="mt-1 text-sm text-muted">אבדות ומציאות, טרמפים, יד שנייה ואירועים - בין תושבי האזור</p>

      <div className="mt-5 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setTab(t.id);
              setComposing(false);
            }}
            className={clsx(
              "rounded-full px-4 py-2 text-sm font-bold",
              tab === t.id ? "bg-palm text-white" : "bg-surface text-muted"
            )}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {!composing ? (
          <Button size="sm" onClick={() => setComposing(true)}>+ פרסום הודעה חדשה</Button>
        ) : (
          <div className="space-y-2 rounded-2xl bg-surface p-4 shadow-soft">
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="כותרת"
              className="input"
            />
            <textarea
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              placeholder="פרטים נוספים"
              rows={3}
              className="input w-full"
            />
            {isEvents && (
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-ink">תאריך ושעת האירוע</span>
                <input
                  type="datetime-local"
                  value={form.eventDate}
                  onChange={(e) => setForm((f) => ({ ...f, eventDate: e.target.value }))}
                  className="input"
                />
              </label>
            )}
            <div className="grid grid-cols-2 gap-2">
              <select
                value={form.settlementId}
                onChange={(e) => setForm((f) => ({ ...f, settlementId: e.target.value }))}
                className="input"
              >
                <option value="">בחרו יישוב</option>
                <SettlementOptions />
              </select>
              <input
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="טלפון ליצירת קשר"
                className="input"
              />
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                fullWidth
                disabled={incomplete || submitting}
                onClick={submit}
              >
                {submitting ? "מפרסם..." : "פרסום"}
              </Button>
              <button onClick={() => setComposing(false)} className="px-3 text-sm text-muted">ביטול</button>
            </div>
            {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
          </div>
        )}
        {posted && <p className="mt-2 text-xs font-semibold text-success">✅ ההודעה פורסמה בלוח</p>}
      </div>

      <div className="mt-5 space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl bg-surface p-6 text-center text-sm text-muted shadow-soft">
            אין עדיין הודעות בקטגוריה הזו. היו הראשונים לפרסם!
          </div>
        ) : (
          filtered.map((p) => {
            const settlement = settlements.find((s) => s.id === p.settlementId);
            return (
              <div key={p.id} className="rounded-2xl bg-surface p-4 shadow-soft">
                <div className="mb-1 flex items-center justify-between">
                  <h3 className="font-bold text-ink">{p.title}</h3>
                  <span className="text-xs text-muted">{settlement?.name}</span>
                </div>
                {p.eventDate && (
                  <div className="mb-1 text-xs font-bold text-spring">
                    🗓️ {new Date(p.eventDate).toLocaleString("he-IL", { weekday: "long", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </div>
                )}
                <p className="mb-3 text-sm text-muted">{p.body}</p>
                <div className="flex gap-2">
                  <a href={telLink(p.phone)} className="flex-1">
                    <Button size="sm" variant="secondary" fullWidth>📞 התקשרו</Button>
                  </a>
                  <a
                    href={whatsappLink(p.phone, `שלום, ראיתי את ההודעה "${p.title}" בלוח הקהילתי`)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1"
                  >
                    <Button size="sm" fullWidth>💬 וואטסאפ</Button>
                  </a>
                </div>
                {p.authorId === userId && (
                  <div className="mt-2">
                    <ConfirmDelete label="מחיקת ההודעה שלי" question="למחוק את ההודעה?" onDelete={() => removePost(p.id)} />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
    <Footer />
    </>
  );
}
