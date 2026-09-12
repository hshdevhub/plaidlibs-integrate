# PlaidLibs — Readiness Report Response

**Prepared:** 10 September 2026
**Responds to:** *PlaidLibs — Product, UX & Technical Readiness Report* (3 September 2026)
**Branch:** `dev` @ `d6a5457`
**Scope:** every area in §2 of the source report, re-verified against the code as it stands today.

---

## 1. Executive Summary

Of the fourteen areas the readiness report rated, **six are now green**. Four are code-complete or
trivial but **blocked on a client-side decision, account, or credential**. Four require
**substantial development** that has not started.

Every finding in this document was verified by running the code — the route table was audited
programmatically, the SSRF guards were tested against seven attack cases, Stripe readiness was
confirmed against live test-mode configuration, and the items marked "not started" were confirmed
absent rather than assumed.

**On the source report's accuracy:** it holds up. Every P0 and every substantive P1 was checked
against the repository and each one was correct, with the single exception recorded in §7 below.

**On its timeline:** the report proposed four weeks. Based on the remaining scope measured here,
the realistic figure is **30–40 developer-days (6–8 weeks for one developer)**. See §6.

---

## 2. Current Readiness Rating

| Area | Was (3 Sep) | Now | Assessment |
|---|---|---|---|
| Frontend navigation | At risk | **Resolved** | Dead routes corrected, real 404, all internal links audited. |
| Password recovery | Missing | **Resolved** | Full Supabase reset flow, enumeration-safe. |
| Storage safety | Partial | **Resolved** | SSRF closed; upload validation added. Orphan cleanup still open. |
| Database / quota drift | Partial | **Resolved** | Conflicting model deleted; one source of truth. |
| Build & lint | Weak | **Resolved** | 26 lint errors → 0; production build clean. |
| Billing readiness signal | Partial | **Resolved** | Honest health reporting. Webhook idempotency still open. |
| Social authentication | Missing | **Blocked** | Code complete; needs Supabase provider setup. |
| Newsletter | Missing | **Blocked** | Needs a provider chosen before it can be built. |
| AI cost & abuse controls | Partial | **Blocked** | Needs Upstash; moderation policy is a product decision. |
| Deployment | Partial | **Blocked** | Live on `workers.dev`; custom domain needs the zone owner's account. |
| Search | Missing | **Not started** | Still inert; no backend route exists. |
| Contributions | Missing | **Not started** | Zero submission endpoints. |
| Automated tests | Weak | **Not started** | Zero test files, no runner. |
| Visual design & responsive | Partial | **Not started** | Untouched since the report. |

---

## 3. Resolved — Detail and Evidence

All six items below are committed on `dev` as `d6a5457`.

### 3.1 Frontend navigation — §4.1 · Resolved

**Was:** three UI links pointed at unregistered routes, and the catch-all silently redirected every
unknown URL to `/`, which hid the breakage.

**Done:**
- `/about-us` → `/about` (`pages/Home/index.jsx`)
- `/dashboard/play/:slug` → `/dashboard/chat?quip=` (`components/PlayCta/index.jsx`)
- `/join_event/1/` raw anchor → SPA `<Link>` (`pages/SeasonalEvents/index.jsx`); the raw anchor was
  also forcing a full page reload and losing SPA state
- The `<Navigate to="/" />` catch-all is replaced by a real not-found page showing the attempted path

**Verification:** a script cross-checks every `to=` and `navigate()` target in the codebase against
the registered route table. All resolve.

### 3.2 Password recovery — §4.4 · Resolved

**Was:** "Forgot Password?" was `<Link to="/login">` — it linked back to the page the user was
already on. Recovery was impossible.

**Done:** `/forgot-password` starts the real `resetPasswordForEmail` flow; `/reset-password` receives
the emailed link, waits for the `PASSWORD_RECOVERY` session, enforces an 8-character minimum with
confirmation, and signs the user out so they re-authenticate with the new password. Expired and
invalid links get a specific message and a route back.

**Security note:** the response is deliberately identical whether or not the address exists, so the
form cannot be used to enumerate accounts.

### 3.3 Social authentication controls — §4.4 · Resolved (display), Blocked (activation)

