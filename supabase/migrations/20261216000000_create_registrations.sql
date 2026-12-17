-- Registrations for the 5C Hackathon signup form.
-- Applied manually via Supabase SQL Editor on 2026-12-16.

create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) <= 100),
  email text not null check (char_length(email) <= 254),
  school text not null check (char_length(school) <= 120),
  role text not null check (role in ('Undergrad','Grad','Other')),
  team_status text not null check (team_status in ('Solo','Have a team','Looking for teammates')),
  tshirt_size text check (tshirt_size in ('XS','S','M','L','XL','XXL','Prefer not to say')),
  dietary_needs text check (char_length(dietary_needs) <= 200),
  why_joining text check (char_length(why_joining) <= 1000),
  confirmation_sent_at timestamptz
);

-- One signup per email, case-insensitive. Also makes concurrent duplicate
-- inserts safe: the database rejects the second one atomically.
create unique index registrations_email_unique on public.registrations (lower(email));

-- No public access. Only the server's secret (service_role) key reads/writes.
alter table public.registrations enable row level security;
grant select, insert, update, delete on public.registrations to service_role;
