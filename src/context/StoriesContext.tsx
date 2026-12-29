import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabaseClient";
import { useSession } from "./SessionContext";
import type { BusinessStory } from "../types";

const STORY_LIFETIME_MS = 24 * 60 * 60 * 1000;

interface StoriesContextValue {
  activeStories: BusinessStory[];
  storyForBusiness: (businessId: string) => BusinessStory | undefined;
  addStory: (businessId: string, emoji: string, text: string) => void;
}

const StoriesContext = createContext<StoriesContextValue | null>(null);

function mapRow(row: Record<string, unknown>): BusinessStory {
  return {
    id: row.id as string,
    businessId: row.business_id as string,
    emoji: row.emoji as string,
    text: row.text as string,
    createdAt: row.created_at as string,
  };
}

export function StoriesProvider({ children }: { children: ReactNode }) {
  const { ready } = useSession();
  const [stories, setStories] = useState<BusinessStory[]>([]);

  useEffect(() => {
    // Wait for the (anonymous) session to be established first - querying before
    // the client has a resolved auth context can silently come back empty.
    if (!ready) return;
    const since = new Date(Date.now() - STORY_LIFETIME_MS).toISOString();
    supabase
      .from("business_stories")
      .select("*")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          console.error("Failed to load stories:", error.message); // eslint-disable-line no-console
          return;
        }
        setStories((data ?? []).map((row) => mapRow(row as Record<string, unknown>)));
      });
  }, [ready]);

  // Newest first, so the first story seen per business is its live one.
  const activeStories = stories.filter(
    (s, i) =>
      Date.now() - new Date(s.createdAt).getTime() < STORY_LIFETIME_MS &&
      stories.findIndex((other) => other.businessId === s.businessId) === i
  );

  const storyForBusiness = (businessId: string) =>
    activeStories.find((s) => s.businessId === businessId);

  const addStory = (businessId: string, emoji: string, text: string) => {
    void supabase
      .from("business_stories")
      .insert({ business_id: businessId, emoji, text })
      .select()
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          console.error("Failed to add story:", error?.message); // eslint-disable-line no-console
          return;
        }
        const story = mapRow(data as Record<string, unknown>);
        // one live story per business at a time — a new one replaces the old
        setStories((prev) => [story, ...prev.filter((s) => s.businessId !== businessId)]);
      });
  };

  return (
    <StoriesContext.Provider value={{ activeStories, storyForBusiness, addStory }}>
      {children}
    </StoriesContext.Provider>
  );
}

export function useStories() {
  const ctx = useContext(StoriesContext);
  if (!ctx) throw new Error("useStories must be used within StoriesProvider");
  return ctx;
}
