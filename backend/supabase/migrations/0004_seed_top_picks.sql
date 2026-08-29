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
