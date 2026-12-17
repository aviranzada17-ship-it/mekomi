import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabaseClient";
import { useSession } from "./SessionContext";
import type { Raffle } from "../data/raffles";

interface RafflesContextValue {
  raffles: Raffle[];
  activeRaffles: Raffle[];
  addRaffle: (raffle: Omit<Raffle, "id">) => void;
}

const RafflesContext = createContext<RafflesContextValue | null>(null);

function mapRow(row: Record<string, unknown>): Raffle {
  return {
    id: row.id as string,
    title: row.title as string,
    prize: row.prize as string,
    sponsorName: row.sponsor_name as string,
    sponsorBusinessId: (row.sponsor_business_id as string) ?? undefined,
    minPoints: row.min_points as number,
    deadline: row.deadline as string,
    emoji: row.emoji as string,
  };
}

export function RafflesProvider({ children }: { children: ReactNode }) {
  const { ready } = useSession();
  const [raffles, setRaffles] = useState<Raffle[]>([]);

  useEffect(() => {
    // Wait for the (anonymous) session to be established first - querying before
    // the client has a resolved auth context can silently come back empty.
    if (!ready) return;
    supabase
      .from("raffles")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          console.error("Failed to load raffles:", error.message); // eslint-disable-line no-console
          return;
        }
        setRaffles((data ?? []).map((row) => mapRow(row as Record<string, unknown>)));
      });
  }, [ready]);

  const activeRaffles = raffles.filter((r) => new Date(r.deadline).getTime() >= Date.now());

  const addRaffle = (raffle: Omit<Raffle, "id">) => {
    void supabase
      .from("raffles")
      .insert({
        title: raffle.title,
        prize: raffle.prize,
        sponsor_name: raffle.sponsorName,
        sponsor_business_id: raffle.sponsorBusinessId ?? null,
        min_points: raffle.minPoints,
        deadline: raffle.deadline,
        emoji: raffle.emoji,
      })
      .select()
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          console.error("Failed to add raffle:", error?.message); // eslint-disable-line no-console
          return;
        }
        setRaffles((prev) => [mapRow(data as Record<string, unknown>), ...prev]);
      });
  };

  return (
    <RafflesContext.Provider value={{ raffles, activeRaffles, addRaffle }}>
      {children}
    </RafflesContext.Provider>
  );
}

export function useRaffles() {
  const ctx = useContext(RafflesContext);
  if (!ctx) throw new Error("useRaffles must be used within RafflesProvider");
  return ctx;
}
