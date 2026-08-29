-- =============================================================
-- 0006 — Unique view tracking (dedupe reloads / repeat viewers)
-- A view is counted at most once per (story, viewer) within a time window.
-- viewer_key = logged-in user id, else a hash of IP + user-agent.
-- Idempotent.
-- =============================================================

create table if not exists public.story_views (
  id         uuid primary key default gen_random_uuid(),
  story_id   uuid not null references public.stories(id) on delete cascade,
  viewer_key text not null,
  created_at timestamptz not null default now()
);
create index if not exists story_views_lookup_idx
  on public.story_views(story_id, viewer_key, created_at desc);

-- RLS — service-role (backend) bypasses; no policies → public anon key
-- is default-denied. View tracking is written only by the backend.
alter table public.story_views enable row level security;