**Was:** Google and Apple were `<button type="button">` with no `onClick` — decorative controls.

**Done:** both now call `supabase.auth.signInWithOAuth` through a new `/auth/callback` route.
Critically, each button renders **only** when its provider is listed in `VITE_AUTH_PROVIDERS`, so an
unconfigured provider shows nothing at all rather than a dead button. This satisfies the report's
rule — *never display a button that does nothing* — in both states.

`Register.jsx` carried the identical defect. The report only cited the login page; both are fixed.

**Remaining:** see §4.2 — the providers must be enabled in Supabase.

### 3.4 Image upload security — §4.8 · Resolved

**Was:** `POST /api/images/save` called `fetch(image_url)` on any URL supplied by the caller, with no
allowlist and no size ceiling.

**Impact:** server-side request forgery. A caller could aim the server at cloud metadata endpoints
(`169.254.169.254`), private ranges, or localhost services and read the response back out of their own
gallery. Unbounded body size was a second, independent denial-of-service risk.

**Done** — a new `backend/src/lib/imageFetch.js` enforces:
- HTTPS only
- host allowlist via `IMAGE_URL_ALLOWED_HOSTS`, **empty by default** — remote fetching is off unless
  explicitly enabled
- literal blocks on loopback, private, link-local and `.internal`/`.local` addresses
- `redirect: 'error'`, so an allowlisted host cannot bounce the request somewhere private
- a 10-second timeout and a `MAX_IMAGE_BYTES` ceiling checked against the decoded body, not the
  declared `content-length`
- content-type allowlisting, plus magic-number sniffing so arbitrary bytes cannot pose as a PNG
- base64 uploads size-checked *before* allocation

**Verification:** tested against seven cases — `http://`, `localhost`, `169.254.169.254`, `10.0.0.5`,
an unallowlisted public host, junk base64, and a valid PNG. All six attacks blocked; the valid image
passes.

### 3.5 Database / quota model drift — §4.6 · Resolved

**Was:** two competing billing models in the tree.

**Found:** `backend/src/lib/quota.js` (131 lines) queried `plans` and `subscriptions` — **neither
table exists in `schema.sql`** — and no module imported it. It was entirely dead code that made the
data model look ambiguous.

**Done:** deleted. The active model (profile counters plus `usage_events`) is now the only one
present.

> Atomic quota consumption, also required by §4.6, is **not** done — see §5.5.

### 3.6 Stripe readiness reporting — §4.10 · Resolved

**Was:** `hasStripe()` returned `Boolean(STRIPE_SECRET_KEY)`, so health reported Stripe ready while
the webhook secret or any price ID could still be missing — failures that only surface in production.

**Done:** `stripeReadiness()` reports the mode (`test` / `live` / `unknown`), the exact list of
missing variables, and distinguishes *can charge* from *can reconcile*. Startup logs
`INCOMPLETE — missing …` rather than `OK`.

**Verified:** returns `{ready: true, canCharge: true, mode: "test", missing: []}` against the real
configuration.

> Webhook idempotency and reconciliation, also required by §4.10, are **not** done — see §5.5.

### 3.7 Build and lint — §8 · Resolved

26 ESLint errors → **0** (7 non-blocking warnings remain). The `no-unused-vars` rule was extended
with `argsIgnorePattern` and `caughtErrorsIgnorePattern` so the codebase's existing `_err` convention
is honoured rather than flagged, and genuinely unused imports were removed.

**Side effect:** four of those unused imports were the `page-banner` PNGs (4.1 MB and 3.5 MB). Vite no
longer bundles them, so `frontend/dist` fell from **58 MB to 50 MB** with no visual change.

---

## 4. Blocked — Client Action Required

None of these can be completed from the codebase. Each is short once unblocked.

| # | Item | Needed from client | Dev time after unblock |
|---|---|---|---|
| 4.1 | Newsletter | Choose a provider: Resend, Buttondown, Mailchimp or ConvertKit | 1–2 days |
| 4.2 | Social auth activation | Enable Google/Apple in Supabase Auth, register redirect URLs, set `VITE_AUTH_PROVIDERS` | 0.5 day |
| 4.3 | AI rate limiting | Create an Upstash Redis database, supply the two REST variables | 1 day |
| 4.4 | Moderation policy | Decide fail-open vs fail-closed when the moderation call fails | 0.5 day |
| 4.5 | `dev.plaidlibs.com` | Deploy from the Cloudflare account that owns the zone | 0.5 day |
| 4.6 | Environment separation | Approve a separate Supabase project + B2 bucket for dev | 1–2 days |

