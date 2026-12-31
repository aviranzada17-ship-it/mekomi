// Hand-written to match supabase/migrations/0001_init.sql + 0002_business_ids_and_extras.sql.
// Once the project is live, replace this file by running:
//   npx supabase gen types typescript --project-id <your-project-id> > src/lib/database.types.ts

type Tables = Database["public"]["Tables"];

export interface Database {
  public: {
    Tables: {
      settlements: {
        Row: {
          id: string;
          name: string;
          region: "בקעת הירדן" | "עמק בית שאן והמעיינות" | "עמק הירדן";
          lat: number;
          lng: number;
        };
        Insert: Tables["settlements"]["Row"];
        Update: Partial<Tables["settlements"]["Row"]>;
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          icon: string | null;
          image: string | null;
          template: "food" | "service" | "shop" | "listing";
          listing_kind: "job" | "rent" | "sale" | null;
        };
        Insert: Tables["categories"]["Row"];
        Update: Partial<Tables["categories"]["Row"]>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          phone: string | null;
          created_at: string;
        };
        Insert: Partial<Tables["profiles"]["Row"]> & { id: string };
        Update: Partial<Tables["profiles"]["Row"]>;
        Relationships: [];
      };
      businesses: {
        Row: {
          id: string;
          owner_id: string | null;
          name: string;
          category_id: string;
          template: "food" | "service" | "shop" | "listing";
          settlement_id: string;
          short_description: string;
          description: string;
          phone: string;
          whatsapp: string;
          address: string;
          lat: number;
          lng: number;
          rating: number;
          review_count: number;
          view_count: number;
          like_count: number;
          is_featured: boolean;
          is_premium: boolean;
          wants_growth_contact: boolean;
          cover_color: string;
          opening_hours: { day: number; open: string; close: string }[];
          gallery: string[];
          listing_kind: "job" | "rent" | "sale" | null;
          listing_details: Record<string, unknown> | null;
          lead_count: number;
          premium_until: string | null;
          loyalty_goal: number | null;
          loyalty_reward: string | null;
          offer_text: string | null;
          offer_expires_at: string | null;
          photo_urls: string[];
          ad_featured_until: string | null;
          ad_title: string | null;
          ad_media_url: string | null;
          settlement_name: string | null;
          page_style: Record<string, unknown>;
          created_at: string;
        };
        Insert: Partial<Tables["businesses"]["Row"]> & {
          id: string;
          name: string;
          category_id: string;
          template: "food" | "service" | "shop" | "listing";
          settlement_id: string;
          lat: number;
          lng: number;
        };
        Update: Partial<Tables["businesses"]["Row"]>;
        Relationships: [];
      };
      menu_items: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          description: string | null;
          price: number;
          category: string;
          image: string | null;
          sort_order: number;
        };
        Insert: Partial<Tables["menu_items"]["Row"]> & {
          business_id: string;
          name: string;
          price: number;
          category: string;
        };
        Update: Partial<Tables["menu_items"]["Row"]>;
        Relationships: [];
      };
      service_items: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          duration_minutes: number;
          price: number;
          sort_order: number;
        };
        Insert: Partial<Tables["service_items"]["Row"]> & {
          business_id: string;
          name: string;
          duration_minutes: number;
          price: number;
        };
        Update: Partial<Tables["service_items"]["Row"]>;
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          business_id: string;
          name: string;
          price: number;
          image: string | null;
          in_stock: boolean;
          sort_order: number;
        };
        Insert: Partial<Tables["products"]["Row"]> & {
          business_id: string;
          name: string;
          price: number;
        };
        Update: Partial<Tables["products"]["Row"]>;
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          business_id: string;
          author_id: string;
          author_name: string;
          rating: number;
          text: string;
          created_at: string;
        };
        Insert: Partial<Tables["reviews"]["Row"]> & {
          business_id: string;
          author_id: string;
          author_name: string;
          rating: number;
        };
        Update: Partial<Tables["reviews"]["Row"]>;
        Relationships: [];
      };
      community_posts: {
        Row: {
          id: string;
          author_id: string | null;
          type: "lost-found" | "carpool" | "secondhand" | "event";
          title: string;
          body: string;
          settlement_id: string;
          phone: string;
          event_date: string | null;
          created_at: string;
        };
        Insert: Partial<Tables["community_posts"]["Row"]> & {
          type: "lost-found" | "carpool" | "secondhand" | "event";
          title: string;
          body: string;
          settlement_id: string;
          phone: string;
        };
        Update: Partial<Tables["community_posts"]["Row"]>;
        Relationships: [];
      };
      liked_businesses: {
        Row: { user_id: string; business_id: string; created_at: string };
        Insert: { user_id: string; business_id: string; created_at?: string };
        Update: Partial<Tables["liked_businesses"]["Row"]>;
        Relationships: [];
      };
      saved_jobs: {
        Row: { user_id: string; business_id: string; created_at: string };
        Insert: { user_id: string; business_id: string; created_at?: string };
        Update: Partial<Tables["saved_jobs"]["Row"]>;
        Relationships: [];
      };
      price_alerts: {
        Row: {
          id: string;
          user_id: string;
          category_id: string;
          settlement_id: string | null;
          max_price: number | null;
          created_at: string;
        };
        Insert: Partial<Tables["price_alerts"]["Row"]> & {
          user_id: string;
          category_id: string;
        };
        Update: Partial<Tables["price_alerts"]["Row"]>;
        Relationships: [];
      };
      loyalty_stamps: {
        Row: { user_id: string; business_id: string; stamps: number };
        Insert: Partial<Tables["loyalty_stamps"]["Row"]> & {
          user_id: string;
          business_id: string;
        };
        Update: Partial<Tables["loyalty_stamps"]["Row"]>;
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          business_id: string | null;
          business_name: string;
          summary: string;
          points_earned: number;
          created_at: string;
        };
        Insert: Partial<Tables["orders"]["Row"]> & {
          user_id: string;
          business_name: string;
          summary: string;
        };
        Update: Partial<Tables["orders"]["Row"]>;
        Relationships: [];
      };
      raffle_entries: {
        Row: { user_id: string; raffle_id: string; created_at: string };
        Insert: { user_id: string; raffle_id: string; created_at?: string };
        Update: Partial<Tables["raffle_entries"]["Row"]>;
        Relationships: [];
      };
      user_points: {
        Row: { user_id: string; points: number };
        Insert: { user_id: string; points?: number };
        Update: Partial<Tables["user_points"]["Row"]>;
        Relationships: [];
      };
      leads: {
        Row: { id: string; business_id: string; channel: "whatsapp" | "phone"; created_at: string };
        Insert: { business_id: string; channel: "whatsapp" | "phone"; created_at?: string };
        Update: Partial<Tables["leads"]["Row"]>;
        Relationships: [];
      };
      raffles: {
        Row: {
          id: string;
          title: string;
          prize: string;
          sponsor_name: string;
          sponsor_business_id: string | null;
          min_points: number;
          deadline: string;
          emoji: string;
          created_at: string;
        };
        Insert: Partial<Tables["raffles"]["Row"]> & {
          title: string;
          prize: string;
          sponsor_name: string;
          deadline: string;
        };
        Update: Partial<Tables["raffles"]["Row"]>;
        Relationships: [];
      };
      business_stories: {
        Row: { id: string; business_id: string; emoji: string; text: string; created_at: string };
        Insert: Partial<Tables["business_stories"]["Row"]> & {
          business_id: string;
          emoji: string;
          text: string;
        };
        Update: Partial<Tables["business_stories"]["Row"]>;
        Relationships: [];
      };
      business_posts: {
        Row: { id: string; business_id: string; text: string; image_url: string | null; created_at: string };
        Insert: Partial<Tables["business_posts"]["Row"]> & {
          business_id: string;
          text: string;
        };
        Update: Partial<Tables["business_posts"]["Row"]>;
        Relationships: [];
      };
      push_subscriptions: {
        Row: {
          id: string;
          user_id: string;
          endpoint: string;
          p256dh: string;
          auth: string;
          settlement_id: string | null;
          created_at: string;
        };
        Insert: Partial<Tables["push_subscriptions"]["Row"]> & {
          user_id: string;
          endpoint: string;
          p256dh: string;
          auth: string;
        };
        Update: Partial<Tables["push_subscriptions"]["Row"]>;
        Relationships: [];
      };
      terms_acceptances: {
        Row: {
          id: number;
          user_id: string;
          business_id: string;
          business_name: string;
          signer_name: string;
          terms_version: string;
          accepted_at: string;
        };
        Insert: {
          user_id: string;
          business_id: string;
          business_name: string;
          signer_name: string;
          terms_version: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      property_requests: {
        Row: {
          id: string;
          user_id: string;
          kind: "rent" | "sale";
          settlement_id: string | null;
          min_rooms: number | null;
          max_price: number | null;
          note: string;
          created_at: string;
        };
        Insert: Partial<Tables["property_requests"]["Row"]> & {
          user_id: string;
          kind: "rent" | "sale";
        };
        Update: Partial<Tables["property_requests"]["Row"]>;
        Relationships: [];
      };
    };

    Views: Record<string, never>;
    Functions: {
      business_visit_stats: {
        Args: { target_id: string };
        Returns: { visitors: number; days: { day: string; visitors: number; views: number }[] } | null;
      };
      increment_business_view: {
        Args: { target_id: string };
        Returns: void;
      };
    };
  };
}
