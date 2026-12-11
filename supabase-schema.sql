-- ============================================================================
-- DermaDentix Clinic — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Paste and run this entire script in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. Appointments Table
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_name text not null,
  patient_phone text not null,
  department text not null,
  consult_mode text not null default 'In-Clinic Visit',
  preferred_date date,
  time_slot text,
  concern text,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- Protect patient phone numbers & personal details with RLS
alter table public.appointments enable row level security;

-- Allow website visitors (anon) to submit new appointment requests
drop policy if exists "Allow public appointment submissions" on public.appointments;
create policy "Allow public appointment submissions"
  on public.appointments
  for insert
  to anon, authenticated
  with check (
    char_length(trim(patient_name)) > 0
    and char_length(trim(patient_phone)) >= 6
  );

-- Note: No public SELECT/UPDATE/DELETE policy on appointments.
-- Only clinic staff logged into the Supabase Dashboard (or authenticated admins) can view appointments.


-- 2. Customer Reviews Table
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  reviewer_name text not null,
  treatment text not null default 'Patient Review',
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null,
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

-- Allow anyone visiting the website to read approved customer reviews
drop policy if exists "Allow public read of approved reviews" on public.reviews;
create policy "Allow public read of approved reviews"
  on public.reviews
  for select
  to anon, authenticated
  using (is_approved = true);

-- Allow visitors to submit new customer reviews (ratings 1-5)
drop policy if exists "Allow public review submissions" on public.reviews;
create policy "Allow public review submissions"
  on public.reviews
  for insert
  to anon, authenticated
  with check (
    char_length(trim(reviewer_name)) > 0
    and char_length(trim(comment)) > 0
    and rating >= 1
    and rating <= 5
    and is_approved = true
  );
