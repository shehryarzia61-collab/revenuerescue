create table rr_business(user_id uuid primary key default auth.uid() references auth.users on delete cascade,
 widget_id uuid not null unique default gen_random_uuid(), name text not null, phone text,
 timezone text not null default 'America/New_York', knowledge text, twilio_number text unique);
alter table rr_leads add column call_sid text unique;
alter table rr_leads alter column follow_up set default current_date + 1;
create table rr_messages(id bigint generated always as identity primary key,
 user_id uuid not null references auth.users on delete cascade,
 lead_id uuid not null references rr_leads on delete cascade,
 role text not null, body text not null, created_at timestamptz default now());
create table rr_orders(id text primary key, user_id uuid references auth.users on delete set null,
 status text, total int, refunded int, currency text, created_at timestamptz);
alter table rr_business enable row level security;
alter table rr_messages enable row level security;
alter table rr_orders enable row level security;
create policy own on rr_business for all using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy own on rr_messages for select using (user_id=auth.uid());
create policy own on rr_orders for select using (user_id=auth.uid());
