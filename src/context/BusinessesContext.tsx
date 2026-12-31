import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabaseClient";
import { useSession } from "./SessionContext";
import type { Database } from "../lib/database.types";
import { parsePageStyle } from "../lib/pageStyle";
import type { Business, MenuItem, ServiceItem, Product, Review } from "../types";

const SELECT = "*, menu_items(*), service_items(*), products(*), reviews(*)";

interface BusinessesContextValue {
  businesses: Business[];
  loading: boolean;
  addBusiness: (business: Business) => Promise<void>;
  updateBusiness: (id: string, patch: Partial<Business>) => Promise<boolean>;
  removeBusiness: (id: string) => Promise<void>;
  myBusinessIds: string[];
  getById: (id: string) => Business | undefined;
  addReview: (businessId: string, review: { authorName: string; rating: number; text: string }) => Promise<void>;
  addLead: (businessId: string, channel: "whatsapp" | "phone") => void;
  refreshBusiness: (businessId: string) => Promise<void>;
  recordView: (businessId: string) => void;
  addMenuItem: (businessId: string, item: Omit<MenuItem, "id">) => Promise<void>;
  updateMenuItem: (businessId: string, itemId: string, patch: Partial<Omit<MenuItem, "id">>) => Promise<void>;
  removeMenuItem: (businessId: string, itemId: string) => Promise<void>;
  addServiceItem: (businessId: string, item: Omit<ServiceItem, "id">) => Promise<void>;
  updateServiceItem: (businessId: string, itemId: string, patch: Partial<Omit<ServiceItem, "id">>) => Promise<void>;
  removeServiceItem: (businessId: string, itemId: string) => Promise<void>;
  addProduct: (businessId: string, item: Omit<Product, "id">) => Promise<void>;
  updateProduct: (businessId: string, itemId: string, patch: Partial<Omit<Product, "id">>) => Promise<void>;
  removeProduct: (businessId: string, itemId: string) => Promise<void>;
}

const BusinessesContext = createContext<BusinessesContextValue | null>(null);

function mapRow(row: Record<string, unknown>): Business {
  const menuItems = (row.menu_items as Record<string, unknown>[] | null) ?? [];
  const serviceItems = (row.service_items as Record<string, unknown>[] | null) ?? [];
  const products = (row.products as Record<string, unknown>[] | null) ?? [];
  const reviews = (row.reviews as Record<string, unknown>[] | null) ?? [];

  return {
    id: row.id as string,
    ownerId: (row.owner_id as string | null) ?? undefined,
    name: row.name as string,
    categoryId: row.category_id as string,
    template: row.template as Business["template"],
    settlementId: row.settlement_id as string,
    shortDescription: row.short_description as string,
    description: row.description as string,
    phone: row.phone as string,
    whatsapp: row.whatsapp as string,
    address: row.address as string,
    lat: row.lat as number,
    lng: row.lng as number,
    rating: Number(row.rating),
    reviewCount: row.review_count as number,
    viewCount: row.view_count as number,
    likeCount: row.like_count as number,
    isFeatured: row.is_featured as boolean,
    isPremium: row.is_premium as boolean,
    wantsGrowthContact: (row.wants_growth_contact as boolean) ?? undefined,
    coverColor: row.cover_color as string,
    openingHours: (row.opening_hours as Business["openingHours"]) ?? [],
    menu: [...menuItems]
      .sort((a, b) => (a.sort_order as number) - (b.sort_order as number))
      .map((m): MenuItem => ({
        id: m.id as string,
        name: m.name as string,
        description: (m.description as string) ?? undefined,
        price: Number(m.price),
        category: m.category as string,
        image: (m.image as string) ?? undefined,
      })),
    services: [...serviceItems]
      .sort((a, b) => (a.sort_order as number) - (b.sort_order as number))
      .map((s): ServiceItem => ({
        id: s.id as string,
        name: s.name as string,
        durationMinutes: s.duration_minutes as number,
        price: Number(s.price),
      })),
    products: [...products]
      .sort((a, b) => (a.sort_order as number) - (b.sort_order as number))
      .map((p): Product => ({
        id: p.id as string,
        name: p.name as string,
        price: Number(p.price),
        image: (p.image as string) ?? undefined,
        inStock: p.in_stock as boolean,
      })),
    reviews: [...reviews]
      .sort((a, b) => new Date(b.created_at as string).getTime() - new Date(a.created_at as string).getTime())
      .map((r): Review => ({
        id: r.id as string,
        author: r.author_name as string,
        rating: r.rating as number,
        text: r.text as string,
        date: r.created_at as string,
      })),
    gallery: (row.gallery as string[]) ?? [],
    createdAt: row.created_at as string,
    listingKind: (row.listing_kind as Business["listingKind"]) ?? undefined,
    listingDetails: (row.listing_details as Business["listingDetails"]) ?? undefined,
    leadCount: (row.lead_count as number) ?? 0,
    premiumUntil: (row.premium_until as string) ?? undefined,
    loyaltyGoal: (row.loyalty_goal as number) ?? undefined,
    loyaltyReward: (row.loyalty_reward as string) ?? undefined,
    offerText: (row.offer_text as string) ?? undefined,
    offerExpiresAt: (row.offer_expires_at as string) ?? undefined,
    photoUrls: (row.photo_urls as string[]) ?? [],
    adFeaturedUntil: (row.ad_featured_until as string) ?? undefined,
    adTitle: (row.ad_title as string) ?? undefined,
    adMediaUrl: (row.ad_media_url as string) ?? undefined,
    settlementName: (row.settlement_name as string) ?? undefined,
    pageStyle: parsePageStyle(row.page_style),
  };
}