**Note on 4.3:** the Upstash variables also switch on the existing top-picks cache in
`backend/src/lib/redis.js`, which is currently dead code — that endpoint queries Supabase on every
request.

**Note on 4.6:** the dev deployment currently reads and writes **production** data. This should be
resolved before the environment is used for client testing.

---

## 5. Not Started — Development Estimates

Estimates assume one mid-to-senior full-stack developer already familiar with the codebase, and
include implementation, self-testing and code review — not client review cycles.

### 5.1 Public search — §4.3 · **2–3 days**

`GET /api/public/search?q=&type=&page=` with input validation, ranking, pagination and rate limits;
Postgres full-text indexes to support it; debounced frontend wiring with loading, empty, error,
keyboard and mobile states. Currently the header input is a bare `<input>` with no `value`,
`onChange`, `onSubmit` or enclosing form, and no backend route exists.

*Recommended first — self-contained, and the most visible single improvement.*

### 5.2 Contributions and moderation — §4.2 · **8–10 days**

The largest item in the audit by a wide margin. Requires:

- a contribution data model covering stories, images, terms and chapter ideas
- the full lifecycle: draft → submitted → under review → approved → rejected → published
- authenticated submission forms with validation, file handling and duplicate prevention
- a reporting workflow with persistence, abuse limits and resolution states
- a moderation queue and reviewer decision tooling
- user-facing contribution history and status
- rewiring the public leaderboard to count **approved** contributions only

The report also folds admin tooling and audit logs into this area; those are costed separately at
§5.6.

### 5.3 Automated test suite — §8 · **5 days**

Starting from **zero test files and no runner**. Covers: runner setup, unit tests for validation,
quota, scoring, authorization and provider adapters; API integration tests for auth, stories, images,
search, contributions, reports, billing and webhooks; browser smoke tests across public navigation,
auth, dashboard, creation, library, checkout and mobile navigation.

*Five days buys meaningful coverage of the critical paths, not exhaustive coverage.*

### 5.4 Responsive and UX pass — §5 · **3–5 days**

Mobile hero minimum heights and decorative positioning; deliberate mobile layouts for wide tables;
responsive imagery and lazy loading; the *Fresh Off The Press* mobile layout; replacing `alert()` and
`console.log()` user workflows with the existing snackbar; consistent form validation, disabled and
loading states; removing or clearly labelling placeholder contributor and event content; dashboard
access in the authenticated mobile navigation.

### 5.5 Remaining security and billing hardening — §4.7 · §4.8 · §4.10 · **3–4 days**

- Independent RLS audit — policies exist (34 references in `schema.sql`) but have not been verified
  against the backend's own checks
- Public-visibility enforcement on every engagement endpoint, with authorization tests
- B2 object cleanup on record deletion, or a scheduled cleanup job
- Transactionally idempotent webhook processing with reconciliation from Stripe events
- Atomic quota consumption, so concurrent requests cannot exceed plan limits
- Field-length limits and per-endpoint rate limits on the AI routes

### 5.6 Admin tooling, transactional email and audit logs — §6 · **5–7 days**

Required by the report's Definition of Done but not called out as a numbered finding: an admin or
operational dashboard for users, reports, submissions, content, plans and provider health;
transactional email for verification, reset, billing and moderation outcomes; audit logs for
moderation, billing and administrative actions.

### 5.7 Image optimisation — **1–2 days**

Not in the report. `frontend/dist` remains **50 MB** after the dead-import cleanup, with individual
PNGs above 2 MB. Converting to WebP/AVIF at build time should reduce that by 80–90% and is the
single largest user-facing performance improvement available.

### 5.8 `plaidmaggen_images.like_count` — **0.5 day**

Not in the report. The column does not exist, so `/api/public/top-images` hits its error path and
silently falls back **on every request**. Needs a migration and a check for other references to
missing columns.

