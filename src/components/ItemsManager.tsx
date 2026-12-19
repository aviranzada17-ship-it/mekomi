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

  const patchItem = (itemId: string, patch: Record<string, unknown>) => {
    if (kind === "menu") void updateMenuItem(businessId, itemId, patch);
    else if (kind === "services") void updateServiceItem(businessId, itemId, patch);
    else void updateProduct(businessId, itemId, patch);
  };

  const removeItem = (itemId: string) => {
    if (kind === "menu") void removeMenuItem(businessId, itemId);
    else if (kind === "services") void removeServiceItem(businessId, itemId);
    else void removeProduct(businessId, itemId);
  };

  return (
    <div className="rounded-2xl bg-surface p-4 shadow-soft">
      <h2 className="mb-2 font-bold text-ink">{TITLES[kind]}</h2>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.id} className="flex min-w-0 items-center gap-2">
            <input
              value={item.name}
              onChange={(e) => patchItem(item.id, { name: e.target.value })}
              className="input min-w-0 flex-1"
            />
            <input
              type="number"
              value={item.price}
              onChange={(e) => patchItem(item.id, { price: Number(e.target.value) })}
              className="input w-16 shrink-0"
              title="מחיר"
            />
            {kind === "services" && (
              <input
                type="number"
                value={(item as ServiceItem).durationMinutes}
                onChange={(e) => patchItem(item.id, { durationMinutes: Number(e.target.value) })}
                className="input w-14 shrink-0"
                title="דקות"
              />
            )}
            {kind === "products" && (
              <label className="flex shrink-0 items-center gap-1 text-xs text-muted">
                <input
                  type="checkbox"
                  checked={(item as Product).inStock}
                  onChange={(e) => patchItem(item.id, { inStock: e.target.checked })}
                />
                במלאי
              </label>
            )}
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              aria-label="מחיקת פריט"
              className="shrink-0 rounded-full px-2 py-1 text-sm text-muted hover:text-red-600"
            >
              ✕
            </button>
          </div>
        ))}
        {items.length === 0 && !adding && (
          <p className="text-xs text-muted">עדיין לא הוספתם פריטים.</p>
        )}
      </div>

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
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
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
