-- =============================================================================
-- BHARAT MOTORS — SUPABASE POSTGRES SCHEMA, RLS POLICIES & STORAGE SETUP
-- Run this script in your Supabase SQL Editor.
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. ADMIN USERS ALLOWLIST (Maps Supabase Auth users to admin access)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create policy "Admins can view own admin record"
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Helper function used in RLS policies
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

-- 2. VEHICLES TABLE
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  model text not null,
  variant text not null default '',
  manufacturing_year integer not null check (manufacturing_year >= 1990 and manufacturing_year <= 2030),
  registration_year integer not null check (registration_year >= 1990 and registration_year <= 2030),
  price numeric(14, 2) not null check (price >= 0), -- Stored in full INR (e.g. 45500000 for 4.55 Cr)
  kilometres_driven integer not null default 0 check (kilometres_driven >= 0),
  fuel_type text not null default 'Petrol',
  transmission text not null default 'Automatic',
  body_type text not null default 'SUV',
  ownership text not null default '1st Owner',
  colour text not null default '',
  registration_city text not null default '',
  description text not null default '',
  status text not null default 'Available' check (status in ('Available', 'Sold', 'Reserved', 'Demo Miles')),
  is_featured boolean not null default false,
  images text[] not null default '{}',
  primary_image text not null default '',
  -- Optional extended technical metadata
  engine text default '',
  horsepower integer default 0,
  torque_nm integer default 0,
  zero_to_hundred_sec numeric(4, 2) default 0,
  chassis_tag text default '',
  service_history text default 'Verified Authorized Service Record',
  insurance_valid_till text default 'Comprehensive Active',
  warranty text default 'Bharat Motors Certified Coverage',
  highlights text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_vehicles_updated_at on public.vehicles;
create trigger trg_vehicles_updated_at
  before update on public.vehicles
  for each row execute function public.set_updated_at();

alter table public.vehicles enable row level security;

-- Public visitors can read vehicles
create policy "Public can read vehicles"
  on public.vehicles
  for select
  to anon, authenticated
  using (true);

-- Only authenticated admins can insert/update/delete vehicles
create policy "Admins can insert vehicles"
  on public.vehicles
  for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update vehicles"
  on public.vehicles
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete vehicles"
  on public.vehicles
  for delete
  to authenticated
  using (public.is_admin());

-- 3. CUSTOMER ENQUIRIES TABLE
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  email text default '',
  interested_vehicle_id uuid references public.vehicles (id) on delete set null,
  interested_vehicle_name text not null default 'General Enquiry',
  enquiry_type text not null default 'viewing' check (enquiry_type in ('viewing', 'valuation', 'reserve', 'video', 'general')),
  message text not null default '',
  status text not null default 'New' check (status in ('New', 'Contacted', 'Scheduled', 'Closed')),
  created_at timestamptz not null default now()
);

alter table public.enquiries enable row level security;

-- Public visitors can submit enquiries
create policy "Public can submit enquiries"
  on public.enquiries
  for insert
  to anon, authenticated
  with check (true);

-- Only authenticated admins can view or update enquiry status
create policy "Admins can read enquiries"
  on public.enquiries
  for select
  to authenticated
  using (public.is_admin());

create policy "Admins can update enquiries"
  on public.enquiries
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete enquiries"
  on public.enquiries
  for delete
  to authenticated
  using (public.is_admin());

-- 4. SUPABASE STORAGE BUCKET FOR VEHICLE IMAGES
insert into storage.buckets (id, name, public)
values ('vehicle-images', 'vehicle-images', true)
on conflict (id) do nothing;

create policy "Public can view vehicle images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'vehicle-images');

create policy "Admins can upload vehicle images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'vehicle-images' and public.is_admin());

create policy "Admins can update vehicle images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'vehicle-images' and public.is_admin());

create policy "Admins can delete vehicle images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'vehicle-images' and public.is_admin());

-- =============================================================================
-- AFTER CREATING AN ADMIN USER IN SUPABASE AUTHENTICATION:
-- Run the statement below replacing with your admin auth user's UUID and email:
--
-- insert into public.admin_users (user_id, email)
-- values ('YOUR-AUTH-USER-UUID', 'admin@bharatmotors.in');
-- =============================================================================
