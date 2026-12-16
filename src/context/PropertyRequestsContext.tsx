import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabaseClient";
import { useSession } from "./SessionContext";
import type { PropertyRequest } from "../types";

interface PropertyRequestsContextValue {
  myRequests: PropertyRequest[];
  addRequest: (request: Omit<PropertyRequest, "id" | "userId" | "createdAt">) => Promise<void>;
  removeRequest: (id: string) => void;
}

const PropertyRequestsContext = createContext<PropertyRequestsContextValue | null>(null);

function mapRow(row: Record<string, unknown>): PropertyRequest {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    kind: row.kind as PropertyRequest["kind"],
    settlementId: (row.settlement_id as string) ?? undefined,
    minRooms: (row.min_rooms as number) ?? undefined,
    maxPrice: (row.max_price as number) ?? undefined,
    note: (row.note as string) ?? "",
    createdAt: row.created_at as string,
  };
}

export function PropertyRequestsProvider({ children }: { children: ReactNode }) {
  const { userId } = useSession();
  const [myRequests, setMyRequests] = useState<PropertyRequest[]>([]);

  useEffect(() => {
    if (!userId) return;
    supabase
      .from("property_requests")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          console.error("Failed to load property requests:", error.message); // eslint-disable-line no-console
          return;
        }
        setMyRequests((data ?? []).map((row) => mapRow(row as Record<string, unknown>)));
      });
  }, [userId]);

  const addRequest = async (request: Omit<PropertyRequest, "id" | "userId" | "createdAt">) => {
    if (!userId) throw new Error("עדיין מתחברים לשרת - נסו שוב בעוד רגע");
    const { data, error } = await supabase
      .from("property_requests")
      .insert({
        user_id: userId,
        kind: request.kind,
        settlement_id: request.settlementId ?? null,
        min_rooms: request.minRooms ?? null,
        max_price: request.maxPrice ?? null,
        note: request.note,
      })
      .select()
      .single();
    if (error || !data) throw new Error(error?.message ?? "שמירת הבקשה נכשלה");
    setMyRequests((prev) => [mapRow(data as Record<string, unknown>), ...prev]);
  };

  const removeRequest = (id: string) => {
    setMyRequests((prev) => prev.filter((r) => r.id !== id));
    void supabase
      .from("property_requests")
      .delete()
      .eq("id", id)
      .then(({ error }) => {
        if (error) console.error("Failed to remove property request:", error.message); // eslint-disable-line no-console
      });
  };

  return (
    <PropertyRequestsContext.Provider value={{ myRequests, addRequest, removeRequest }}>
      {children}
    </PropertyRequestsContext.Provider>
  );
}

export function usePropertyRequests() {
  const ctx = useContext(PropertyRequestsContext);
  if (!ctx) throw new Error("usePropertyRequests must be used within PropertyRequestsProvider");
  return ctx;
}
