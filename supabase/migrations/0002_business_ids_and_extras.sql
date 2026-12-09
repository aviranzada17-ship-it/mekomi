-- Fixes businesses.id to be a client-supplied slug (text) instead of a server uuid,
-- to match the app's existing "/business/:slug" routing and newBusinessId() generator.
-- Safe to run as a destructive rebuild: zero real business rows exist yet (pre-launch).
-- Also adds raffles, business_stories, and the aggregate-count triggers (rating,
-- review_count, lead_count, like_count) so those stay server-computed and race-free.

drop table if exists raffle_entries cascade;
drop table if exists leads cascade;
drop table if exists reviews cascade;
drop table if exists products cascade;
drop table if exists service_items cascade;
drop table if exists menu_items cascade;
drop table if exists orders cascade;
drop table if exists loyalty_stamps cascade;
drop table if exists saved_jobs cascade;
drop table if exists liked_businesses cascade;
drop table if exists businesses cascade;

create table businesses (
  id text primary key,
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

create table menu_items (
  id uuid primary key default gen_random_uuid(),
  business_id text not null references businesses (id) on delete cascade,
  name text not null,
  description text,
  price numeric not null,
  category text not null,
  image text,
  sort_order integer not null default 0
);

create table service_items (
  id uuid primary key default gen_random_uuid(),
  business_id text not null references businesses (id) on delete cascade,
  name text not null,
  duration_minutes integer not null,
  price numeric not null,
  sort_order integer not null default 0
);

create table products (
  id uuid primary key default gen_random_uuid(),
  business_id text not null references businesses (id) on delete cascade,
  name text not null,
  price numeric not null,
  image text,
  in_stock boolean not null default true,
  sort_order integer not null default 0
);

create index menu_items_business_idx on menu_items (business_id);
create index service_items_business_idx on service_items (business_id);
create index products_business_idx on products (business_id);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  business_id text not null references businesses (id) on delete cascade,
  author_id uuid not null references profiles (id) on delete cascade,
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  text text not null default '',
  created_at timestamptz not null default now(),
  unique (business_id, author_id)
);

create index reviews_business_idx on reviews (business_id);

create table leads (
  id uuid primary key default gen_random_uuid(),
  business_id text not null references businesses (id) on delete cascade,
  channel text not null check (channel in ('whatsapp', 'phone')),
  created_at timestamptz not null default now()
);

create index leads_business_idx on leads (business_id);

create table liked_businesses (
  user_id uuid not null references profiles (id) on delete cascade,
  business_id text not null references businesses (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, business_id)
);

create table saved_jobs (
  user_id uuid not null references profiles (id) on delete cascade,
  business_id text not null references businesses (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, business_id)
);

create table loyalty_stamps (
  user_id uuid not null references profiles (id) on delete cascade,
  business_id text not null references businesses (id) on delete cascade,
  stamps integer not null default 0,
  primary key (user_id, business_id)
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  business_id text references businesses (id) on delete set null,
  business_name text not null,
  summary text not null,
  points_earned integer not null default 0,
  created_at timestamptz not null default now()
);

-- Sponsored raffles (replaces the old static seed list) and business "stories".
create table raffles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  prize text not null,
  sponsor_name text not null,
  sponsor_business_id text references businesses (id) on delete set null,
  min_points integer not null default 0,
  deadline timestamptz not null,
  emoji text not null default '🎁',
  created_at timestamptz not null default now()
);

create table business_stories (
  id uuid primary key default gen_random_uuid(),
  business_id text not null references businesses (id) on delete cascade,
  emoji text not null,
  text text not null,
  created_at timestamptz not null default now()
);

create table raffle_entries (
  user_id uuid not null references profiles (id) on delete cascade,
  raffle_id uuid not null references raffles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, raffle_id)
);

-- ============================================================================
-- Aggregate triggers — keep rating / review_count / lead_count / like_count
-- server-computed so concurrent users can never race each other into a wrong count.
-- ============================================================================

create function public.recalc_business_rating()
returns trigger as $$
declare
  bid text := coalesce(new.business_id, old.business_id);
begin
  update businesses
  set rating = coalesce((select round(avg(rating)::numeric, 1) from reviews where business_id = bid), 0),
      review_count = (select count(*) from reviews where business_id = bid)
  where id = bid;
  return coalesce(new, old);
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_review_change
  after insert or update or delete on reviews
  for each row execute procedure public.recalc_business_rating();

create function public.increment_lead_count()
returns trigger as $$
begin
  update businesses set lead_count = lead_count + 1 where id = new.business_id;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_lead_insert
  after insert on leads
  for each row execute procedure public.increment_lead_count();

create function public.adjust_like_count()
returns trigger as $$
begin
  if (tg_op = 'INSERT') then
    update businesses set like_count = like_count + 1 where id = new.business_id;
    return new;
  else
    update businesses set like_count = greatest(0, like_count - 1) where id = old.business_id;
    return old;
  end if;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_like_change
  after insert or delete on liked_businesses
  for each row execute procedure public.adjust_like_count();

-- ============================================================================
-- Row Level Security for every (re)created table
-- ============================================================================

alter table businesses enable row level security;
alter table menu_items enable row level security;
alter table service_items enable row level security;
alter table products enable row level security;
alter table reviews enable row level security;
alter table leads enable row level security;
alter table liked_businesses enable row level security;
alter table saved_jobs enable row level security;
alter table loyalty_stamps enable row level security;
alter table orders enable row level security;
alter table raffles enable row level security;
alter table business_stories enable row level security;
alter table raffle_entries enable row level security;

create policy "businesses are publicly readable" on businesses for select using (true);
create policy "owners can insert their business" on businesses for insert with check (auth.uid() = owner_id);
create policy "owners can update their business" on businesses for update using (auth.uid() = owner_id);
create policy "owners can delete their business" on businesses for delete using (auth.uid() = owner_id);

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

create policy "reviews are publicly readable" on reviews for select using (true);
create policy "users can insert their own review" on reviews for insert with check (auth.uid() = author_id);

create policy "anyone can log a lead" on leads for insert with check (true);
create policy "owners can read their own leads" on leads for select
  using (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()));

create policy "likes are publicly readable" on liked_businesses for select using (true);
create policy "users manage their own likes" on liked_businesses for insert with check (auth.uid() = user_id);
create policy "users can remove their own likes" on liked_businesses for delete using (auth.uid() = user_id);

create policy "users manage their own saved jobs" on saved_jobs for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users manage their own loyalty stamps" on loyalty_stamps for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users manage their own orders" on orders for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "raffles are publicly readable" on raffles for select using (true);
create policy "business owners can sponsor a raffle" on raffles for insert with check (
  sponsor_business_id is null
  or exists (select 1 from businesses b where b.id = sponsor_business_id and b.owner_id = auth.uid())
);

create policy "stories are publicly readable" on business_stories for select using (true);
create policy "owners manage their business stories" on business_stories for all
  using (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()))
  with check (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()));

create policy "users manage their own raffle entries" on raffle_entries for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
