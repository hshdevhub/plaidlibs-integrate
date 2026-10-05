-- =============================================================
-- PlaidLibs Supabase schema (v2 — production / PlaidLibs reference)
-- Run inside Supabase SQL editor. Idempotent — safe to re-run.
-- =============================================================

create extension if not exists pgcrypto;

-- ───────────────────────────────────────────────────────────────
-- 1. PROFILES  (1:1 with auth.users; carries subscription state + counters)
-- ───────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id                     uuid primary key references auth.users(id) on delete cascade,
  email                  text not null,
  display_name           text,
  plan                   text not null default 'free'
                            check (plan in ('free','plaidwright','plaidmaster')),
  stripe_customer_id     text unique,
  stripe_subscription_id text unique,
  period_start           timestamptz,
  period_end             timestamptz,
  cancel_at_period_end   boolean default false,
  stories_used_period    integer not null default 0,
  images_used_period     integer not null default 0,
  credits_balance        integer not null default 0,
  default_age_tier       text not null default 'teen'
                            check (default_age_tier in ('kids','teen','adult')),
  marketing_opt_in       boolean default false,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);
create index if not exists profiles_stripe_customer_idx on public.profiles(stripe_customer_id);

-- ───────────────────────────────────────────────────────────────
-- 2. QUIPS  (server-only — quip prompts + fine-tune IDs)
-- ───────────────────────────────────────────────────────────────
create table if not exists public.quips (
  id            text primary key,
  display_name  text not null,
  tagline       text not null,
  fine_tune_id  text not null,
  system_prompt text not null,
  is_free_tier  boolean not null default false,
  active        boolean not null default true,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now()
);

-- ───────────────────────────────────────────────────────────────
-- 3. GAMES  (one play session)
-- ───────────────────────────────────────────────────────────────
create table if not exists public.games (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references public.profiles(id) on delete cascade,
  mode                text not null
                        check (mode in ('libate','surprise','create_direct','create_storyline','plaidpic','plaidchat')),
  quip_id             text not null references public.quips(id),
  age_tier            text not null default 'teen'
                        check (age_tier in ('kids','teen','adult')),
  style               text,
  genre               text,
  absurdity           text,
  story_size          text check (story_size in ('short','medium','long')),
  target_blanks       integer,
  premise             text,
  image_desc          text,
  source_image_b2_key text,
  teaser_text         text,
  current_phase       text,
  completed_at        timestamptz,
  created_at          timestamptz not null default now()
);
create index if not exists games_user_idx on public.games(user_id, created_at desc);

-- ───────────────────────────────────────────────────────────────
-- 4. BLANKS + BLANK_RESPONSES  (each adjective/noun/verb is a row)
-- ───────────────────────────────────────────────────────────────
create table if not exists public.blanks (
  id             uuid primary key default gen_random_uuid(),
  game_id        uuid not null references public.games(id) on delete cascade,
  position       integer not null,
  part_of_speech text,
  prompt         text not null,
  hint           text,
  original_word  text,
  unique (game_id, position)
);

create table if not exists public.blank_responses (
  id             uuid primary key default gen_random_uuid(),
  blank_id       uuid not null references public.blanks(id) on delete cascade,
  user_value     text not null,
  quip_reaction  text,
  verdict        text check (verdict in ('approve','tease','redirect')),
  was_moderated  boolean default false,
  created_at     timestamptz not null default now()
);

