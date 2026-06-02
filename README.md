# PlaidLibs (production-ready monorepo)

```
plaidlibs-integrate/
├── frontend/         # Vite + React + Redux. Existing PlaidLibs UI + QuipChat + UsageMeter.
├── backend/          # Express + supabase-js + OpenAI proxy + Backblaze B2 + Stripe.
└── pl-integrate.html # Reference standalone version (kept for parity checks).
```

## What's wired

| Feature                       | URL                                  | Notes                                                         |
|-------------------------------|--------------------------------------|---------------------------------------------------------------|
| Chat / LibAte per Quip        | `/dashboard/quip/{macquip,…}` → scroll past bio | Backend hides fine-tuned model IDs. Quip whitelist enforced per plan. |
| Image generation              | `/dashboard/plaidmagen`              | Proxied to OpenAI, uploaded to Backblaze B2, recorded in `story_images`. |
| Saved library                 | `/dashboard/library`                 | Stories + images tabs, paged.                                 |
| Subscription / billing        | `/dashboard/subscription`            | 3 tiers + credit pack. Stripe Checkout + Customer Portal.     |
| Usage metering                | `<UsageMeter>` (sidebar of Library + Subscription) | Stories X/Y, Images X/Y, +N credits.        |

## Subscription tiers (matches `PlaidLibs_Production_Plan.md`)

| Slug              | Price    | Stories          | Images          | Quips                | Notes                          |
|-------------------|----------|------------------|-----------------|----------------------|--------------------------------|
| `free`            | $0       | 5 / week         | 1 / week        | MacQuip + SoQuip     | watermark, low-quality images  |
| `plaidwright`     | $6.99/mo | 100 / month      | 20 / month      | all 6                | no watermark, all remixes      |
| `plaidmaster`     | $14.99/mo| 500 / month      | 100 / month     | all 6                | priority, PDF/share exports    |
| `credit_pack_100` | $4.99    | +100 credits     | (3 cr = 1 image)| all 6                | one-time top-up                |

Limits live in the `plans.limits` JSON column; the backend reads them on every metered call.

## Quickstart

1. **Install** workspaces:

   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. **Configure env**:

   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

3. **Apply Supabase schema** (Supabase dashboard → SQL Editor → paste `backend/supabase/schema.sql` → Run). Re-running is safe — it drops & re-seeds the `plans` rows so price edits propagate.

4. **Backblaze B2**: create a public bucket, generate an application key, fill `B2_*` in `backend/.env`.

5. **Stripe** (for billing):
   - Create products & prices in Stripe dashboard matching the tiers above.
   - Set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `STRIPE_PRICE_{PLAIDWRIGHT,PLAIDMASTER,CREDIT_PACK_100}` in `backend/.env`.
   - For local webhook testing: `stripe listen --forward-to localhost:8080/api/subscription/webhook` (or skip — checkout works without webhooks; the subscription record will reconcile on next `customer.subscription.updated`).

6. **Run dev servers**:

   ```bash
   # terminal 1
   cd backend && npm run dev

   # terminal 2
   cd frontend && npm run dev
   ```

   `curl http://localhost:8080/health` should show `{ok:true, openai, supabase, b2, stripe}` all true.

## API surface

| Method | Path                            | Purpose                                              | Auth |
|--------|---------------------------------|------------------------------------------------------|------|
| GET    | `/health`                       | Env-config status                                    | —    |
| POST   | `/api/auth/signup`              | Admin-create user + profile                          | —    |
| GET    | `/api/auth/me`                  | Current user + profile row                           | ✔    |
| GET    | `/api/me`                       | User + subscription + usage counts + credits         | ✔    |
| POST   | `/api/ai/quip`                  | Persona task. Story tasks: moderate → quota → record | optional* |
| POST   | `/api/ai/chat`                  | Generic chat (moderated)                             | ✔    |
| POST   | `/api/ai/vision`                | Image → description                                  | ✔    |
| POST   | `/api/ai/image`                 | OpenAI image gen (moderate → quota → record)         | ✔    |
| GET    | `/api/stories`                  | List saved stories                                   | ✔    |
| POST   | `/api/stories`                  | Save a story                                         | ✔    |
| DELETE | `/api/stories/:id`              | Delete                                               | ✔    |
| GET    | `/api/images`                   | List saved images                                    | ✔    |
| POST   | `/api/images/save`              | Upload b64 / url → B2 → record                       | ✔    |
| DELETE | `/api/images/:id`               | Delete image record (B2 file kept; add cleanup later)| ✔    |
| GET    | `/api/library`                  | Stories + images bundled                             | ✔    |
| GET    | `/api/subscription/plans`       | All active plans                                     | —    |
| GET    | `/api/subscription/me`          | Current user's subscription row (with plan)         | ✔    |
| POST   | `/api/subscription/checkout`    | Stripe Checkout session for a `plan_slug`            | ✔    |
| POST   | `/api/subscription/portal`      | Stripe Customer Portal session                       | ✔    |
| POST   | `/api/subscription/webhook`     | Stripe webhook (raw body)                            | sig  |

\* `/api/ai/quip` accepts anonymous requests for lightweight tasks (greeting, request_blanks, chat). `generate_story` requires a signed-in user and is metered.

## Server-side safety / production hardening

- **Fine-tune model IDs + system prompts** live only in `backend/src/quips.js` — never sent to the browser.
- **Moderation**: every user-supplied string (blanks, chat message, image prompt, story seed) is run through `omni-moderation-latest` before the paid call. Flagged input returns an in-character safety_redirect without spending tokens.
- **Per-plan quotas**: `lib/quota.js` reads `plans.limits` and counts `usage_events` for the current ISO week or calendar month. 429 on overage; falls through to `credits` if the user has a top-up balance.
- **Quip whitelist**: Free tier only gets MacQuip + SoQuip. The backend rejects 403 if a Free user tries another Quip; the frontend hides the modes button.
- **Quality cap**: server clamps `images.generate` `quality` to the plan's `max_quality` (low / medium / high), so a malicious client can't burn high-quality requests on a Free account.
- **Stripe webhook signature** verified with raw body.

## Open production items

- Per-IP signup throttle (token bucket in Redis/KV).
- Email receipts via Resend on `checkout.session.completed`.
- PDF export + watermarking on Free-tier exports (a server-side render is the cleanest place).
- `/dashboard/favorites/*` routes still point at non-existent pages.
- Image deletion currently leaves the B2 object behind — add a cleanup job (or do the delete inline) before launch.

## Notes

- `pl-integrate.html` is preserved as the parity reference. Behaviour is mirrored in the React `<QuipChat>` component + `PlaidMaGen` page.
- Auth is fully Supabase-backed. Existing UI design has not been altered — features were embedded into the existing pages.
