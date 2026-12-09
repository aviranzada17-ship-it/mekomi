-- מקומי — initial schema
-- Run this once in the Supabase SQL editor (or via `supabase db push`) on a fresh project.

-- ============================================================================
-- Reference data: settlements & categories (public, read-only from the app)
-- ============================================================================

create table settlements (
  id text primary key,
  name text not null,
  region text not null check (region in ('גוש שילה', 'מטה בנימין')),
  lat double precision not null,
  lng double precision not null
);

create table categories (
  id text primary key,
  name text not null,
  icon text,
  image text,
  template text not null check (template in ('food', 'service', 'shop', 'listing')),
  listing_kind text check (listing_kind in ('job', 'rent', 'sale'))
);

-- ============================================================================
-- Profiles: one row per auth.users row (anonymous or permanent), auto-created
-- ============================================================================

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  phone text,
  created_at timestamptz not null default now()
);

create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================================
-- Businesses (and listings — jobs/rentals/sales reuse this table, as in the app)
-- ============================================================================

create table businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references profiles (id) on delete set null,
  name text not null,
  category_id text not null references categories (id),
  template text not null check (template in ('food', 'service', 'shop', 'listing')),
  settlement_id text not null references settlements (id),
  short_description text not null default '',
  description text not null default '',
  phone text not null default '',
  whatsapp text not null default '',
  address text not null default '',
  lat double precision not null,
  lng double precision not null,
  rating numeric(2, 1) not null default 0,
  review_count integer not null default 0,
  view_count integer not null default 0,
  like_count integer not null default 0,
  is_featured boolean not null default false,
  is_premium boolean not null default false,
  wants_growth_contact boolean not null default false,
  cover_color text not null default 'coral',
  opening_hours jsonb not null default '[]',
  gallery jsonb not null default '[]',
  listing_kind text check (listing_kind in ('job', 'rent', 'sale')),
  listing_details jsonb,
  lead_count integer not null default 0,
  premium_until timestamptz,
  loyalty_goal integer,
  loyalty_reward text,
  created_at timestamptz not null default now()
);

create index businesses_settlement_idx on businesses (settlement_id);
create index businesses_category_idx on businesses (category_id);
create index businesses_owner_idx on businesses (owner_id);

-- Menu items / services / products: normalized child rows instead of the app's
-- in-memory arrays, so a business owner can edit one item without rewriting the whole row.

create table menu_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses (id) on delete cascade,
  name text not null,
  description text,
  price numeric not null,
  category text not null,
  image text,
  sort_order integer not null default 0
);

create table service_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses (id) on delete cascade,
  name text not null,
  duration_minutes integer not null,
  price numeric not null,
  sort_order integer not null default 0
);

create table products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses (id) on delete cascade,
  name text not null,
  price numeric not null,
  image text,
  in_stock boolean not null default true,
  sort_order integer not null default 0
);

create index menu_items_business_idx on menu_items (business_id);
create index service_items_business_idx on service_items (business_id);
create index products_business_idx on products (business_id);

-- ============================================================================
-- Reviews — one per (business, author); enforced here instead of only in the UI
-- ============================================================================

create table reviews (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses (id) on delete cascade,
  author_id uuid not null references profiles (id) on delete cascade,
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  text text not null default '',
  created_at timestamptz not null default now(),
  unique (business_id, author_id)
);

create index reviews_business_idx on reviews (business_id);

-- ============================================================================
-- Community board
-- ============================================================================

create table community_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references profiles (id) on delete set null,
  type text not null check (type in ('lost-found', 'carpool', 'secondhand', 'event')),
  title text not null,
  body text not null,
  settlement_id text not null references settlements (id),
  phone text not null,
  event_date timestamptz,
  created_at timestamptz not null default now()
);

create index community_posts_type_idx on community_posts (type);

-- ============================================================================
-- Per-user data (today's localStorage: likes, saved jobs, price alerts, loyalty,
-- orders/points, raffles) — all keyed by the signed-in user, anonymous or not.
-- ============================================================================

create table liked_businesses (
  user_id uuid not null references profiles (id) on delete cascade,
  business_id uuid not null references businesses (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, business_id)
);

create table saved_jobs (
  user_id uuid not null references profiles (id) on delete cascade,
  business_id uuid not null references businesses (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, business_id)
);

create table price_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  category_id text not null references categories (id),
  settlement_id text references settlements (id),
  max_price numeric,
  created_at timestamptz not null default now()
);