-- ───────────────────────────────────────────────────────────────
-- 5. STORIES  (saved=true means it's in the user library)
-- ───────────────────────────────────────────────────────────────
create table if not exists public.stories (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  game_id         uuid not null references public.games(id) on delete cascade,
  parent_story_id uuid references public.stories(id) on delete set null,
  remix_type      text check (remix_type in
                    ('original','fluff','dial','plaidgerize','style','continue')),
  title           text not null,
  original_text   text,
  assembled_html  text not null,
  smoothed_text   text,
  word_count      integer,
  saved           boolean not null default false,
  saved_at        timestamptz,
  created_at      timestamptz not null default now()
);
create index if not exists stories_user_idx   on public.stories(user_id, created_at desc);
create index if not exists stories_saved_idx  on public.stories(user_id, saved_at desc) where saved = true;
create index if not exists stories_game_idx   on public.stories(game_id);
create index if not exists stories_parent_idx on public.stories(parent_story_id);

-- ───────────────────────────────────────────────────────────────
-- 6. PLAIDMAGGEN IMAGES  (Backblaze B2 key + metadata)
-- ───────────────────────────────────────────────────────────────
create table if not exists public.plaidmaggen_images (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  story_id     uuid references public.stories(id) on delete set null,
  prompt       text not null,
  size         text not null,
  panels       integer not null default 1,
  quality      text not null default 'low',
  b2_key       text not null,
  thumb_b2_key text,
  caption      text,
  width_px     integer,
  height_px    integer,
  bytes        integer,
  saved        boolean not null default false,
  saved_at     timestamptz,
  created_at   timestamptz not null default now()
);
create index if not exists plaidmaggen_user_idx on public.plaidmaggen_images(user_id, created_at desc);
create index if not exists plaidmaggen_saved_idx on public.plaidmaggen_images(user_id, saved_at desc) where saved = true;

-- ───────────────────────────────────────────────────────────────
-- 7. USAGE_EVENTS  (drives caps, COGS, failed-call audit)
-- ───────────────────────────────────────────────────────────────
create table if not exists public.usage_events (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  game_id         uuid references public.games(id) on delete set null,
  story_id        uuid references public.stories(id) on delete set null,
  kind            text not null
                    check (kind in ('quip_chat','story_gen','smooth','vision',
                                    'remix','image','moderate','failed')),
  model           text not null,
  tokens_in       integer,
  tokens_out      integer,
  image_count     integer,
  cost_usd_micros bigint,
  charged_against text not null default 'none'
                    check (charged_against in ('subscription','credits','free','none')),
  credits_spent   integer default 0,
  latency_ms      integer,
  error_message   text,
  created_at      timestamptz not null default now()
);
create index if not exists usage_events_user_period_idx on public.usage_events(user_id, created_at desc);
create index if not exists usage_events_kind_idx        on public.usage_events(kind, created_at desc);

-- ───────────────────────────────────────────────────────────────
-- 8. CREDIT LEDGER  (append-only)
-- ───────────────────────────────────────────────────────────────
create table if not exists public.credit_ledger (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  delta          integer not null,
  reason         text not null,
  ref_type       text,
  ref_id         text,
  balance_after  integer not null,
  created_at     timestamptz not null default now()
);
create index if not exists credit_ledger_user_idx on public.credit_ledger(user_id, created_at desc);

-- ───────────────────────────────────────────────────────────────
-- 9. STRIPE_EVENTS  (idempotency log)
-- ───────────────────────────────────────────────────────────────
create table if not exists public.stripe_events (
  id            text primary key,
  type          text not null,
  payload       jsonb not null,
  processed_at  timestamptz,
  error         text,
  created_at    timestamptz not null default now()
);

-- ───────────────────────────────────────────────────────────────
-- 10. MODERATION_FLAGS
-- ───────────────────────────────────────────────────────────────
create table if not exists public.moderation_flags (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  game_id       uuid references public.games(id) on delete set null,
  field         text,
  input_text    text,
  categories    jsonb,
  blocked       boolean not null,
  created_at    timestamptz not null default now()
);
create index if not exists moderation_flags_user_idx on public.moderation_flags(user_id, created_at desc);

-- ───────────────────────────────────────────────────────────────
-- 11. QUIP_UTTERANCES  (every spoken Quip line)
-- ───────────────────────────────────────────────────────────────
create table if not exists public.quip_utterances (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  game_id     uuid references public.games(id) on delete set null,
  quip_id     text not null references public.quips(id),
  utter_kind  text not null
                check (utter_kind in
                  ('intro','setup_reaction','farewell','plaidchat','safety_redirect','other')),
  text        text not null,
  context     jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists quip_utt_user_idx on public.quip_utterances(user_id, created_at desc);
create index if not exists quip_utt_game_idx on public.quip_utterances(game_id);

-- ───────────────────────────────────────────────────────────────
-- 12. SEED THE 6 QUIPS  (system_prompt synced from server-side quips.js)
-- ───────────────────────────────────────────────────────────────
insert into public.quips (id, display_name, tagline, fine_tune_id, system_prompt, is_free_tier, sort_order)
values
  ('MacQuip', 'MacQuip™', 'The Scottish Bard',
   'ft:gpt-4o-mini-2024-07-18:geoffmediallc:macquip-v2-1:DQwNmgjf',
   '', true, 1),
  ('DJQWip', 'DJ Q''Wip™', 'The Beat-Droppin'' Quipmaster',
   'ft:gpt-4o-mini-2024-07-18:geoffmediallc:djqwip-v2-2:DSAiTgDo',
   '', false, 2),
  ('DonQuip', 'DonQuip™', 'The Plaidfather',
   'ft:gpt-4o-mini-2024-07-18:geoffmediallc:donquip-v2-2:DSAPoERg',
   '', false, 3),
  ('ErrQuip', 'ErrQuip™', 'The Glitch in the Narrative',
   'ft:gpt-4o-mini-2024-07-18:geoffmediallc:errquip-v2-2:DSA7GjT3',
   '', false, 4),
  ('McQuip', 'McQuip™', 'Chaos Bard of the Margins',
   'ft:gpt-4o-mini-2024-07-18:geoffmediallc:mcquip-v2-12:DS9XbdnM',
   '', false, 5),
  ('SoQuip', 'SoQuip™', 'The Porchside Philosopher',
   'ft:gpt-4o-mini-2024-07-18:geoffmediallc:soquip-v2-2:DS9EP9OQ',
   '', true, 6)
on conflict (id) do update set
  display_name = excluded.display_name,
  tagline = excluded.tagline,
  fine_tune_id = excluded.fine_tune_id,
  is_free_tier = excluded.is_free_tier,
  sort_order = excluded.sort_order;

-- ───────────────────────────────────────────────────────────────
-- 13. RLS  (enable on all user-scoped tables; service-role bypasses)
-- ───────────────────────────────────────────────────────────────
alter table public.profiles            enable row level security;
alter table public.quips               enable row level security;
alter table public.games               enable row level security;
alter table public.blanks              enable row level security;
alter table public.blank_responses     enable row level security;
alter table public.stories             enable row level security;
alter table public.plaidmaggen_images  enable row level security;
alter table public.usage_events        enable row level security;
alter table public.credit_ledger       enable row level security;
alter table public.moderation_flags    enable row level security;
alter table public.quip_utterances     enable row level security;
alter table public.stripe_events       enable row level security;

drop policy if exists "own_profile_read"   on public.profiles;
drop policy if exists "own_profile_update" on public.profiles;
drop policy if exists "own_games_rw"       on public.games;
drop policy if exists "own_games_read"     on public.games;
drop policy if exists "own_stories_rw"     on public.stories;
drop policy if exists "own_stories_read"   on public.stories;
drop policy if exists "own_images_read"    on public.plaidmaggen_images;
drop policy if exists "own_usage_read"     on public.usage_events;
drop policy if exists "own_ledger_read"    on public.credit_ledger;
drop policy if exists "own_flags_read"     on public.moderation_flags;
drop policy if exists "own_utt_read"       on public.quip_utterances;
drop policy if exists "own_blanks_read"    on public.blanks;
drop policy if exists "own_blank_responses_read" on public.blank_responses;

create policy "own_profile_read"   on public.profiles for select using (id = (select auth.uid()));
-- No client update policy: all profile writes go through the backend (see migration 0009).

create policy "own_games_read" on public.games for select using (user_id = (select auth.uid()));

create policy "own_stories_read" on public.stories for select using (user_id = (select auth.uid()));

create policy "own_images_read" on public.plaidmaggen_images for select using (user_id = (select auth.uid()));

create policy "own_usage_read" on public.usage_events for select using (user_id = (select auth.uid()));

create policy "own_ledger_read" on public.credit_ledger for select using (user_id = (select auth.uid()));

create policy "own_flags_read" on public.moderation_flags for select using (user_id = (select auth.uid()));

create policy "own_utt_read" on public.quip_utterances for select using (user_id = (select auth.uid()));

create policy "own_blanks_read" on public.blanks for select using (
  exists (select 1 from public.games g where g.id = blanks.game_id and g.user_id = (select auth.uid()))
);
create policy "own_blank_responses_read" on public.blank_responses for select using (
  exists (
    select 1 from public.blanks b
    join public.games g on g.id = b.game_id
    where b.id = blank_responses.blank_id and g.user_id = (select auth.uid())
  )
);

-- quips + stripe_events have RLS enabled but no policies → service-role only.

-- ───────────────────────────────────────────────────────────────
-- 14. v_my_usage  (single roundtrip for /api/me)
-- ───────────────────────────────────────────────────────────────
drop view if exists public.v_my_usage;
create view public.v_my_usage
with (security_invoker = true)
as
select
  p.id                  as user_id,
  p.email,
  p.display_name,
  p.plan,
  p.stories_used_period,
  p.images_used_period,
  p.credits_balance,
  p.period_start,
  p.period_end,
  p.cancel_at_period_end,
  p.default_age_tier,
  case p.plan
    when 'free'        then 5
    when 'plaidwright' then 100
    when 'plaidmaster' then 500
  end as story_cap,
  case p.plan
    when 'free'        then 1
    when 'plaidwright' then 20
    when 'plaidmaster' then 100
  end as image_cap
from public.profiles p
where p.id = (select auth.uid());

grant select on public.v_my_usage to authenticated;

-- ───────────────────────────────────────────────────────────────
-- 15. TRIGGERS — auto-create profile on auth.user insert, touch updated_at
-- ───────────────────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'name',
             new.raw_user_meta_data ->> 'full_name',
             new.raw_user_meta_data ->> 'username',
             split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch
  before update on public.profiles
  for each row execute function public.touch_updated_at();

revoke execute on function public.handle_new_user()  from anon, authenticated, public;
revoke execute on function public.touch_updated_at() from anon, authenticated, public;

-- Images live in Backblaze B2 (S3-compatible). `b2_key` is the object key.

-- Clients only read their own rows; writes go through the backend's service role.
revoke insert, update, delete on public.profiles, public.games, public.stories from anon, authenticated;
