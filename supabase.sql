create table rr_leads(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 name text not null, phone text not null,
 source text not null default 'Missed call',
 status text not null default 'New' check (status in ('New','Contacted','Booked','Won','Lost')),
 follow_up date, booking timestamptz, value numeric not null default 0,
 created_at timestamptz not null default now());
create table rr_subscriptions(
 user_id uuid primary key references auth.users on delete cascade,
 subscription_id text not null, product_id text not null,
 status text not null, updated_at timestamptz not null);
alter table rr_leads enable row level security;
alter table rr_subscriptions enable row level security;
create policy read_sub on rr_subscriptions for select using (user_id = auth.uid());
create function rr_can_add() returns boolean language sql security definer set search_path = public as $$
 select exists(select 1 from rr_subscriptions where user_id=auth.uid() and status in ('active','trialing'))
 or (select count(*) from rr_leads where user_id=auth.uid()) < 10 $$;
create policy sel on rr_leads for select using (user_id=auth.uid());
create policy ins on rr_leads for insert with check (user_id=auth.uid() and rr_can_add());
create policy upd on rr_leads for update using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy del on rr_leads for delete using (user_id=auth.uid());
