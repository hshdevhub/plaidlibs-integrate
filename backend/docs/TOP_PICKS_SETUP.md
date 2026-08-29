# Public Stories, Scoring & Weekly Top Picks — Setup

This feature makes generated stories **public by default** (with a per-story
private toggle), tracks **likes + views**, and runs a **weekly scoring job** that
ranks the best public stories into a `top_picks` table cached in **Redis**, served
to the marketing site via a public API.

## Architecture

```
weekly:  pg_cron ──(pg_net http_post)──▶ POST /api/public/top-picks/rebuild
                                              │  (x-rebuild-secret guard)
                                              ▼
                              lib/scoring.js  rebuildTopPicks()
                              1. fetch public stories (last 30d)
                              2. heuristic prefilter → top 50 candidates
                              3. AI-judge (OpenAI) → quality 0–70
                              4. composite = AI(70)+engagement(20)+freshness(10)
                              5. persist per-story score
                              6. rewrite top_picks table (rank 1..12)
                              7. cache payload in Upstash Redis

reads:   GET /api/public/top-picks   → Redis (fallback: top_picks table)
         GET /api/public/leaderboard → contribution_scores view
```

## 1. Apply the migrations (Supabase SQL editor)

1. `backend/supabase/migrations/0002_public_stories_scoring.sql`
   - Adds `is_public` (default true, **backfills all existing → public**),
     `view_count`, `like_count`, `score`, `score_breakdown`, `scored_at`.
   - Creates `story_likes`, `top_picks`, and the `contribution_scores` view.

## 2. Upstash Redis

- Create a free DB at [upstash.com](https://upstash.com) → Redis.
- Copy **REST URL** + **REST token** into `backend/.env`:
  ```
  UPSTASH_REDIS_REST_URL=...
  UPSTASH_REDIS_REST_TOKEN=...
  ```
- Optional: without these, the API still works (reads straight from Postgres).

## 3. Rebuild secret

```
TOPPICKS_REBUILD_SECRET=$(openssl rand -hex 32)   # put the value in backend/.env
```

## 4. Schedule the weekly job (Supabase SQL editor)

Edit `backend/supabase/migrations/0003_pg_cron_top_picks.sql`, replacing
`<BACKEND_URL>` and `<TOPPICKS_REBUILD_SECRET>`, then run it. Runs Mondays 04:00 UTC.

## 5. Test the rebuild manually

```bash
curl -X POST http://localhost:8080/api/public/top-picks/rebuild \
  -H "x-rebuild-secret: $TOPPICKS_REBUILD_SECRET"
# → { "data": { "ok": true, "candidates": N, "judged": M, "picks": 12 } }

curl http://localhost:8080/api/public/top-picks      # served from Redis/DB
curl http://localhost:8080/api/public/leaderboard
```

## API summary

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET  | `/api/public/top-picks` | none | Ranked picks for marketing (Redis-cached) |
| GET  | `/api/public/leaderboard?limit=` | none | Contribution leaderboard |
| POST | `/api/public/stories/:id/view` | none | Increment a public story's view count |
| POST | `/api/public/top-picks/rebuild` | secret | Re-run scoring (pg_cron / manual) |
| POST | `/api/library/stories/:id/public`  | user | Make a story public |
| POST | `/api/library/stories/:id/private` | user | Make a story private |
| POST | `/api/library/stories/:id/like`    | user | Like a story |
| POST | `/api/library/stories/:id/unlike`  | user | Unlike a story |

## Frontend surfaces wired to live data

- **Library** — per-story 🌐 Public / 🔒 Private toggle + ♥/👁 counts.
- **Discover** (Featured Picks) and **Home** (smart picks) — live top picks.
- **Contribute** and **Community Leaderboard** — real contribution scores.

All marketing surfaces fall back to the existing static placeholders when the
API returns nothing (e.g. before the first rebuild), so pages never look broken.
