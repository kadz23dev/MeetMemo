-- MeetMemo Supabase PostgreSQL + Realtime Schema
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard)

create extension if not exists pgcrypto;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text not null,
  date text not null,
  description text,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text,
  job_title text,
  email text,
  phone text,
  social_links jsonb not null default '[]'::jsonb,
  tags jsonb not null default '[]'::jsonb,
  photo_data_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.meetings (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.people(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  met_at text not null,
  notes text not null,
  tags jsonb not null default '[]'::jsonb,
  follow_up_action text,
  follow_up_date text,
  follow_up_status text not null default 'none',
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (open demo policy; scope to auth.uid() when adding user accounts)
alter table public.events enable row level security;
alter table public.people enable row level security;
alter table public.meetings enable row level security;

drop policy if exists "Public MVP access events" on public.events;
create policy "Public MVP access events" on public.events for all using (true) with check (true);

drop policy if exists "Public MVP access people" on public.people;
create policy "Public MVP access people" on public.people for all using (true) with check (true);

drop policy if exists "Public MVP access meetings" on public.meetings;
create policy "Public MVP access meetings" on public.meetings for all using (true) with check (true);

-- Enable Realtime broadcasts for live multi-tab / multi-device sync
alter publication supabase_realtime add table public.events;
alter publication supabase_realtime add table public.people;
alter publication supabase_realtime add table public.meetings;
