-- Image favorites: add saved flag to plaidmaggen_images so images can be
-- marked as favorites and surfaced in the My Favorites tab.
-- Run this in the Supabase SQL editor (safe to re-run).

alter table public.plaidmaggen_images
  add column if not exists saved boolean not null default false,
  add column if not exists saved_at timestamptz;

create index if not exists plaidmaggen_saved_idx
  on public.plaidmaggen_images(user_id, saved_at desc)
  where saved = true;
