-- =============================================================
-- 0002 — Public stories, engagement (likes/views), scoring, top picks
-- Idempotent — safe to re-run.
-- =============================================================

-- ───────────────────────────────────────────────────────────────
-- 1. STORIES: visibility + engagement + scoring columns
-- ───────────────────────────────────────────────────────────────
alter table public.stories add column if not exists is_public        boolean not null default true;
alter table public.stories add column if not exists made_private_at   timestamptz;
alter table public.stories add column if not exists view_count        integer not null default 0;
alter table public.stories add column if not exists like_count        integer not null default 0;
alter table public.stories add column if not exists score             numeric;
alter table public.stories add column if not exists score_breakdown   jsonb;
alter table public.stories add column if not exists scored_at         timestamptz;

-- Public-by-default applies retroactively: backfill every existing story.
-- (Run once; the default handles new rows.)
update public.stories set is_public = true where is_public is distinct from true;

-- Index for the scoring sweep + public listings (only public, freshest first).
create index if not exists stories_public_idx
  on public.stories(is_public, created_at desc) where is_public = true;
-- Ranked reads for "best public stories".
create index if not exists stories_public_score_idx
  on public.stories(score desc nulls last) where is_public = true;

-- ───────────────────────────────────────────────────────────────
-- 2. STORY_LIKES (one row per user per story)
-- ───────────────────────────────────────────────────────────────
create table if not exists public.story_likes (
  id         uuid primary key default gen_random_uuid(),
  story_id   uuid not null references public.stories(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (story_id, user_id)
);
create index if not exists story_likes_story_idx on public.story_likes(story_id);
create index if not exists story_likes_user_idx  on public.story_likes(user_id);

-- Keep stories.like_count in sync with story_likes via triggers.
create or replace function public.bump_story_like_count()
returns trigger language plpgsql as $$
begin
  if (tg_op = 'INSERT') then
    update public.stories set like_count = like_count + 1 where id = new.story_id;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.stories set like_count = greatest(0, like_count - 1) where id = old.story_id;
    return old;
  end if;
  return null;
end $$;

drop trigger if exists trg_story_like_count_ins on public.story_likes;
create trigger trg_story_like_count_ins
  after insert on public.story_likes
  for each row execute function public.bump_story_like_count();

drop trigger if exists trg_story_like_count_del on public.story_likes;
create trigger trg_story_like_count_del
  after delete on public.story_likes
  for each row execute function public.bump_story_like_count();

-- ───────────────────────────────────────────────────────────────
-- 3. TOP_PICKS — denormalized weekly snapshot the public API reads
--    (single table, as requested). Rebuilt each run; rank 1..N.
-- ───────────────────────────────────────────────────────────────
create table if not exists public.top_picks (
  id               uuid primary key default gen_random_uuid(),
  -- nullable so the marketing page can be seeded with dummy entries that aren't
  -- backed by a real story; real rebuilds always set it.
  story_id         uuid references public.stories(id) on delete cascade,
  rank             integer not null,
  window_key       text not null default 'last_30d',
  score            numeric not null,
  score_breakdown  jsonb,
  -- denormalized display fields so the public API needs no joins
  title            text,
  excerpt          text,
  author_id        uuid,
  author_name      text,
  cover_b2_key     text,
  like_count       integer not null default 0,
  view_count       integer not null default 0,
  built_at         timestamptz not null default now(),
  unique (window_key, rank)
);
create index if not exists top_picks_window_rank_idx on public.top_picks(window_key, rank);

-- ───────────────────────────────────────────────────────────────
-- 4. View: per-user contribution score (drives Contribute / Leaderboard)
-- ───────────────────────────────────────────────────────────────
-- security_invoker = on → the view respects the underlying tables' RLS
-- instead of running as its owner (which would bypass RLS and expose every
-- user's rows via the public anon key). Backend uses the service role.
create or replace view public.contribution_scores
  with (security_invoker = on) as
  select
    p.id                                   as user_id,
    coalesce(p.display_name, p.email)      as display_name,
    count(s.id)                            as public_stories,
    coalesce(sum(s.like_count), 0)         as total_likes,
    coalesce(sum(s.view_count), 0)         as total_views,
    coalesce(round(sum(s.score)), 0)       as contribution_score
  from public.profiles p
  left join public.stories s
    on s.user_id = p.id and s.is_public = true
  group by p.id, display_name;

-- ───────────────────────────────────────────────────────────────
-- 5. RLS — enable on the new tables. The service-role key (backend)
--    bypasses RLS; enabling it with NO policies default-denies the
--    public anon key, which is shipped in the frontend bundle. All
--    reads/writes for these tables go through the backend API.
--    Mirrors the schema.sql convention (quips / stripe_events).
-- ───────────────────────────────────────────────────────────────
alter table public.story_likes enable row level security;
alter table public.top_picks   enable row level security;