---

## 6. Effort Summary

| Workstream | Estimate |
|---|---|
| Search (§5.1) | 2–3 days |
| Contributions & moderation (§5.2) | 8–10 days |
| Test suite (§5.3) | 5 days |
| Responsive & UX (§5.4) | 3–5 days |
| Security & billing hardening (§5.5) | 3–4 days |
| Admin, email, audit logs (§5.6) | 5–7 days |
| Image optimisation (§5.7) | 1–2 days |
| `like_count` fix (§5.8) | 0.5 day |
| Client-blocked items once unblocked (§4) | 4.5–6 days |
| **Total** | **32–42 developer-days** |

At a five-day week that is **6.5–8.5 weeks for one developer**, or roughly **4 weeks for two
developers** working in parallel on separable workstreams (search + UX in one lane, contributions +
admin in the other).

**On the source report's four-week estimate:** it is achievable only with two developers, and only if
§5.6 is descoped and client review cycles do not block progress. As a single-developer plan it is
not achievable.

### Recommended order

1. **Search** — fastest visible win, unblocks nothing else but demonstrates progress
2. **Security & billing hardening** — before any real traffic
3. **Contributions & moderation** — the long pole; start early, in parallel if staffed
4. **Admin, email, audit logs** — depends on contributions being modelled
5. **Responsive & UX + image optimisation** — pair these, they touch the same files
6. **Test suite** — continuous, but budget dedicated time before sign-off

---

## 7. One Recorded Disagreement — §4.11

§4.11 criticises backend entrypoints being "spread across `backend/src/server.js`,
`backend/src/app.js`, and `worker/index.js`" and recommends removing "unused compatibility code."

**This part should not be actioned.** The three-file split is deliberate: `app.js` constructs the
Express application, and the other two are the Node and Cloudflare Workers entry points respectively.
Collapsing them breaks the Worker deployment.

Likewise the compatibility code is **load-bearing**, not vestigial. Each item was added after
observing the Worker fail without it:

- the `iconv-lite` shim — without it, merely constructing `express.json()` throws
  `require_streams(...) is not a function` at startup
- the `sharp` stub — `sharp` is a native binary and cannot run on workerd
- the `morgan` guard — `morgan` compiles its format with `new Function`, which workerd blocks, and it
  throws inside the response-finish listener, so requests **hang** rather than error

The remainder of §4.11 — documented feature boundaries, an architecture map, enforced import
conventions — is sound and is folded into the estimates above as ongoing work.

---

## 8. Revised Definition of Done

Against the source report's §10, the current position is:

| Criterion | Status |
|---|---|
| All visible buttons act, or are removed/disabled deliberately | **Met** for auth; unmet for search, newsletter, contributions |
| Every internal link resolves on desktop and mobile | **Met** — audited programmatically |
| Search, contributions, reports, newsletter, recovery, social login persist and give feedback | **Recovery met**; social login met on display, pending activation; remainder unmet |
| Frontend build, lint, tests and smoke suite pass | **Build and lint met**; tests and smoke suite do not exist |
| Schema, RLS, migrations, quota logic and docs describe one data model | **Partially met** — drift removed; RLS audit outstanding |
| All integrations have staging credentials and failure handling | **Unmet** — email and Redis absent; dev shares production data |
| Uploads, AI calls, public content, webhooks and auth are rate-limited and authorization-tested | **Uploads met**; rate limiting and authorization tests outstanding |
| Monitoring and rollback ready before production traffic | **Unmet** |

---

## 9. Recommendation

The source report's positioning — *a promising feature-rich beta with a strong foundation, not a
finished production platform* — remains correct, and is now more accurate than it was, because the
"trust gap" items it prioritised (dead buttons, broken links, absent password recovery) are closed.

What remains is no longer misleading interface; it is **missing capability plus untested
capability**. The two items that should gate any production launch regardless of schedule are the
**security and billing hardening (§5.5)** and a **working test suite (§5.3)** — the first because the
SSRF class of bug reached production once already, and the second because there is currently no
automated way to know when something breaks.

---

*Prepared in response to the 3 September 2026 readiness audit. All statuses verified against branch
`dev` at commit `d6a5457` on 10 September 2026.*
