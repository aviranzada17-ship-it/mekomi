import { useState } from "react";
import type { Business } from "../types";
import { respondToCustomer, type ChatMessage } from "../lib/aiAssistant";
import { Button } from "./ui/Button";

export function CustomerChatWidget({ business }: { business: Business }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);

  const send = () => {
    if (!input.trim()) return;
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", text: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setThinking(true);
    setTimeout(() => {
      const reply = respondToCustomer(business, userMsg.text);
      setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "assistant", text: reply }]);
      setThinking(false);
    }, 700);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        aria-label="שאלו את מרחב 90 AI"
        className="fixed bottom-20 left-3 sm:left-4 z-30 flex items-center gap-2 rounded-full bg-palm px-4 py-3 text-sm font-bold text-white shadow-float"
      >
        🤖 <span className="sm:hidden">שאלה?</span>
        <span className="hidden sm:inline">שאלו את מרחב 90 AI</span>
      </button>
    );
  }

  return (
    <div className="fixed inset-x-4 bottom-24 z-30 mx-auto max-w-sm overflow-hidden rounded-2xl bg-surface shadow-float md:left-4 md:inset-x-auto">
      <div className="flex items-center justify-between bg-palm px-4 py-3 text-white">
        <span className="text-sm font-bold">🤖 שאלו על {business.name}</span>
        <button className="tap px-1" aria-label="סגירת הצ'אט" onClick={() => setOpen(false)}>✕</button>
      </div>
      <div className="max-h-64 space-y-2 overflow-y-auto p-3">
        {messages.length === 0 && (
          <p className="text-xs text-muted">שאלו אותי על שעות פתיחה, כתובת, מחירים או איך ליצור קשר.</p>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
              m.role === "user" ? "mr-auto bg-palm text-white" : "ml-auto bg-bg text-ink"
            }`}
          >
            {m.text}
          </div>
        ))}
        {thinking && <div className="ml-auto max-w-[70%] rounded-xl bg-bg px-3 py-2 text-sm text-muted">כותב תשובה...</div>}
      </div>
      <div className="flex gap-2 border-t border-border p-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="לדוגמה: מתי אתם פתוחים?"
          className="input min-w-0 flex-1"
        />
        <Button size="sm" onClick={send}>שלח</Button>
      </div>
    </div>
  );
}