create table loyalty_stamps (
  user_id uuid not null references profiles (id) on delete cascade,
  business_id uuid not null references businesses (id) on delete cascade,
  stamps integer not null default 0,
  primary key (user_id, business_id)
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  business_id uuid references businesses (id) on delete set null,
  business_name text not null,
  summary text not null,
  points_earned integer not null default 0,
  created_at timestamptz not null default now()
);

create table raffle_entries (
  user_id uuid not null references profiles (id) on delete cascade,
  raffle_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, raffle_id)
);

create table user_points (
  user_id uuid primary key references profiles (id) on delete cascade,
  points integer not null default 0
);

-- Leads: a logged call/WhatsApp click. A row per click (not just a counter) so a
-- business owner's dashboard can eventually show "X פניות השבוע", source, etc.
create table leads (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses (id) on delete cascade,
  channel text not null check (channel in ('whatsapp', 'phone')),
  created_at timestamptz not null default now()
);

create index leads_business_idx on leads (business_id);

-- ============================================================================
-- Row Level Security
-- ============================================================================

alter table settlements enable row level security;
alter table categories enable row level security;
alter table profiles enable row level security;
alter table businesses enable row level security;
alter table menu_items enable row level security;
alter table service_items enable row level security;
alter table products enable row level security;
alter table reviews enable row level security;
alter table community_posts enable row level security;
alter table liked_businesses enable row level security;
alter table saved_jobs enable row level security;
alter table price_alerts enable row level security;
alter table loyalty_stamps enable row level security;
alter table orders enable row level security;
alter table raffle_entries enable row level security;
alter table user_points enable row level security;
alter table leads enable row level security;

-- Reference data: public read, no client writes (edit via the Supabase dashboard / service role)
create policy "settlements are publicly readable" on settlements for select using (true);
create policy "categories are publicly readable" on categories for select using (true);

-- Profiles: a user can read/update only their own profile
create policy "profiles are self-readable" on profiles for select using (auth.uid() = id);
create policy "profiles are self-updatable" on profiles for update using (auth.uid() = id);

-- Businesses: public read; only the signed-in owner may create/update/delete their own
create policy "businesses are publicly readable" on businesses for select using (true);
create policy "owners can insert their business" on businesses for insert with check (auth.uid() = owner_id);
create policy "owners can update their business" on businesses for update using (auth.uid() = owner_id);
create policy "owners can delete their business" on businesses for delete using (auth.uid() = owner_id);

-- Menu/service/product rows follow the parent business's ownership
create policy "menu items are publicly readable" on menu_items for select using (true);
create policy "owners manage their menu items" on menu_items for all
  using (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()))
  with check (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()));

create policy "service items are publicly readable" on service_items for select using (true);
create policy "owners manage their service items" on service_items for all
  using (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()))
  with check (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()));

create policy "products are publicly readable" on products for select using (true);
create policy "owners manage their products" on products for all
  using (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()))
  with check (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()));

-- Reviews: public read; a signed-in user may insert only their own (one per business, enforced above)
create policy "reviews are publicly readable" on reviews for select using (true);
create policy "users can insert their own review" on reviews for insert with check (auth.uid() = author_id);

-- Community posts: public read; a signed-in user may insert their own
create policy "community posts are publicly readable" on community_posts for select using (true);
create policy "users can insert their own community post" on community_posts for insert with check (auth.uid() = author_id);

-- Per-user tables: a user may only see/change their own rows
create policy "users manage their own likes" on liked_businesses for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users manage their own saved jobs" on saved_jobs for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users manage their own price alerts" on price_alerts for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users manage their own loyalty stamps" on loyalty_stamps for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users manage their own orders" on orders for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users manage their own raffle entries" on raffle_entries for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users manage their own points" on user_points for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Leads: anyone (including anonymous visitors) may log a click; only the business
-- owner may read the leads for their own business.
create policy "anyone can log a lead" on leads for insert with check (true);
create policy "owners can read their own leads" on leads for select
  using (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()));

