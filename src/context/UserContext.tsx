import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabaseClient";
import { useSession } from "./SessionContext";
import { useBusinesses } from "./BusinessesContext";
import type { PriceAlert } from "../types";

const REFERRAL_CLAIMED_KEY = "bp_referral_claimed_v1";
const REFERRAL_BONUS_POINTS = 10;

// A Supabase query is only sent once it is awaited / .then()-ed, so a bare
// `void supabase.from(...).insert(...)` silently does nothing.
function runWrite(what: string, query: PromiseLike<{ error: { message: string } | null }>) {
  void query.then(({ error }) => {
    if (error) console.error(`Failed to ${what}:`, error.message); // eslint-disable-line no-console
  });
}

export interface OrderRecord {
  id: string;
  businessId: string;
  businessName: string;
  summary: string;
  date: string;
  pointsEarned: number;
}

interface UserContextValue {
  likedIds: string[];
  isLiked: (businessId: string) => boolean;
  toggleLike: (businessId: string) => void;
  points: number;
  addPoints: (amount: number) => void;
  orders: OrderRecord[];
  addOrder: (order: Omit<OrderRecord, "id" | "date">) => void;
  joinedRaffleIds: string[];
  isJoinedRaffle: (raffleId: string) => boolean;
  joinRaffle: (raffleId: string) => void;
  referralCode: string;
  justClaimedReferralBonus: boolean;
  dismissReferralBonusNotice: () => void;
  loyaltyStamps: Record<string, number>;
  loyaltyStampsFor: (businessId: string) => number;
  redeemLoyalty: (businessId: string) => void;
  priceAlerts: PriceAlert[];
  addPriceAlert: (alert: Omit<PriceAlert, "id" | "createdAt">) => void;
  removePriceAlert: (id: string) => void;
  savedJobIds: string[];
  isJobSaved: (businessId: string) => boolean;
  toggleSaveJob: (businessId: string) => void;
  hasReviewed: (businessId: string) => boolean;
  markReviewed: (businessId: string) => void;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const { userId } = useSession();
  const { refreshBusiness, updateBusiness, getById } = useBusinesses();

  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [points, setPoints] = useState(0);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [joinedRaffleIds, setJoinedRaffleIds] = useState<string[]>([]);
  const [loyaltyStamps, setLoyaltyStamps] = useState<Record<string, number>>({});
  const [priceAlerts, setPriceAlerts] = useState<PriceAlert[]>([]);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [reviewedBusinessIds, setReviewedBusinessIds] = useState<string[]>([]);
  const [justClaimedReferralBonus, setJustClaimedReferralBonus] = useState(false);

  const referralCode = userId ? userId.slice(0, 7).toUpperCase() : "";

  // The latest balance, readable synchronously so two awards in a row add up.
  const pointsRef = useRef(0);

  const savePoints = (value: number) => {
    pointsRef.current = value;
    runWrite("save points", supabase.from("user_points").upsert({ user_id: userId!, points: value }));
  };

  useEffect(() => {
    if (!userId) return;
    (async () => {
      const [likes, pts, ord, raffles, loyalty, alerts, saved, reviewed] = await Promise.all([
        supabase.from("liked_businesses").select("business_id").eq("user_id", userId),
        supabase.from("user_points").select("points").eq("user_id", userId).maybeSingle(),
        supabase.from("orders").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
        supabase.from("raffle_entries").select("raffle_id").eq("user_id", userId),
        supabase.from("loyalty_stamps").select("business_id,stamps").eq("user_id", userId),
        supabase.from("price_alerts").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
        supabase.from("saved_jobs").select("business_id").eq("user_id", userId),
        supabase.from("reviews").select("business_id").eq("author_id", userId),
      ]);

      setLikedIds((likes.data ?? []).map((r) => r.business_id as string));
      pointsRef.current = (pts.data?.points as number) ?? 0;
      setPoints(pointsRef.current);
      setOrders(
        (ord.data ?? []).map((o) => ({
          id: o.id as string,
          businessId: o.business_id as string,
          businessName: o.business_name as string,
          summary: o.summary as string,
          date: o.created_at as string,
          pointsEarned: o.points_earned as number,
        }))
      );
      setJoinedRaffleIds((raffles.data ?? []).map((r) => r.raffle_id as string));
      setLoyaltyStamps(
        Object.fromEntries((loyalty.data ?? []).map((r) => [r.business_id as string, r.stamps as number]))
      );
      setPriceAlerts(
        (alerts.data ?? []).map((a) => ({
          id: a.id as string,
          categoryId: a.category_id as string,
          settlementId: (a.settlement_id as string) ?? undefined,
          maxPrice: (a.max_price as number) ?? undefined,
          createdAt: a.created_at as string,
        }))
      );
      setSavedJobIds((saved.data ?? []).map((r) => r.business_id as string));
      setReviewedBusinessIds((reviewed.data ?? []).map((r) => r.business_id as string));

      try {
        const params = new URLSearchParams(window.location.search);
        const ref = params.get("ref");
        const alreadyClaimed = localStorage.getItem(REFERRAL_CLAIMED_KEY) === "1";
        if (ref && ref !== userId.slice(0, 7).toUpperCase() && !alreadyClaimed) {
          localStorage.setItem(REFERRAL_CLAIMED_KEY, "1");
          const newPoints = ((pts.data?.points as number) ?? 0) + REFERRAL_BONUS_POINTS;
          setPoints(newPoints);
          savePoints(newPoints);
          setJustClaimedReferralBonus(true);
        }
      } catch {
        // ignore
      }
    })();
  }, [userId]);

