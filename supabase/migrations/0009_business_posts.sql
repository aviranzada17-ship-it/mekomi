create table business_posts (
  id uuid primary key default gen_random_uuid(),
  business_id text not null references businesses(id) on delete cascade,
  text text not null,
  image_url text,
  created_at timestamptz not null default now()
);

create index business_posts_business_id_idx on business_posts(business_id);

alter table business_posts enable row level security;

create policy "business posts are publicly readable" on business_posts for select using (true);
create policy "owners manage their business posts" on business_posts for all
  using (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()))
  with check (exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()));