// Only the plain, owner-editable columns on the businesses table itself — review/lead/like
// aggregates are server-computed via triggers and must never be set directly from the client.
function toRow(patch: Partial<Business>): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if (patch.name !== undefined) row.name = patch.name;
  if (patch.categoryId !== undefined) row.category_id = patch.categoryId;
  if (patch.template !== undefined) row.template = patch.template;
  if (patch.settlementId !== undefined) row.settlement_id = patch.settlementId;
  if (patch.shortDescription !== undefined) row.short_description = patch.shortDescription;
  if (patch.description !== undefined) row.description = patch.description;
  if (patch.phone !== undefined) row.phone = patch.phone;
  if (patch.whatsapp !== undefined) row.whatsapp = patch.whatsapp;
  if (patch.address !== undefined) row.address = patch.address;
  if (patch.lat !== undefined) row.lat = patch.lat;
  if (patch.lng !== undefined) row.lng = patch.lng;
  if (patch.isFeatured !== undefined) row.is_featured = patch.isFeatured;
  if (patch.isPremium !== undefined) row.is_premium = patch.isPremium;
  if (patch.wantsGrowthContact !== undefined) row.wants_growth_contact = patch.wantsGrowthContact;
  if (patch.coverColor !== undefined) row.cover_color = patch.coverColor;
  if (patch.openingHours !== undefined) row.opening_hours = patch.openingHours;
  if (patch.gallery !== undefined) row.gallery = patch.gallery;
  if (patch.listingKind !== undefined) row.listing_kind = patch.listingKind;
  if (patch.listingDetails !== undefined) row.listing_details = patch.listingDetails;
  if (patch.photoUrls !== undefined) row.photo_urls = patch.photoUrls;
  if (patch.pageStyle !== undefined) row.page_style = patch.pageStyle;
  // these are optional fields that callers also clear by passing undefined,
  // so presence-check with `in` rather than `!== undefined`.
  if ("premiumUntil" in patch) row.premium_until = patch.premiumUntil ?? null;
  if ("loyaltyGoal" in patch) row.loyalty_goal = patch.loyaltyGoal ?? null;
  if ("loyaltyReward" in patch) row.loyalty_reward = patch.loyaltyReward ?? null;
  if ("offerText" in patch) row.offer_text = patch.offerText ?? null;
  if ("offerExpiresAt" in patch) row.offer_expires_at = patch.offerExpiresAt ?? null;
  if ("adFeaturedUntil" in patch) row.ad_featured_until = patch.adFeaturedUntil ?? null;
  if ("adTitle" in patch) row.ad_title = patch.adTitle ?? null;
  if ("adMediaUrl" in patch) row.ad_media_url = patch.adMediaUrl ?? null;
  if ("settlementName" in patch) row.settlement_name = patch.settlementName ?? null;
  return row;
}

