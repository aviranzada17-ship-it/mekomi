-- מקומי — business offers, uploaded photos, view tracking, and "looking for an
-- apartment" requests.

alter table businesses
  add column offer_text text,
  add column offer_expires_at timestamptz,
  add column photo_urls jsonb not null default '[]';

-- View tracking: a visitor (including anonymous) may bump a business's view
-- count by exactly 1. Defined as security definer since the general
-- owner-only update policy must not let a random visitor set arbitrary
-- values on someone else's business.
create function public.increment_business_view(target_id text)
returns void as $$
begin
  update businesses set view_count = view_count + 1 where id = target_id;
end;
$$ language plpgsql security definer set search_path = public;

grant execute on function public.increment_business_view(text) to anon, authenticated;

-- Property requests: a resident looking for an apartment leaves their
-- criteria once, then checks their account for listings that match.
create table property_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  kind text not null check (kind in ('rent', 'sale')),
  settlement_id text references settlements (id),
  min_rooms integer,
  max_price numeric,
  note text not null default '',
  created_at timestamptz not null default now()
);

alter table property_requests enable row level security;

create policy "users manage their own property requests" on property_requests for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Storage: business/listing photo uploads (cover photos, apartment photos)
insert into storage.buckets (id, name, public)
  values ('business-photos', 'business-photos', true)
  on conflict (id) do nothing;

create policy "business photos are publicly readable" on storage.objects for select
  using (bucket_id = 'business-photos');

create policy "authenticated users can upload business photos" on storage.objects for insert
  with check (bucket_id = 'business-photos' and auth.role() = 'authenticated');

create policy "authenticated users can update their own business photos" on storage.objects for update
  using (bucket_id = 'business-photos' and owner = auth.uid());

create policy "authenticated users can delete their own business photos" on storage.objects for delete
  using (bucket_id = 'business-photos' and owner = auth.uid());
