import type { PageStyle } from "../lib/pageStyle";

export type BusinessTemplate = "food" | "service" | "shop" | "listing";

export type ListingKind = "job" | "rent" | "sale";

export interface Settlement {
  id: string;
  name: string;
  region: "בקעת הירדן" | "עמק בית שאן והמעיינות" | "עמק הירדן";
  lat: number;
  lng: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string; // emoji placeholder until real icon set is attached
  image: string; // gradient/placeholder key
  template: BusinessTemplate;
  listingKind?: ListingKind;
}

export interface OpeningHoursRange {
  day: number; // 0=Sunday .. 6=Saturday
  open: string; // "09:00"
  close: string; // "18:00"
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  image?: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  durationMinutes: number;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  image?: string;
  inStock: boolean;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  date: string;
}

export interface Business {
  id: string;
  ownerId?: string; // auth.users id of the publisher; undefined for not-yet-migrated/local-only data
  name: string;
  categoryId: string;
  template: BusinessTemplate;
  settlementId: string;
  settlementName?: string; // only set for a settlement typed by hand, not from the fixed list
  shortDescription: string;
  description: string;
  phone: string;
  whatsapp: string;
  address: string;
  lat: number;
  lng: number;
  rating: number;
  reviewCount: number;
  viewCount: number;
  likeCount: number;
  isFeatured: boolean;
  isPremium: boolean;
  wantsGrowthContact?: boolean;
  coverColor: string; // gradient key for placeholder cover
  openingHours: OpeningHoursRange[];
  menu?: MenuItem[];
  services?: ServiceItem[];
  products?: Product[];
  reviews: Review[];
  gallery: string[]; // placeholder color keys
  createdAt: string;
  listingKind?: ListingKind;
  listingDetails?: ListingDetails;
  leadCount?: number; // how many times a resident tapped call/whatsapp from a "request a service" match
  premiumUntil?: string; // ISO date; demo subscription expiry for the "מומלץ" upgrade
  loyaltyGoal?: number; // e.g. 5 — number of orders/visits to earn the reward
  loyaltyReward?: string; // e.g. "קפה חינם"
  offerText?: string; // e.g. "10% הנחה למצטרפים חדשים"
  offerExpiresAt?: string; // ISO date; offer hides itself once passed
  photoUrls: string[]; // real uploaded photos (Supabase Storage public URLs)
  adFeaturedUntil?: string; // ISO date; active paid home-page carousel placement
  adTitle?: string; // custom headline for the carousel slide (quick ads skip this)
  adMediaUrl?: string; // custom image or video for the carousel slide
  pageStyle?: PageStyle; // the look the owner chose for their page
}

export interface PropertyRequest {
  id: string;
  userId: string;
  kind: "rent" | "sale";
  settlementId?: string;
  minRooms?: number;
  maxPrice?: number;
  note: string;
  createdAt: string;
}

export interface PriceAlert {
  id: string;
  categoryId: string;
  settlementId?: string; // undefined/"" = any settlement
  maxPrice?: number; // undefined = any price
  createdAt: string;
}

export type CommunityPostType = "lost-found" | "carpool" | "secondhand" | "event";

export interface CommunityPost {
  authorId?: string;
  id: string;
  type: CommunityPostType;
  title: string;
  body: string;
  settlementId: string;
  phone: string;
  createdAt: string;
  eventDate?: string; // ISO date; set for type "event" only
}

export interface ListingDetails {
  // used for jobs / rentals / sales
  price?: number; // salary or rent/sale price
  rooms?: number;
  sizeSqm?: number;
  floor?: number;
  // apartments and houses; the choices are in lib/property.ts
  propertyType?: string;
  totalFloors?: number;
  condition?: string;
  features?: string[];
  entry?: string; // ISO date, or a word such as "מיידית"
  buildingFee?: number; // ועד בית, per month
  cityTax?: number; // ארנונה, per month
  broker?: boolean;
  contactName?: string;
  employmentType?: string; // for jobs: "משרה חלקית" / "משרה מלאה"
  seeking?: boolean; // for jobs: true = a person looking for work, false/undefined = an employer posting a job
  publishedUntil?: string; // ISO date; demo paid-listing expiry for jobs/rent/sale ads
}

export interface BusinessStory {
  id: string;
  businessId: string;
  emoji: string;
  text: string;
  createdAt: string; // ISO date; stories auto-expire 24h after this
}

export interface BusinessPost {
  id: string;
  businessId: string;
  text: string;
  imageUrl?: string;
  createdAt: string;
}

export interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}
