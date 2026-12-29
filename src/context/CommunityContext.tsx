import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabaseClient";
import { useSession } from "./SessionContext";
import type { CommunityPost } from "../types";

interface CommunityContextValue {
  posts: CommunityPost[];
  addPost: (post: Omit<CommunityPost, "id" | "createdAt">) => Promise<void>;
  removePost: (id: string) => Promise<void>;
}

const CommunityContext = createContext<CommunityContextValue | null>(null);

function mapRow(row: Record<string, unknown>): CommunityPost {
  return {
    authorId: row.author_id as string,
    id: row.id as string,
    type: row.type as CommunityPost["type"],
    title: row.title as string,
    body: row.body as string,
    settlementId: row.settlement_id as string,
    phone: row.phone as string,
    createdAt: row.created_at as string,
    eventDate: (row.event_date as string) ?? undefined,
  };
}

export function CommunityProvider({ children }: { children: ReactNode }) {
  const { userId, ready } = useSession();
  const [posts, setPosts] = useState<CommunityPost[]>([]);

  useEffect(() => {
    // Wait for the (anonymous) session to be established first - querying before
    // the client has a resolved auth context can silently come back empty.
    if (!ready) return;
    supabase
      .from("community_posts")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          console.error("Failed to load community posts:", error.message); // eslint-disable-line no-console
          return;
        }
        setPosts((data ?? []).map((row) => mapRow(row as Record<string, unknown>)));
      });
  }, [ready]);

  const addPost = async (post: Omit<CommunityPost, "id" | "createdAt">) => {
    if (!userId) throw new Error("עדיין מתחברים לשרת - נסו שוב בעוד רגע");
    const { data, error } = await supabase
      .from("community_posts")
      .insert({
        author_id: userId,
        type: post.type,
        title: post.title,
        body: post.body,
        settlement_id: post.settlementId,
        phone: post.phone,
        event_date: post.eventDate ?? null,
      })
      .select()
      .single();
    if (error || !data) throw new Error(error?.message ?? "הפרסום נכשל, נסו שוב.");
    setPosts((prev) => [mapRow(data as Record<string, unknown>), ...prev]);
    void supabase.functions.invoke("send-push", {
      body: { kind: "community_post", postId: (data as Record<string, unknown>).id },
    });
  };

  const removePost = async (id: string) => {
    const { error } = await supabase.from("community_posts").delete().eq("id", id);
    if (error) throw new Error(error.message);
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <CommunityContext.Provider value={{ posts, addPost, removePost }}>
      {children}
    </CommunityContext.Provider>
  );
}

export function useCommunity() {
  const ctx = useContext(CommunityContext);
  if (!ctx) throw new Error("useCommunity must be used within CommunityProvider");
  return ctx;
}
