import { useState } from "react";
import { useBusinesses } from "../context/BusinessesContext";
import type { Business } from "../types";
import { isValidPhone } from "../lib/format";
import { Button } from "./ui/Button";
import { ConfirmDelete } from "./ConfirmDelete";
import { OpeningHoursEditor } from "./OpeningHoursEditor";

// Rendered with key={business.id} so switching business resets the draft.
export function BusinessDetailsEditor({ business }: { business: Business }) {
  const { updateBusiness, removeBusiness } = useBusinesses();
  const [open, setOpen] = useState(true);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [draft, setDraft] = useState({
    name: business.name,
    shortDescription: business.shortDescription,
    description: business.description,
    phone: business.phone,
    whatsapp: business.whatsapp,
    address: business.address,
    openingHours: business.openingHours,
  });

  const set = <K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) => {
    setStatus("idle");
    setDraft((d) => ({ ...d, [key]: value }));
  };

  const valid = draft.name.trim().length > 1 && isValidPhone(draft.phone);

  const save = async () => {
    setStatus("saving");
    const ok = await updateBusiness(business.id, {
      name: draft.name.trim(),
      shortDescription: draft.shortDescription.trim(),
      description: draft.description.trim(),
      phone: draft.phone.trim(),
      whatsapp: draft.whatsapp.trim() || draft.phone.trim(),
      address: draft.address.trim(),
      openingHours: draft.openingHours,
    });
    setStatus(ok ? "saved" : "error");
  };

  return (
    <div className="rounded-2xl bg-surface p-4 shadow-soft">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 text-right"
      >
        <span>
          <span className="block font-bold text-ink">✏️ פרטי העסק ושעות הפתיחה</span>
          <span className="text-xs text-muted">שם, תיאור, טלפון, כתובת ושעות - כמו שהם מופיעים בדף שלכם</span>
        </span>
        <span className="shrink-0 text-sm font-bold text-spring">{open ? "סגירה" : "עריכה"}</span>
      </button>

      {open && (
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="min-w-0 space-y-3">
            <LabeledInput label="שם העסק" value={draft.name} onChange={(v) => set("name", v)} />
            <LabeledInput label="תיאור קצר" value={draft.shortDescription} onChange={(v) => set("shortDescription", v)} />
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-ink">תיאור מלא</span>
              <textarea
                value={draft.description}
                onChange={(e) => set("description", e.target.value)}
                rows={4}
                className="input resize-none"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <LabeledInput label="טלפון" value={draft.phone} onChange={(v) => set("phone", v)} />
              <LabeledInput label="וואטסאפ" value={draft.whatsapp} onChange={(v) => set("whatsapp", v)} />
            </div>
            <LabeledInput label="כתובת" value={draft.address} onChange={(v) => set("address", v)} />
          </div>
          <div className="min-w-0">
            <div className="mb-2 text-sm font-semibold text-ink">שעות פתיחה</div>
            <OpeningHoursEditor hours={draft.openingHours} onChange={(h) => set("openingHours", h)} />
          </div>
          <div className="lg:col-span-2">
            <Button size="sm" disabled={!valid || status === "saving"} onClick={save}>
              {status === "saving" ? "שומר..." : "שמירת הפרטים"}
            </Button>
            {!valid && <p className="mt-2 text-xs text-muted">צריך שם עסק ומספר טלפון תקין כדי לשמור.</p>}
            {status === "saved" && <p className="mt-2 text-xs font-semibold text-success">✅ הפרטים נשמרו ומופיעים בדף העסק</p>}
            {status === "error" && (
              <p className="mt-2 text-xs font-semibold text-red-600">השמירה נכשלה. בדקו את החיבור לאינטרנט ונסו שוב.</p>
            )}
            <div className="mt-4 border-t border-border pt-2">
              <ConfirmDelete
                label="מחיקת העסק מהאפליקציה"
                question="למחוק לצמיתות את הדף, התפריט, הביקורות והפניות?"
                onDelete={() => removeBusiness(business.id)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LabeledInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="input" />
    </label>
  );
}