  const addPoints = (amount: number) => {
    if (!userId) return;
    const next = Math.max(0, pointsRef.current + amount);
    setPoints(next);
    savePoints(next);
  };

  const isLiked = (businessId: string) => likedIds.includes(businessId);

  const toggleLike = (businessId: string) => {
    if (!userId) return;
    const alreadyLiked = likedIds.includes(businessId);
    setLikedIds((prev) => (alreadyLiked ? prev.filter((id) => id !== businessId) : [...prev, businessId]));
    addPoints(alreadyLiked ? -5 : 5);
    const current = getById(businessId)?.likeCount ?? 0;
    updateBusiness(businessId, { likeCount: Math.max(0, current + (alreadyLiked ? -1 : 1)) });
    const op = alreadyLiked
      ? supabase.from("liked_businesses").delete().eq("user_id", userId).eq("business_id", businessId)
      : supabase.from("liked_businesses").insert({ user_id: userId, business_id: businessId });
    void op.then(({ error }) => {
      if (error) console.error("Failed to toggle like:", error.message); // eslint-disable-line no-console
      void refreshBusiness(businessId);
    });
  };

  const addOrder = (order: Omit<OrderRecord, "id" | "date">) => {
    if (!userId) return;
    addPoints(order.pointsEarned);
    const stamps = (loyaltyStamps[order.businessId] ?? 0) + 1;
    setLoyaltyStamps((prev) => ({ ...prev, [order.businessId]: stamps }));
    runWrite(
      "save loyalty stamp",
      supabase.from("loyalty_stamps").upsert({ user_id: userId, business_id: order.businessId, stamps })
    );
    void supabase
      .from("orders")
      .insert({
        user_id: userId,
        business_id: order.businessId,
        business_name: order.businessName,
        summary: order.summary,
        points_earned: order.pointsEarned,
      })
      .select()
      .single()
      .then(({ data, error }) => {
        if (error || !data) return;
        setOrders((prev) => [
          {
            id: data.id as string,
            businessId: data.business_id as string,
            businessName: data.business_name as string,
            summary: data.summary as string,
            date: data.created_at as string,
            pointsEarned: data.points_earned as number,
          },
          ...prev,
        ]);
      });
  };

  const isJoinedRaffle = (raffleId: string) => joinedRaffleIds.includes(raffleId);
  const joinRaffle = (raffleId: string) => {
    if (!userId || joinedRaffleIds.includes(raffleId)) return;
    setJoinedRaffleIds((prev) => [...prev, raffleId]);
    runWrite("join raffle", supabase.from("raffle_entries").insert({ user_id: userId, raffle_id: raffleId }));
  };

  const loyaltyStampsFor = (businessId: string) => loyaltyStamps[businessId] ?? 0;
  const redeemLoyalty = (businessId: string) => {
    if (!userId) return;
    setLoyaltyStamps((prev) => ({ ...prev, [businessId]: 0 }));
    runWrite(
      "redeem loyalty card",
      supabase.from("loyalty_stamps").upsert({ user_id: userId, business_id: businessId, stamps: 0 })
    );
  };

  const addPriceAlert = (alert: Omit<PriceAlert, "id" | "createdAt">) => {
    if (!userId) return;
    void supabase
      .from("price_alerts")
      .insert({
        user_id: userId,
        category_id: alert.categoryId,
        settlement_id: alert.settlementId || null,
        max_price: alert.maxPrice ?? null,
      })
      .select()
      .single()
      .then(({ data, error }) => {
        if (error || !data) return;
        setPriceAlerts((prev) => [
          {
            id: data.id as string,
            categoryId: data.category_id as string,
            settlementId: (data.settlement_id as string) ?? undefined,
            maxPrice: (data.max_price as number) ?? undefined,
            createdAt: data.created_at as string,
          },
          ...prev,
        ]);
      });
  };
  const removePriceAlert = (id: string) => {
    setPriceAlerts((prev) => prev.filter((a) => a.id !== id));
    runWrite("remove alert", supabase.from("price_alerts").delete().eq("id", id));
  };

  const isJobSaved = (businessId: string) => savedJobIds.includes(businessId);
  const toggleSaveJob = (businessId: string) => {
    if (!userId) return;
    const alreadySaved = savedJobIds.includes(businessId);
    setSavedJobIds((prev) => (alreadySaved ? prev.filter((id) => id !== businessId) : [...prev, businessId]));
    const op = alreadySaved
      ? supabase.from("saved_jobs").delete().eq("user_id", userId).eq("business_id", businessId)
      : supabase.from("saved_jobs").insert({ user_id: userId, business_id: businessId });
    runWrite("save job", op);
  };

  const hasReviewed = (businessId: string) => reviewedBusinessIds.includes(businessId);
  const markReviewed = (businessId: string) => setReviewedBusinessIds((prev) => [...prev, businessId]);

  return (
    <UserContext.Provider
      value={{
        likedIds,
        isLiked,
        toggleLike,
        points,
        addPoints,
        orders,
        addOrder,
        joinedRaffleIds,
        isJoinedRaffle,
        joinRaffle,
        referralCode,
        justClaimedReferralBonus,
        dismissReferralBonusNotice: () => setJustClaimedReferralBonus(false),
        loyaltyStamps,
        loyaltyStampsFor,
        redeemLoyalty,
        priceAlerts,
        addPriceAlert,
        removePriceAlert,
        savedJobIds,
        isJobSaved,
        toggleSaveJob,
        hasReviewed,
        markReviewed,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}
