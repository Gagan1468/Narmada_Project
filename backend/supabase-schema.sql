-- NarmadaWatch Supabase PostgreSQL Schema
-- Run this in your Supabase Dashboard -> SQL Editor

create extension if not exists "pgcrypto";

-- 1. Users / Citizen & Municipal Profiles
create table if not exists public.narmada_users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text not null,
  role text not null default 'citizen' check (role in ('citizen', 'authority')),
  ward text default 'Jabalpur',
  created_at timestamptz not null default now()
);

-- 2. Citizen Pollution Reports
create table if not exists public.pollution_reports (
  id text primary key,
  title text not null,
  category text not null,
  ghat_id text not null,
  ghat_name text not null,
  lat double precision not null,
  lng double precision not null,
  description text default '',
  reporter_name text not null,
  reporter_email text,
  severity text not null default 'High' check (severity in ('High', 'Medium', 'Low')),
  status text not null default 'Reported' check (status in ('Reported', 'Verified', 'Action Assigned', 'Resolved')),
  upvotes integer not null default 1,
  image_data_url text,
  mem0_synced boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Satellite Auto-Scan Findings
create table if not exists public.satellite_scans (
  id uuid primary key default gen_random_uuid(),
  zone_name text not null,
  lat double precision not null,
  lng double precision not null,
  anomaly_type text not null,
  confidence integer not null,
  turbidity_index double precision not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (open read/write for hackathon demo; tighten with auth.uid() for prod)
alter table public.narmada_users enable row level security;
alter table public.pollution_reports enable row level security;
alter table public.satellite_scans enable row level security;

create policy "Allow public read narmada_users" on public.narmada_users for select using (true);
create policy "Allow public insert narmada_users" on public.narmada_users for insert with check (true);

create policy "Allow public read pollution_reports" on public.pollution_reports for select using (true);
create policy "Allow public insert pollution_reports" on public.pollution_reports for insert with check (true);
create policy "Allow public update pollution_reports" on public.pollution_reports for update using (true);

create policy "Allow public read satellite_scans" on public.satellite_scans for select using (true);
create policy "Allow public insert satellite_scans" on public.satellite_scans for insert with check (true);
