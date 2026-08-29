-- =============================================================
-- 0003 — Weekly top-picks rebuild via pg_cron + pg_net
-- Run this in the Supabase SQL editor AFTER deploying the backend.
-- pg_cron/pg_net can't call OpenAI or Redis directly, so this just fires a
-- weekly HTTP POST to the backend, which does the AI scoring + Redis caching.
--
-- Replace before running:
--   <BACKEND_URL>            e.g. https://api.plaidlibs.com  (no trailing slash)
--   <TOPPICKS_REBUILD_SECRET> the same value set in the backend .env
-- =============================================================

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Remove any previous schedule with this name (idempotent re-run).
select cron.unschedule('plaidlibs-top-picks-weekly')
where exists (select 1 from cron.job where jobname = 'plaidlibs-top-picks-weekly');

-- Every Monday at 04:00 UTC.
select cron.schedule(
  'plaidlibs-top-picks-weekly',
  '0 4 * * 1',
  $$
  select net.http_post(
    url     := '<BACKEND_URL>/api/public/top-picks/rebuild',
    headers := jsonb_build_object(
                 'Content-Type', 'application/json',
                 'x-rebuild-secret', '<TOPPICKS_REBUILD_SECRET>'
               ),
    body    := '{}'::jsonb,
    timeout_milliseconds := 120000
  );
  $$
);

-- Inspect:  select * from cron.job;
-- History:  select * from cron.job_run_details order by start_time desc limit 10;
