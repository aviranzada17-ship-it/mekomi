import { useState } from "react";
import { useBusinesses } from "../context/BusinessesContext";
import { Button } from "./ui/Button";
import type { MenuItem, Product, ServiceItem } from "../types";

interface ItemsManagerProps {
  businessId: string;
  kind: "menu" | "services" | "products";
  items: (MenuItem | ServiceItem | Product)[];
}

const TITLES: Record<ItemsManagerProps["kind"], string> = {
  menu: "🍽️ ניהול תפריט",
  services: "🛠️ ניהול שירותים",
  products: "🛍️ ניהול מוצרים",
};

export function ItemsManager({ businessId, kind, items }: ItemsManagerProps) {
  const {
    addMenuItem, updateMenuItem, removeMenuItem,
    addServiceItem, updateServiceItem, removeServiceItem,
    addProduct, updateProduct, removeProduct,
  } = useBusinesses();
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ name: "", price: "", category: "", durationMinutes: "30" });
  const [error, setError] = useState("");

  const resetDraft = () => {
    setDraft({ name: "", price: "", category: "", durationMinutes: "30" });
    setAdding(false);
  };

  const submitAdd = async () => {
    if (!draft.name.trim()) return;
    setError("");
    try {
      if (kind === "menu") {
        await addMenuItem(businessId, {
          name: draft.name.trim(),
          price: Number(draft.price) || 0,
          category: draft.category.trim() || "כללי",
        });
      } else if (kind === "services") {
        await addServiceItem(businessId, {
          name: draft.name.trim(),
          price: Number(draft.price) || 0,
          durationMinutes: Number(draft.durationMinutes) || 30,
        });
      } else {
        await addProduct(businessId, {
          name: draft.name.trim(),
          price: Number(draft.price) || 0,
          inStock: true,
        });
      }
      resetDraft();
    } catch (e) {
      setError(e instanceof Error ? e.message : "ההוספה נכשלה, נסו שוב.");
    }
  };

  const report = (action: Promise<void>) => {
    setError("");
    action.catch((e: unknown) => {
      console.error(e); // eslint-disable-line no-console
      setError("השינוי לא נשמר. בדקו את החיבור לאינטרנט ונסו שוב.");
    });
  };

  const patchItem = (itemId: string, patch: Record<string, unknown>) => {
    if (kind === "menu") report(updateMenuItem(businessId, itemId, patch));
    else if (kind === "services") report(updateServiceItem(businessId, itemId, patch));
    else report(updateProduct(businessId, itemId, patch));
  };

  const removeItem = (itemId: string) => {
    if (kind === "menu") report(removeMenuItem(businessId, itemId));
    else if (kind === "services") report(removeServiceItem(businessId, itemId));
    else report(removeProduct(businessId, itemId));
  };

  return (
    <div className="rounded-2xl bg-surface p-4 shadow-soft">
      <h2 className="mb-2 font-bold text-ink">{TITLES[kind]}</h2>
      <div className="space-y-2">
        {items.map((item) => (
          <ItemRow
            key={item.id}
            kind={kind}
            item={item}
            onSave={(patch) => patchItem(item.id, patch)}
            onRemove={() => removeItem(item.id)}
          />
        ))}
        {items.length === 0 && !adding && (
          <p className="text-xs text-muted">עדיין לא הוספתם פריטים.</p>
        )}
      </div>

      {error && <p className="mt-2 text-xs font-semibold text-red-600">{error}</p>}

      {adding ? (
        <div className="mt-3 space-y-2 rounded-xl bg-bg p-3">
          <input
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
            placeholder="שם הפריט"
            className="input"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              value={draft.price}
              onChange={(e) => setDraft((d) => ({ ...d, price: e.target.value }))}
              placeholder="מחיר"
              className="input"
            />
            {kind === "menu" && (
              <input
                value={draft.category}
                onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
                placeholder="קטגוריה (לדוגמה: עיקריות)"
                className="input"
              />
            )}
            {kind === "services" && (
              <input
                type="number"
                value={draft.durationMinutes}
                onChange={(e) => setDraft((d) => ({ ...d, durationMinutes: e.target.value }))}
                placeholder="משך בדקות"
                className="input"
              />
            )}
          </div>
          <div className="flex gap-2">
            <Button size="sm" fullWidth disabled={!draft.name.trim()} onClick={submitAdd}>
              הוספה
            </Button>
            <Button size="sm" variant="ghost" onClick={resetDraft}>
              ביטול
            </Button>
          </div>
        </div>
      ) : (
        <Button size="sm" variant="ghost" fullWidth className="mt-2" onClick={() => setAdding(true)}>
          + הוספת פריט
        </Button>
      )}
    </div>
  );
}

// Edits stay local while typing and are saved when the field loses focus -
// saving on every keystroke would race the server and drop characters.
function ItemRow({
  kind,
  item,
  onSave,
  onRemove,
}: {
  kind: ItemsManagerProps["kind"];
  item: MenuItem | ServiceItem | Product;
  onSave: (patch: Record<string, unknown>) => void;
  onRemove: () => void;
}) {
  const duration = "durationMinutes" in item ? item.durationMinutes : 0;
  const [name, setName] = useState(item.name);
  const [price, setPrice] = useState(String(item.price));
  const [minutes, setMinutes] = useState(String(duration));

  const saveName = () => {
    const next = name.trim();
    if (!next) setName(item.name);
    else if (next !== item.name) onSave({ name: next });
  };
  const savePrice = () => {
    const next = Math.max(0, Number(price) || 0);
    setPrice(String(next));
    if (next !== item.price) onSave({ price: next });
  };
  const saveMinutes = () => {
    const next = Math.max(0, Number(minutes) || 0);
    setMinutes(String(next));
    if (next !== duration) onSave({ durationMinutes: next });
  };

  return (
    <div className="flex min-w-0 items-center gap-2">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={saveName}
        aria-label="שם הפריט"
        className="input min-w-0 flex-1"
      />
      <input
        type="number"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        onBlur={savePrice}
        className="input input-compact w-16 shrink-0"
        title="מחיר"
        aria-label="מחיר"
      />
      {kind === "services" && (
        <input
          type="number"
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          onBlur={saveMinutes}
          className="input input-compact w-14 shrink-0"
          title="דקות"
          aria-label="משך בדקות"
        />
      )}
      {kind === "products" && (
        <label className="flex shrink-0 items-center gap-1 text-xs text-muted">
          <input
            type="checkbox"
            checked={(item as Product).inStock}
            onChange={(e) => onSave({ inStock: e.target.checked })}
          />
          במלאי
        </label>
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label="מחיקת פריט"
        className="shrink-0 rounded-full px-2 py-1 text-sm text-muted hover:text-red-600"
      >
        ✕
      </button>
    </div>
  );
}
