import { useState } from "react";
import { useCommunity } from "../context/CommunityContext";
import { settlements } from "../data/settlements";
import { Footer } from "../components/Footer";
import { Button } from "../components/ui/Button";
import { telLink } from "../lib/format";
import type { CommunityPostType } from "../types";
import clsx from "clsx";

const toWhatsapp = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `972${digits.slice(1)}` : digits;
};

const TABS: { id: CommunityPostType; label: string; icon: string }[] = [
  { id: "lost-found", label: "אבדות ומציאות", icon: "🔎" },
  { id: "carpool", label: "טרמפים", icon: "🚗" },
  { id: "secondhand", label: "יד שנייה", icon: "♻️" },
  { id: "event", label: "אירועים", icon: "📅" },
];

export function CommunityBoard() {
  const { posts, addPost } = useCommunity();
  const [tab, setTab] = useState<CommunityPostType>("lost-found");
  const [composing, setComposing] = useState(false);
  const [form, setForm] = useState({ title: "", body: "", settlementId: settlements[0].id, phone: "", eventDate: "" });
  const [posted, setPosted] = useState(false);

  const isEvents = tab === "event";
  const filtered = posts.filter((p) => p.type === tab);
  if (isEvents) {
    filtered.sort((a, b) => new Date(a.eventDate ?? a.createdAt).getTime() - new Date(b.eventDate ?? b.createdAt).getTime());
  }

  const submit = () => {
    if (!form.title.trim() || !form.body.trim() || !form.phone.trim()) return;
    if (isEvents && !form.eventDate) return;
    addPost({
      type: tab,
      title: form.title.trim(),
      body: form.body.trim(),
      settlementId: form.settlementId,
      phone: form.phone.trim(),
      eventDate: isEvents ? form.eventDate : undefined,
    });
    setForm({ title: "", body: "", settlementId: settlements[0].id, phone: "", eventDate: "" });
    setComposing(false);
    setPosted(true);
    setTimeout(() => setPosted(false), 3000);
  };

  return (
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
              tab === t.id ? "bg-ink text-white" : "bg-surface text-muted"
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
                {settlements.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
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
                disabled={!form.title.trim() || !form.body.trim() || !form.phone.trim() || (isEvents && !form.eventDate)}
                onClick={submit}
              >
                פרסום
              </Button>
              <button onClick={() => setComposing(false)} className="px-3 text-sm text-muted">ביטול</button>
            </div>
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
                  <div className="mb-1 text-xs font-bold text-coral">
                    🗓️ {new Date(p.eventDate).toLocaleString("he-IL", { weekday: "long", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </div>
                )}
                <p className="mb-3 text-sm text-muted">{p.body}</p>
                <div className="flex gap-2">
                  <a href={telLink(p.phone)} className="flex-1">
                    <Button size="sm" variant="secondary" fullWidth>📞 התקשרו</Button>
                  </a>
                  <a
                    href={`https://wa.me/${toWhatsapp(p.phone)}?text=${encodeURIComponent(`שלום, ראיתי את ההודעה "${p.title}" בלוח הקהילתי`)}`}
                    className="flex-1"
                  >
                    <Button size="sm" fullWidth>💬 וואטסאפ</Button>
                  </a>
                </div>
              </div>
            );
          })
        )}
      </div>

      <Footer />
    </div>
  );
}
