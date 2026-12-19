import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabaseClient";
import { useSession } from "./SessionContext";
import type { BusinessPost } from "../types";

interface BusinessPostsContextValue {
  posts: BusinessPost[];
  postsForBusiness: (businessId: string) => BusinessPost[];
  addPost: (businessId: string, text: string, imageUrl?: string) => Promise<void>;
  removePost: (id: string) => Promise<void>;
}

const BusinessPostsContext = createContext<BusinessPostsContextValue | null>(null);

function mapRow(row: Record<string, unknown>): BusinessPost {
  return {
    id: row.id as string,
    businessId: row.business_id as string,
    text: row.text as string,
    imageUrl: (row.image_url as string) ?? undefined,
    createdAt: row.created_at as string,
  };
}

export function BusinessPostsProvider({ children }: { children: ReactNode }) {
  const { ready } = useSession();
  const [posts, setPosts] = useState<BusinessPost[]>([]);

  useEffect(() => {
    // Wait for the (anonymous) session to be established first - querying before
    // the client has a resolved auth context can silently come back empty.
    if (!ready) return;
    supabase
      .from("business_posts")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          console.error("Failed to load business posts:", error.message); // eslint-disable-line no-console
          return;
        }
        setPosts((data ?? []).map((row) => mapRow(row as Record<string, unknown>)));
      });
  }, [ready]);

  const postsForBusiness = (businessId: string) => posts.filter((p) => p.businessId === businessId);

  const addPost = async (businessId: string, text: string, imageUrl?: string) => {
    const { data, error } = await supabase
      .from("business_posts")
      .insert({ business_id: businessId, text, image_url: imageUrl ?? null })
      .select()
      .single();
    if (error) throw new Error(error.message);
    setPosts((prev) => [mapRow(data as Record<string, unknown>), ...prev]);
  };

  const removePost = async (id: string) => {
    const { error } = await supabase.from("business_posts").delete().eq("id", id);
    if (error) throw new Error(error.message);
    setPosts((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <BusinessPostsContext.Provider value={{ posts, postsForBusiness, addPost, removePost }}>
      {children}
    </BusinessPostsContext.Provider>
  );
}

export function useBusinessPosts() {
  const ctx = useContext(BusinessPostsContext);
  if (!ctx) throw new Error("useBusinessPosts must be used within BusinessPostsProvider");
  return ctx;
}
