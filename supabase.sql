-- Run in the Supabase SQL Editor (one time).
-- Public visitors can read APPROVED gifts only. Anyone can submit a gift;
-- submissions are pending by default. Review/approve in Table Editor.
-- Do not use a service_role key in the public website.

create extension if not exists pgcrypto;

create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('thanks','idea','wish')),
  color text not null check (color in ('turquoise','ocean','mint','blue','coral','sand','silver','violet')),
  sender text not null default '' check (char_length(sender) <= 40),
  message text not null check (char_length(message) between 4 and 280),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create index if not exists gifts_public_order_idx
  on public.gifts (status, created_at);

alter table public.gifts enable row level security;

-- Explicit read rights are restricted to approved rows by row-level security.
grant select, insert on table public.gifts to anon;

create policy "Public read approved gifts"
  on public.gifts for select to anon
  using (status = 'approved');

create policy "Public submit pending gifts"
  on public.gifts for insert to anon
  with check (status = 'pending');

-- To approve a submission: Table Editor -> gifts -> change status to approved.
-- Optional instant publishing (without moderation):
-- 1) Change moderation to false in config.js.
-- 2) Run the following 4 lines, removing the comment markers:
-- drop policy if exists "Public submit pending gifts" on public.gifts;
-- create policy "Public submit approved gifts" on public.gifts
--   for insert to anon with check (status = 'approved');
-- NOTE: instant publishing allows unreviewed public posts and may invite spam.
