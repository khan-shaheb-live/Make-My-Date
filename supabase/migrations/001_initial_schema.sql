-- Make My Date — Initial Database Schema, RLS Policies & Storage Buckets
-- Run this in Supabase SQL Editor or via Supabase CLI migrations.

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Trigger to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. EXPERIENCES TABLE
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  owner_name text not null,
  partner_name text not null,
  introduction text,
  gallery_theme text not null default 'romantic-rose'
    check (gallery_theme in ('romantic-rose', 'modern-minimal', 'dreamy-lavender', 'luxury-royal')),
  photo_limit integer not null default 5
    check (photo_limit in (5, 10, 15, 20, 25)),
  proposal_heading text not null default 'Every moment with you is my favorite memory.',
  proposal_message text not null default 'From our very first laugh to every quiet evening together, you have turned my ordinary days into a timeless exhibition of love.',
  proposal_question text not null default 'Will you be mine forever?',
  final_message text not null default 'I cannot wait to create a lifetime of new memories with you.',
  background_type text not null default 'romantic-gradient'
    check (background_type in ('romantic-gradient', 'rose-theme', 'starry-night', 'dreamy-pastel', 'luxury-dark', 'custom-image', 'custom-video')),
  background_value text,
  animation_style text not null default 'floating-hearts'
    check (animation_style in ('fade-in', 'floating-hearts', 'cinematic-reveal', 'romantic-zoom', 'sparkle-reveal')),
  slug text not null unique,
  status text not null default 'draft'
    check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create index if not exists idx_experiences_user_id on public.experiences (user_id);
create index if not exists idx_experiences_slug on public.experiences (slug);
create index if not exists idx_experiences_status on public.experiences (status);

alter table public.experiences enable row level security;

create policy "Owners can view own experiences"
  on public.experiences for select
  using (auth.uid() = user_id);

create policy "Public can view published experiences"
  on public.experiences for select
  using (status = 'published');

create policy "Owners can insert own experiences"
  on public.experiences for insert
  with check (auth.uid() = user_id);

create policy "Owners can update own experiences"
  on public.experiences for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Owners can delete own experiences"
  on public.experiences for delete
  using (auth.uid() = user_id);

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_experiences_updated_at on public.experiences;
create trigger set_experiences_updated_at
  before update on public.experiences
  for each row execute procedure public.set_updated_at();

-- 3. EXPERIENCE PHOTOS TABLE
create table if not exists public.experience_photos (
  id uuid primary key default gen_random_uuid(),
  experience_id uuid not null references public.experiences (id) on delete cascade,
  image_url text not null,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_experience_photos_exp_order
  on public.experience_photos (experience_id, display_order);

alter table public.experience_photos enable row level security;

create policy "Owners can view own experience photos"
  on public.experience_photos for select
  using (
    exists (
      select 1 from public.experiences e
      where e.id = experience_id and e.user_id = auth.uid()
    )
  );

create policy "Public can view published experience photos"
  on public.experience_photos for select
  using (
    exists (
      select 1 from public.experiences e
      where e.id = experience_id and e.status = 'published'
    )
  );

create policy "Owners can insert own experience photos"
  on public.experience_photos for insert
  with check (
    exists (
      select 1 from public.experiences e
      where e.id = experience_id and e.user_id = auth.uid()
    )
  );

create policy "Owners can update own experience photos"
  on public.experience_photos for update
  using (
    exists (
      select 1 from public.experiences e
      where e.id = experience_id and e.user_id = auth.uid()
    )
  );

create policy "Owners can delete own experience photos"
  on public.experience_photos for delete
  using (
    exists (
      select 1 from public.experiences e
      where e.id = experience_id and e.user_id = auth.uid()
    )
  );

-- 4. STORAGE BUCKETS & POLICIES
insert into storage.buckets (id, name, public)
values
  ('experience-photos', 'experience-photos', true),
  ('proposal-backgrounds', 'proposal-backgrounds', true)
on conflict (id) do nothing;

-- Public read access for published gallery assets
create policy "Public read experience-photos"
  on storage.objects for select
  using (bucket_id = 'experience-photos');

create policy "Authenticated users upload own experience-photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'experience-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Authenticated users update own experience-photos"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'experience-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Authenticated users delete own experience-photos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'experience-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Public read proposal-backgrounds"
  on storage.objects for select
  using (bucket_id = 'proposal-backgrounds');

create policy "Authenticated users upload own proposal-backgrounds"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'proposal-backgrounds'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Authenticated users update own proposal-backgrounds"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'proposal-backgrounds'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Authenticated users delete own proposal-backgrounds"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'proposal-backgrounds'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 5. SUPABASE ROLE GRANTS (RLS still enforces row-level access)
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
grant all on all routines in schema public to anon, authenticated, service_role;
