-- Owner-chosen look of the business page: theme, headline, highlights, links.
alter table businesses add column if not exists page_style jsonb not null default '{}'::jsonb;

-- One row per visitor per day, so owners can see people and not only views.
-- No select policy: owners read totals through business_visit_stats only.
create table if not exists business_visits (
  business_id text not null references businesses(id) on delete cascade,
  visitor_id uuid not null,
  day date not null default (now() at time zone 'Asia/Jerusalem')::date,
  views integer not null default 1,
  primary key (business_id, visitor_id, day)
);
alter table business_visits enable row level security;

create or replace function increment_business_view(target_id text)
returns void language plpgsql security definer set search_path = public as $$
begin
  update businesses set view_count = view_count + 1 where id = target_id;
  if found and auth.uid() is not null then
    insert into business_visits (business_id, visitor_id) values (target_id, auth.uid())
    on conflict (business_id, visitor_id, day) do update set views = business_visits.views + 1;
  end if;
end;
$$;

create or replace function business_visit_stats(target_id text)
returns json language sql stable security definer set search_path = public as $$
  select case when exists (select 1 from businesses where id = target_id and owner_id = auth.uid()) then
    json_build_object(
      'visitors', (select count(distinct visitor_id) from business_visits where business_id = target_id),
      'days', (
        select coalesce(json_agg(d order by d.day), '[]'::json) from (
          select day, count(*) as visitors, sum(views) as views
          from business_visits
          where business_id = target_id and day > (now() at time zone 'Asia/Jerusalem')::date - 14
          group by day
        ) d
      )
    )
  end;
$$;
revoke execute on function business_visit_stats(text) from public, anon;
grant execute on function business_visit_stats(text) to authenticated;

-- Evidence of who approved which version of the terms, and when. Kept after a
-- business is deleted (no foreign key); rows can't be changed or removed.
create table if not exists terms_acceptances (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  business_id text not null,
  business_name text not null,
  signer_name text not null check (length(trim(signer_name)) >= 2),
  terms_version text not null,
  accepted_at timestamptz not null default now(),
  ip text,
  user_agent text
);
create index if not exists terms_acceptances_business_idx on terms_acceptances (business_id);
alter table terms_acceptances enable row level security;
create policy "users record their own acceptance" on terms_acceptances for insert with check (auth.uid() = user_id);
create policy "users read their own acceptances" on terms_acceptances for select using (auth.uid() = user_id);

-- The server, not the browser, decides who, when and from where.
create or replace function stamp_terms_acceptance()
returns trigger language plpgsql set search_path = public as $$
declare
  headers json := nullif(current_setting('request.headers', true), '')::json;
begin
  new.user_id := auth.uid();
  new.accepted_at := now();
  new.ip := split_part(coalesce(headers ->> 'x-forwarded-for', ''), ',', 1);
  new.user_agent := left(headers ->> 'user-agent', 300);
  return new;
end;
$$;
create trigger on_terms_acceptance before insert on terms_acceptances
  for each row execute function stamp_terms_acceptance();