-- ============================================================================
-- Reference data seed (settlements & categories only — demo businesses stay as
-- the app's local mock data for now, so production starts with zero fake listings)
-- ============================================================================

insert into settlements (id, name, region, lat, lng) values
  ('shilo', 'שילה', 'גוש שילה', 32.0558, 35.2886),
  ('eli', 'עלי', 'גוש שילה', 32.0683, 35.2908),
  ('maale-levona', 'מעלה לבונה', 'גוש שילה', 32.0419, 35.3144),
  ('shvut-rachel', 'שבות רחל', 'גוש שילה', 32.0650, 35.3010),
  ('alon-moreh', 'אלון מורה', 'גוש שילה', 32.2399, 35.3878),
  ('esh-kodesh', 'אש קודש', 'גוש שילה', 32.0608, 35.2975),
  ('adei-ad', 'עדי עד', 'גוש שילה', 32.0292, 35.3283),
  ('ofra', 'עופרה', 'מטה בנימין', 31.9586, 35.2719),
  ('beit-el', 'בית אל', 'מטה בנימין', 31.9398, 35.2168),
  ('psagot', 'פסגות', 'מטה בנימין', 31.9064, 35.2347),
  ('rimonim', 'רימונים', 'מטה בנימין', 31.9897, 35.3511),
  ('kochav-hashachar', 'כוכב השחר', 'מטה בנימין', 31.9928, 35.3817),
  ('maale-mikhmash', 'מעלה מכמש', 'מטה בנימין', 31.8716, 35.3222),
  ('talmon', 'טלמון', 'מטה בנימין', 31.9270, 35.1584),
  ('dolev', 'דולב', 'מטה בנימין', 31.9494, 35.1397),
  ('nachliel', 'נחליאל', 'מטה בנימין', 31.9509, 35.1719),
  ('halamish', 'נווה צוף (חלמיש)', 'מטה בנימין', 31.9697, 35.1397),
  ('kfar-adumim', 'כפר אדומים', 'מטה בנימין', 31.8114, 35.3822),
  ('anatot', 'ענתות', 'מטה בנימין', 31.8126, 35.2614),
  ('almon', 'אלמון', 'מטה בנימין', 31.8168, 35.2706),
  ('geva-binyamin', 'גבע בנימין (עדם)', 'מטה בנימין', 31.8360, 35.2560),
  ('kochav-yaakov', 'כוכב יעקב', 'מטה בנימין', 31.8763, 35.2552),
  ('nili', 'נילי', 'מטה בנימין', 31.9272, 35.0742),
  ('ateret', 'עתרת', 'מטה בנימין', 31.9663, 35.1844),
  ('amichai', 'עמיחי', 'מטה בנימין', 32.0586, 35.2314),
  ('migron', 'מגרון', 'מטה בנימין', 31.8818, 35.2662),
  ('givat-harel', 'גבעת הראל', 'מטה בנימין', 31.9373, 35.1699),
  ('givat-haroeh', 'גבעת הרואה', 'מטה בנימין', 31.9336, 35.1632),
  ('maale-shlomo', 'מעלה שלמה', 'מטה בנימין', 31.9276, 35.1489),
  ('haresha', 'חרשה', 'מטה בנימין', 31.9134, 35.1215),
  ('beit-horon', 'בית חורון', 'מטה בנימין', 31.8697, 35.1319);

insert into categories (id, name, icon, image, template, listing_kind) values
  ('food', 'מזון ומסעדות', '🍔', 'coral', 'food', null),
  ('bakery', 'מאפים וקונדיטוריות', '🥐', 'gold', 'food', null),
  ('beauty', 'יופי וטיפוח', '💇‍♀️', 'plum', 'service', null),
  ('health', 'בריאות ורפואה', '🩺', 'success', 'service', null),
  ('home-services', 'בעלי מלאכה ושירותי בית', '🛠️', 'coral', 'service', null),
  ('education', 'חינוך והעשרה', '📚', 'gold', 'service', null),
  ('kids', 'ילדים ומשפחה', '🧸', 'plum', 'service', null),
  ('fashion', 'אופנה ואקססוריז', '👗', 'coral', 'shop', null),
  ('home-goods', 'בית ועיצוב', '🛋️', 'gold', 'shop', null),
  ('gifts', 'מתנות ואירועים', '🎁', 'plum', 'shop', null),
  ('automotive', 'רכב ותחבורה', '🚗', 'success', 'service', null),
  ('sports', 'ספורט ופנאי', '⚽', 'coral', 'service', null),
  ('finance', 'פיננסים וביטוח', '💼', 'plum', 'service', null),
  ('religion', 'כשרות ודת', '🕯️', 'gold', 'service', null),
  ('jobs', 'דרושים', '💻', 'plum', 'listing', 'job'),
  ('rentals', 'השכרת דירות', '🏠', 'gold', 'listing', 'rent'),
  ('sales', 'מכירת דירות', '🏡', 'coral', 'listing', 'sale');