export function BusinessesProvider({ children }: { children: ReactNode }) {
  const { userId, ready } = useSession();
  const [allBusinesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    const { data, error } = await supabase
      .from("businesses")
      .select(SELECT)
      .order("created_at", { ascending: false });
    if (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to load businesses:", error.message);
      return;
    }
    setBusinesses((data ?? []).map((row) => mapRow(row as unknown as Record<string, unknown>)));
  };

  useEffect(() => {
    // Wait for the (anonymous) session to be established first - querying before
    // the client has a resolved auth context can silently come back empty.
    if (!ready) return;
    loadAll().finally(() => setLoading(false));
  }, [ready]);

  // Listings run for 30 days, and owners can stop publishing a business page.
  // After that only the owner still sees them.
  const businesses = useMemo(
    () =>
      allBusinesses.filter((b) => {
        const until = b.listingDetails?.publishedUntil;
        const isPublic = !b.pageStyle?.hidden && (!until || new Date(until).getTime() > Date.now());
        return isPublic || b.ownerId === userId;
      }),
    [allBusinesses, userId]
  );

  const getById = (id: string) => businesses.find((b) => b.id === id);

  const myBusinessIds = useMemo(
    () => (userId ? businesses.filter((b) => b.ownerId === userId).map((b) => b.id) : []),
    [businesses, userId]
  );

  const refreshBusiness = async (businessId: string) => {
    const { data, error } = await supabase.from("businesses").select(SELECT).eq("id", businessId).single();
    if (error) console.error("Failed to refresh business:", error.message); // eslint-disable-line no-console
    if (error || !data) return;
    const updated = mapRow(data as unknown as Record<string, unknown>);
    setBusinesses((prev) =>
      prev.some((b) => b.id === businessId)
        ? prev.map((b) => (b.id === businessId ? updated : b))
        : [updated, ...prev]
    );
  };

  const addBusiness = async (business: Business) => {
    if (!userId) throw new Error("עדיין מתחברים לשרת - נסו שוב בעוד רגע");
    const row = { ...toRow(business), id: business.id, owner_id: userId } as Database["public"]["Tables"]["businesses"]["Insert"];
    const { error } = await supabase.from("businesses").insert(row);
    if (error) throw new Error(error.message);

    if (business.menu?.length) {
      await supabase.from("menu_items").insert(
        business.menu.map((m, i) => ({
          business_id: business.id,
          name: m.name,
          description: m.description ?? null,
          price: m.price,
          category: m.category,
          image: m.image ?? null,
          sort_order: i,
        }))
      );
    }
    if (business.services?.length) {
      await supabase.from("service_items").insert(
        business.services.map((s, i) => ({
          business_id: business.id,
          name: s.name,
          duration_minutes: s.durationMinutes,
          price: s.price,
          sort_order: i,
        }))
      );
    }
    if (business.products?.length) {
      await supabase.from("products").insert(
        business.products.map((p, i) => ({
          business_id: business.id,
          name: p.name,
          price: p.price,
          image: p.image ?? null,
          in_stock: p.inStock,
          sort_order: i,
        }))
      );
    }

    await refreshBusiness(business.id);
  };

  const addMenuItem = async (businessId: string, item: Omit<MenuItem, "id">) => {
    const sortOrder = businesses.find((b) => b.id === businessId)?.menu?.length ?? 0;
    const { error } = await supabase.from("menu_items").insert({
      business_id: businessId,
      name: item.name,
      description: item.description ?? null,
      price: item.price,
      category: item.category,
      image: item.image ?? null,
      sort_order: sortOrder,
    });
    if (error) throw new Error(error.message);
    await refreshBusiness(businessId);
  };

  const updateMenuItem = async (businessId: string, itemId: string, patch: Partial<Omit<MenuItem, "id">>) => {
    const row: Record<string, unknown> = {};
    if (patch.name !== undefined) row.name = patch.name;
    if (patch.description !== undefined) row.description = patch.description ?? null;
    if (patch.price !== undefined) row.price = patch.price;
    if (patch.category !== undefined) row.category = patch.category;
    if (patch.image !== undefined) row.image = patch.image ?? null;
    const { error } = await supabase
      .from("menu_items")
      .update(row as Database["public"]["Tables"]["menu_items"]["Update"])
      .eq("id", itemId);
    if (error) throw new Error(error.message);
    await refreshBusiness(businessId);
  };

  const removeMenuItem = async (businessId: string, itemId: string) => {
    const { error } = await supabase.from("menu_items").delete().eq("id", itemId);
    if (error) throw new Error(error.message);
    await refreshBusiness(businessId);
  };

  const addServiceItem = async (businessId: string, item: Omit<ServiceItem, "id">) => {
    const sortOrder = businesses.find((b) => b.id === businessId)?.services?.length ?? 0;
    const { error } = await supabase.from("service_items").insert({
      business_id: businessId,
      name: item.name,
      duration_minutes: item.durationMinutes,
      price: item.price,
      sort_order: sortOrder,
    });
    if (error) throw new Error(error.message);
    await refreshBusiness(businessId);
  };

  const updateServiceItem = async (businessId: string, itemId: string, patch: Partial<Omit<ServiceItem, "id">>) => {
    const row: Record<string, unknown> = {};
    if (patch.name !== undefined) row.name = patch.name;
    if (patch.durationMinutes !== undefined) row.duration_minutes = patch.durationMinutes;
    if (patch.price !== undefined) row.price = patch.price;
    const { error } = await supabase
      .from("service_items")
      .update(row as Database["public"]["Tables"]["service_items"]["Update"])
      .eq("id", itemId);
    if (error) throw new Error(error.message);
    await refreshBusiness(businessId);
  };

  const removeServiceItem = async (businessId: string, itemId: string) => {
    const { error } = await supabase.from("service_items").delete().eq("id", itemId);
    if (error) throw new Error(error.message);
    await refreshBusiness(businessId);
  };

  const addProduct = async (businessId: string, item: Omit<Product, "id">) => {
    const sortOrder = businesses.find((b) => b.id === businessId)?.products?.length ?? 0;
    const { error } = await supabase.from("products").insert({
      business_id: businessId,
      name: item.name,
      price: item.price,
      image: item.image ?? null,
      in_stock: item.inStock,
      sort_order: sortOrder,
    });
    if (error) throw new Error(error.message);
    await refreshBusiness(businessId);
  };

  const updateProduct = async (businessId: string, itemId: string, patch: Partial<Omit<Product, "id">>) => {
    const row: Record<string, unknown> = {};
    if (patch.name !== undefined) row.name = patch.name;
    if (patch.price !== undefined) row.price = patch.price;
    if (patch.image !== undefined) row.image = patch.image ?? null;
    if (patch.inStock !== undefined) row.in_stock = patch.inStock;
    const { error } = await supabase
      .from("products")
      .update(row as Database["public"]["Tables"]["products"]["Update"])
      .eq("id", itemId);
    if (error) throw new Error(error.message);
    await refreshBusiness(businessId);
  };

  const removeProduct = async (businessId: string, itemId: string) => {
    const { error } = await supabase.from("products").delete().eq("id", itemId);
    if (error) throw new Error(error.message);
    await refreshBusiness(businessId);
  };

  const removeBusiness = async (id: string) => {
    const { data, error } = await supabase.from("businesses").delete().eq("id", id).select("id");
    if (error || !data?.length) throw new Error(error?.message ?? "not the owner");
    setBusinesses((prev) => prev.filter((b) => b.id !== id));
  };

  // Applies the change on screen right away, then saves it. If the server
  // rejects it, the real row is loaded back. Resolves to whether it was saved.
  const updateBusiness = async (id: string, patch: Partial<Business>): Promise<boolean> => {
    const row = toRow(patch);
    setBusinesses((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    if (Object.keys(row).length === 0) return true;
    const { data, error } = await supabase
      .from("businesses")
      .update(row as Database["public"]["Tables"]["businesses"]["Update"])
      .eq("id", id)
      .select("id");
    if (!error && data?.length) return true;
    console.error("Failed to update business:", error?.message ?? "not the owner"); // eslint-disable-line no-console
    await refreshBusiness(id);
    return false;
  };

  const addReview = async (businessId: string, review: { authorName: string; rating: number; text: string }) => {
    if (!userId) return;
    const { error } = await supabase.from("reviews").insert({
      business_id: businessId,
      author_id: userId,
      author_name: review.authorName,
      rating: review.rating,
      text: review.text,
    });
    if (error) throw new Error(error.message);
    await refreshBusiness(businessId);
    void supabase.functions.invoke("send-push", { body: { kind: "business_review", businessId } });
  };

  const addLead = (businessId: string, channel: "whatsapp" | "phone") => {
    if (myBusinessIds.includes(businessId)) return; // owners testing their own page aren't leads
    setBusinesses((prev) =>
      prev.map((b) => (b.id === businessId ? { ...b, leadCount: (b.leadCount ?? 0) + 1 } : b))
    );
    void supabase
      .from("leads")
      .insert({ business_id: businessId, channel })
      .then(({ error }) => {
        if (error) console.error("Failed to log lead:", error.message); // eslint-disable-line no-console
      });
    void supabase.functions.invoke("send-push", { body: { kind: "business_lead", businessId, channel } });
  };

  // One view per person per visit to the app: moving from the quick view to the
  // full page, or coming back to it, is still the same look at the business.
  const viewed = useRef(new Set<string>());
  const recordView = (businessId: string) => {
    if (viewed.current.has(businessId) || myBusinessIds.includes(businessId)) return;
    viewed.current.add(businessId);
    setBusinesses((prev) =>
      prev.map((b) => (b.id === businessId ? { ...b, viewCount: b.viewCount + 1 } : b))
    );
    void supabase.rpc("increment_business_view", { target_id: businessId }).then(({ error }) => {
      if (error) console.error("Failed to record view:", error.message); // eslint-disable-line no-console
    });
  };

  return (
    <BusinessesContext.Provider
      value={{
        businesses,
        loading,
        addBusiness,
        updateBusiness,
        removeBusiness,
        myBusinessIds,
        getById,
        addReview,
        addLead,
        refreshBusiness,
        recordView,
        addMenuItem,
        updateMenuItem,
        removeMenuItem,
        addServiceItem,
        updateServiceItem,
        removeServiceItem,
        addProduct,
        updateProduct,
        removeProduct,
      }}
    >
      {children}
    </BusinessesContext.Provider>
  );
}

export function useBusinesses() {
  const ctx = useContext(BusinessesContext);
  if (!ctx) throw new Error("useBusinesses must be used within BusinessesProvider");
  return ctx;
}
