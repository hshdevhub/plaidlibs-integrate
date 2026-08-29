-- =============================================================
-- 0005 — Public images (for the marketing "Top-Rated Images Gallery")
-- Mirrors the stories visibility/engagement columns. Idempotent.
-- =============================================================

alter table public.plaidmaggen_images add column if not exists is_public      boolean not null default true;
alter table public.plaidmaggen_images add column if not exists made_private_at timestamptz;
alter table public.plaidmaggen_images add column if not exists view_count     integer not null default 0;
alter table public.plaidmaggen_images add column if not exists like_count     integer not null default 0;
alter table public.plaidmaggen_images add column if not exists score          numeric;

-- Public-by-default, retroactively.
update public.plaidmaggen_images set is_public = true where is_public is distinct from true;

create index if not exists plaidmaggen_public_idx
  on public.plaidmaggen_images(is_public, score desc nulls last, created_at desc) where is_public = true;
