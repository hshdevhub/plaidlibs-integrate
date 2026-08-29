-- =============================================================
-- RUN_THIS_IN_SUPABASE.sql  — paste ALL into Supabase SQL editor.
-- Schema (stories+images+views) + seed (15 picks). Idempotent.
-- =============================================================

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

-- =============================================================
-- RLS — enable on the new tables so the public anon key (shipped in the
-- frontend bundle) is default-denied. The service-role key used by the
-- backend bypasses RLS, so this changes nothing for the app — it only
-- closes the auto-exposed PostgREST surface. No policies = service-role
-- only, mirroring the schema.sql convention (quips / stripe_events).
-- =============================================================
alter table public.story_likes enable row level security;
alter table public.top_picks   enable row level security;
alter table public.story_views enable row level security;

-- =============================================================
-- 0004 — Seed top_picks: dummy entries + your CURRENT public stories,
-- ranked together by a SQL heuristic (no OpenAI needed to see data).
-- Safe to re-run. Run AFTER 0002.
-- =============================================================

delete from public.top_picks where window_key = 'last_30d';

with real_stories as (
  select
    s.id                                                   as story_id,
    s.title,
    left(regexp_replace(coalesce(s.smoothed_text, s.assembled_html), '<[^>]+>', ' ', 'g'), 220) as excerpt,
    s.user_id                                              as author_id,
    coalesce(p.display_name, split_part(p.email, '@', 1)) as author_name,
    coalesce(s.like_count, 0)                              as like_count,
    coalesce(s.view_count, 0)                              as view_count,
    round(
      least(1, coalesce(s.word_count, 0) / 400.0) * 50               -- length (0–50)
      + least(20, (coalesce(s.like_count,0) * 3 + coalesce(s.view_count,0)))  -- engagement (0–20)
      + greatest(0, 10 - extract(epoch from (now() - s.created_at)) / 86400.0 / 3) -- freshness (0–10)
    , 2)                                                   as score
  from public.stories s
  join public.profiles p on p.id = s.user_id
  where s.is_public = true
),
dummy(title, excerpt, author_name, like_count, view_count, score) as (
  values
    ('The Last Lighthouse Keeper', 'When the fog swallowed the coast, only one flickering lamp remembered the way home — and it had started speaking back.', 'Evelyn Hart', 412, 9120, 92.0),
    ('Breakfast at the End of Time', 'A short-order cook flips pancakes for the four horsemen, who tip terribly and complain about the syrup.', 'Daniel Cruz', 388, 8730, 90.5),
    ('My Roommate Is a Wizard (Allegedly)', 'He swears the floating dishes are a science project. The cat has filed a formal complaint.', 'Priya Anand', 351, 7640, 88.0),
    ('The Polite Apocalypse', 'The robots took over, then immediately apologized and offered everyone a warm beverage.', 'Marcus Webb', 333, 7010, 86.5),
    ('Grandma''s Haunted Casserole', 'Three generations, one recipe, and a ghost who insists you forgot the paprika.', 'Lena Fischer', 298, 6420, 84.0),
    ('How to Train Your Tax Auditor', 'A heartwarming tale of friendship, receipts, and one very suspicious yacht.', 'Theo Nakamura', 271, 5980, 82.0),
    ('The Museum of Forgotten Mondays', 'Every Monday you''ve ever lost is displayed here, behind glass, judging you.', 'Sofia Romano', 244, 5310, 80.0),
    ('Pirates, But for Library Books', 'They plunder the overdue, fear no fine, and answer only to the Dewey Decimal Code.', 'Omar Haddad', 219, 4870, 78.0),
    ('The Sock Drawer Multiverse', 'Every missing sock crossed over to a parallel world. They have a senate now.', 'Nadia Khoury', 201, 4410, 76.0),
    ('A Very Corporate Dragon', 'He hoards quarterly reports, breathes synergy, and his weakness is a strongly worded email.', 'Felix Brandt', 188, 4020, 74.0),
    ('Grandpa Fights a Goose (Again)', 'It is Tuesday, which means the eternal rivalry resumes at the duck pond by 9am sharp.', 'Imani Clarke', 174, 3680, 72.0),
    ('The Town That Runs on Gossip', 'Streetlights flicker brighter the juicier the rumor. The mayor is, unfortunately, boring.', 'Hugo Larsson', 161, 3310, 70.0),
    ('Wizards Local 412', 'A unionized coven negotiates dental, hazard pay for dragons, and one (1) sick broom day.', 'Carmen Diaz', 149, 2980, 68.0),
    ('My Plant Is Plotting Something', 'It only grows toward the door. It has been "watering itself." I am not safe.', 'Theo Park', 132, 2610, 66.0),
    ('The Quietest Heist in History', 'They stole the entire library''s silence. Now everything is unbearably loud, including thoughts.', 'Aisha Bello', 118, 2240, 64.0)
),
combined as (
  select story_id, title, excerpt, author_id, author_name, like_count, view_count, score from real_stories
  union all
  select null::uuid, title, excerpt, null::uuid, author_name, like_count, view_count, score from dummy
),
ranked as (
  select *, row_number() over (order by score desc, title) as rnk from combined
)
insert into public.top_picks
  (story_id, rank, window_key, score, title, excerpt, author_id, author_name, like_count, view_count)
select story_id, rnk, 'last_30d', score, title, excerpt, author_id, author_name, like_count, view_count
from ranked
where rnk <= 15;

-- =============================================================
-- 0007 — Image thumbnails
-- Store a small thumbnail key alongside each image so the gallery
-- grid loads fast while the modal/popup still serves the original.
-- Idempotent — safe to re-run.
-- =============================================================
alter table public.plaidmaggen_images
  add column if not exists thumb_b2_key text;
