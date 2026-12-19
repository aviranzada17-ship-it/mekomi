-- Server-only key/value store (VAPID keys, future secrets). RLS is enabled with
-- no policies at all, so only the service role (used by edge functions) can read
-- or write it - anon/authenticated clients get nothing.
create table app_secrets (
  key text primary key,
  value text not null
);
alter table app_secrets enable row level security;

create table push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  settlement_id text,
  created_at timestamptz not null default now()
);
create index push_subscriptions_user_id_idx on push_subscriptions(user_id);
create index push_subscriptions_settlement_id_idx on push_subscriptions(settlement_id);

alter table push_subscriptions enable row level security;
create policy "users manage their own push subscriptions" on push_subscriptions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
