# PlaidLibs dev — Cloudflare Workers deploy

**Live:** https://plaidlibs-dev.plaidlibs.workers.dev

Staging deploy of the full stack (SPA + Express API) as **one** Worker.
Production `plaidlibs.com` is a separate deployment and is never touched by this
config: different Worker name (`plaidlibs-dev`), different hostname — and, as it
turns out, a different Cloudflare account entirely.

## Why not dev.plaidlibs.com

The `plaidlibs.com` zone is **not** on the account this deploys to
(`harsh@geoffmedia.com`, `947462bf…`), which has no zones at all. Cloudflare only
attaches a `custom_domain` to a zone held by the deploying account, so
`dev.plaidlibs.com` cannot bind from here — the deploy targets `workers.dev`
instead.

To switch to `dev.plaidlibs.com`: log in as the account that owns the zone, then
in `wrangler.jsonc` drop `workers_dev`, restore the commented `routes` block, and
point the three `vars` and `frontend/.env.production`'s `VITE_API_URL` back at
the real hostname. Nothing else changes.

## Branch layout

- **`dev`** — application code only. No wrangler, no Worker entry, nothing
  Cloudflare-specific. Feature work lands here.
- **`cloudflare-dev-deploy`** — `dev` plus the deploy layer: `wrangler.jsonc`,
  `worker/index.js`, `scripts/cf-secrets.mjs`, the workerd compatibility fixes
  listed below, and this document. **Deploys are cut from this branch.**

To ship new app work to the dev Worker, merge `dev` into
`cloudflare-dev-deploy`, then `npm run deploy:dev`.

(`feat/public-stories-scoring-top-picks` and `feat/cloudflare-dev-deploy` are
the original names for these two lines of work, kept on origin as frozen
snapshots.)

## How it fits together

`wrangler.jsonc` at the repo root deploys:

- **The SPA** — `frontend/dist`, served directly from Cloudflare's asset storage
  with `not_found_handling: "single-page-application"` so client-side routes
  (`/dashboard/library`, …) resolve to `index.html`.
- **The Express API** — `worker/index.js` runs the existing app unchanged.
  `httpServerHandler` from `cloudflare:node` bridges workerd to the `node:http`
  server that `app.listen()` creates, so no routes were rewritten.

`run_worker_first: ["/api/*", "/health"]` is what splits the two: page loads
never invoke the Worker at all.

`backend/src/server.js` (Node) and `worker/index.js` (Workers) are both thin
entry points over `backend/src/app.js`, so local dev is unaffected.

## Four things that had to change for workerd

Each was a real failure found by running `wrangler dev`, not a precaution:

1. **`backend/src/env.js` reads lazily.** Workers exposes vars/secrets on
   `process.env` only once the isolate is running. The old module-scope reads
   snapshotted empty strings and every integration reported "not configured".
   Every value is now a getter.
2. **`iconv-lite` is aliased** to `backend/src/lib/iconv-lite-workers.js`.
   iconv-lite@0.4 sees `process.versions.node` and loads Node-only extensions
   via `require("./streams")(iconv)`; under workerd's CJS interop that resolves
   to a namespace object, so merely constructing `express.json()` threw
   `require_streams(...) is not a function` at startup. The shim implements the
   small surface raw-body/body-parser actually use on `TextDecoder`.
3. **`morgan` is Node-only now.** It compiles its format string with
   `new Function`, which workerd blocks (`Code generation from strings
   disallowed`) — and because it throws in the response-finish listener, the
   request hung instead of erroring. Workers requests are covered by the
   `observability` config instead.
4. **Stripe webhooks use `constructEventAsync`.** WebCrypto is async-only, so
   the sync `constructEvent` threw `SubtleCryptoProvider cannot be used in a
   synchronous context`. Note: pass **no** explicit `cryptoProvider` — pinning
   `Stripe.createSubtleCryptoProvider()` made the promise never settle. Only the
   `httpClient` is overridden (`createFetchHttpClient`).

`sharp` is also aliased to a stub: it is a native binary and cannot run on
workerd. Thumbnails go through the **Images binding** instead
(`backend/src/lib/thumbnail.js`); if the binding is unavailable the code falls
back to no thumbnail, and the gallery uses the full-size image.

## Performance notes

Measured on the live deploy: ~2 ms CPU against ~475 ms wall time, i.e. almost
every request is spent waiting on Supabase rather than computing. Two things
follow from that:

- **`frontend/public/_headers`** sets `immutable, max-age=31536000` on
  `/assets/*`. Cloudflare's default for static assets is
  `max-age=0, must-revalidate` — for *all* assets, fingerprinted or not — so
  without this every repeat visit revalidates ~136 files. Vite content-hashes
  those filenames, so permanent caching is safe. `index.html` deliberately keeps
  the revalidating default; it is what points at the current bundle hash.
- **Smart Placement** (`placement.mode: "smart"`) moves the Worker near
  Supabase instead of near the visitor. Assets are unaffected — `run_worker_first`
  keeps them out of the Worker, so they stay edge-local. Cloudflare needs
  sustained traffic from multiple locations before it acts on this; until then it
  reports `INSUFFICIENT_INVOCATIONS`, which is expected rather than an error.

Still open, in impact order: `frontend/dist` is **58 MB**, with single PNGs at
4.1 MB and 3.5 MB — converting those to WebP/AVIF is the largest user-facing win
available. Upstash Redis is unconfigured, so the cache path in `lib/redis.js` is
dead code and `/api/public/top-picks` hits Supabase every call. The JS bundle is
a single 1.08 MB chunk (321 KB gzipped) and would benefit from route-level
splitting.

## Deploying

```bash
wrangler login          # once, interactive
npm run cf:secrets      # pushes backend/.env keys to the Worker (one-time / on change)
npm run deploy:dev      # builds frontend/dist and deploys
```

A first-ever `workers.dev` subdomain takes a couple of minutes to get its TLS
certificate; until then requests fail the handshake rather than 404.

`frontend/.env.production` supplies the build-time Vite vars and is
**gitignored** — recreate it per environment:

```
VITE_API_URL=https://plaidlibs-dev.plaidlibs.workers.dev
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

## Secrets

Non-secret vars (`CORS_ORIGIN`, the two Stripe redirect URLs) live in
`wrangler.jsonc`. Everything else is a Worker secret:

```bash
for k in OPENAI_API_KEY SUPABASE_URL SUPABASE_ANON_KEY SUPABASE_SERVICE_ROLE_KEY \
         B2_ENDPOINT B2_REGION B2_ACCESS_KEY_ID B2_SECRET_ACCESS_KEY B2_BUCKET B2_PUBLIC_URL \
         STRIPE_SECRET_KEY STRIPE_WEBHOOK_SECRET \
         STRIPE_PRICE_PLAIDWRIGHT STRIPE_PRICE_PLAIDMASTER STRIPE_PRICE_CREDIT_PACK_100; do
  npx wrangler secret put "$k"
done
```

Stripe needs a **separate webhook endpoint** pointing at
`https://plaidlibs-dev.plaidlibs.workers.dev/api/subscription/webhook`; its
signing secret is the `STRIPE_WEBHOOK_SECRET` above. The current deploy copied
the local/prod secret, so dev will not validate its own deliveries until this is
done.

## Local testing against the Workers runtime

`.dev.vars` (gitignored) holds the same keys for `wrangler dev`:

```bash
npx wrangler dev --port 8799
curl localhost:8799/health
```

## Known caveat

This deploy points at the **same Supabase project and B2 bucket as production**.
Anything done on dev writes to live data. Splitting those is a separate task.
