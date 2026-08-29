# PlaidLibs — Pricing & Unit Economics

**Status:** proposal for review · **Date:** 2026-08-26
**Model:** [`docs/pricing-model.mjs`](./pricing-model.mjs) — `node docs/pricing-model.mjs`
Every figure below is produced by that script. Change an input at the top, re-run, get new numbers.

---

## 1. What's already in the code

| Slug | Price today | Stories | Images | Image quality | Source |
|---|---|---|---|---|---|
| `free` | $0 | 5 / week | 1 / week | `low` | `backend/src/lib/persist.js:325` |
| `plaidwright` | $6.99 / mo | 100 / mo | 20 / mo | `medium` | `backend/src/routes/subscription.js:20` |
| `plaidmaster` | $14.99 / mo | 500 / mo | 100 / mo | `high` | `backend/src/routes/subscription.js:27` |
| `credit_pack_100` | $4.99 | +100 credits | 3 cr = 1 image | — | `backend/src/routes/subscription.js:34` |

Quality tier is gated at `backend/src/routes/ai.js:985`. Credit costs at `backend/src/lib/quota.js` (`story: 1, image: 3, remix: 1`).

The plan **shape** is right and the plumbing is verified working (Stripe checkout, credit pack, portal, cancel → revert). What needs to change are the **quotas and the image model**, not the architecture.

---

## 2. Real unit costs — traced through the code

### Which models this app actually calls

Everything below is read out of the repo, not assumed. **There is no `gpt-5-mini` anywhere in this codebase** — the $0.25/$2.00 rates in the original estimate are for a model PlaidLibs does not use.

| Where | Model in the code | Rate (per 1M tok) | Source |
|---|---|---|---|
| Every `/api/ai/quip` task | `ft:gpt-4o-mini-2024-07-18:geoffmediallc:*` — **fine-tuned** | **$0.30 in / $1.20 out** | `backend/src/quips.js:3,12,21,30,39,48`; used at `routes/ai.js:166` (`model: quip.model`) |
| `/ai/story`, `/ai/smooth`, `/ai/score`, `/ai/remix`, `/ai/continue`, `/ai/vision`, `/ai/plaidchat` | `gpt-4o-mini` — base | $0.15 in / $0.60 out | `routes/ai.js:377, 453, 587, 888, 921` |
| `/ai/image` | `gpt-image-1.5` | $32.00 / 1M output tokens | `routes/ai.js:948` |
| moderation | omni-moderation | free | `lib/moderation.js` |

**The fine-tuned rate is exactly 2× base.** All six Quips are fine-tuned, and the Quip route handles the greeting, every setup reaction, the blank prompts, and every per-blank reaction — so the majority of calls in a session bill at the FT rate.

### A story is 22 model calls, not one — **$0.0055**

Traced from `frontend/src/pages/Dashboard/LibAte/index.jsx` and `components/QuipChat/index.jsx` through `routes/ai.js`:

| Task | × | Model | Tokens in / out | Cost |
|---|---|---|---|---|
| `greeting` | 1 | ft-4o-mini | 180 / 120 | $0.0002 |
| `react_to_setup_choice` | 4 | ft-4o-mini | 190 / 90 | $0.0007 |
| `request_blanks` | 1 | ft-4o-mini | 250 / 500 | $0.0007 |
| **`react_to_blank`** | **10** | ft-4o-mini | 220 / 90 | **$0.0017** |
| `suggest_for_me` ("Surprise Me") | ~3 | ft-4o-mini | 200 / 40 | $0.0003 |
| `submit_blank` | 10 | **no API call** | — | $0.0000 |
| `/ai/story` | 1 | gpt-4o-mini | 700 / 900 | $0.0006 |
| `/ai/smooth` | 1 | gpt-4o-mini | 1,300 / 900 | $0.0007 |
| `/ai/score` | 1 | gpt-4o-mini | 900 / 250 | $0.0003 |
| | | | **total** | **$0.0055** |

Three things worth knowing:

- **`react_to_blank` fires once per blank** (`LibAte/index.jsx:575`), and styles ask for 4–14 blanks (`frontend/src/lib/playData.js`). Ten reactions is the single biggest text line in a story.
- **`submit_blank` is free** — it short-circuits before OpenAI at `routes/ai.js:138` and just writes the row.
- **The story text runs on the base model, not the FT one.** `LibAte:362` and `QuipChat:448` both call `api.baseStory` → `/ai/story` → `gpt-4o-mini` (`ai.js:377`). The fine-tunes power the *personality*; the base model writes the prose.

$0.0055 is **2.75× the $0.002 estimate**, but stories are still only 20–35% of tier cost. They are not what breaks the plans.

> **Cheap win available:** the Quip system prompt (87–143 tokens) is re-sent on all 19 FT calls. Cached input is half price ($0.15/M) — worth roughly $0.0005/story once volume makes caching stick.

### Image — this is where the pitch breaks

Per 1024×1024 image, priced off output tokens (272 / 1,056 / 4,160 for low / medium / high):

| Model | low | medium | high |
|---|---|---|---|
| `gpt-image-1.5` *(what `ai.js:948` calls today)* | $0.0087 | **$0.0338** | **$0.1331** |
| `gpt-image-1` | $0.0109 | $0.0422 | $0.1664 |
| `gpt-image-1-mini` | $0.0022 | **$0.0084** | $0.0333 |

`routes/ai.js:985` gates quality by plan — free `low`, plaidwright `medium`, plaidmaster `high`. So the $0.006/image assumption is **4× low** at plaidwright and **22× low** at plaidmaster.

Every image also fires an extra base `gpt-4o-mini` call first: `safePanelBeats()` (`ai.js:911`) distils the story into a safe visual prompt — **+$0.0005** — plus ~$0.0055 for B2 storage, the thumbnail (`routes/images.js:59`) and egress. Delivered cost of a Plaidmaster image: **$0.137**.

### Everything else

| Unit | Cost | Basis |
|---|---|---|
| Quip Performance | $0.150 + $0.004 delivery | 3,000 chars @ ElevenLabs v3 $0.05/1K |
| 5-sec video | $0.250 + $0.020 delivery | Runway Gen-4 Turbo @ $0.05/s |
| Standard Read Aloud | $0.000 | device / browser TTS |
| Stripe | 2.9% + $0.30 (+0.7% if Stripe Billing) | subscription + one-time |

---

## 3. Scenario A — the plan as pitched

| | Free | Plaid $6.99 | Plaid+ $11.99 |
|---|---|---|---|
| Stories | 20 | 200 | 400 |
| Images | 4 (low) | 150 (medium) | 350 (high) |
| Videos | — | 1 | 5 |
| Quip Performances | — | 5 | 15 |
| Story cost | $0.11 | $1.09 | $2.18 |
| **Image cost** | $0.05 | **$5.66** | **$47.98** |
| Video cost | — | $0.27 | $1.35 |
| Performance cost | — | $0.77 | $2.31 |
| Stripe | — | $0.55 | $0.73 |
| Infra | $0.02 | $0.25 | $0.40 |
| **Worst case** | $0.18 burn | **$8.60** | **$54.96** |
| **Worst-case margin** | — | **−$1.61 (−23%)** | **−$42.97 (−358%)** |
| Typical @ 30% use | $0.12 burn | $3.14 → +$3.85 | $17.28 → **−$5.29** |

**Verdict:** Plaid at $6.99 loses money on a max user (the pitch said +$3.85; it is actually −$1.61). Plaid+ at $11.99 loses **$43 on a max user and still loses $5.29 on an *average* one**. The average-user safety net doesn't exist for Plaid+ — it is underwater at 30% utilisation, so it can't be rescued by "most people won't max it."

Single cause: **350 high-quality images**. Drop that one line and everything else works.

---

## 4. Scenario B — recommended plans ✅

Three levers, in order of impact:

1. **Switch the paid image path off `gpt-image-1.5 high`.** `gpt-image-1-mini medium` is $0.0084 — essentially the $0.006 the pitch assumed. Reserve `gpt-image-1.5 medium` ($0.0338) as the *top-tier* differentiator, and drop `high` entirely (or sell it per-credit).
2. **Cut image quotas.** 150/350 images per month is a quota nobody reaches and everybody prices you on. 60/150 is generous and defensible.
3. **Push video onto credits.** Video is $0.27 a clip — 4% of a $6.99 plan for one 5-second render. It has no business inside the entry tier.

| | **Free** $0 | **Plaidwright** $6.99 | **Plaidmaster** $14.99 |
|---|---|---|---|
| Stories / mo | 15 | 200 | 500 |
| Images / mo | 3 (`mini low`) | 60 (`mini medium`) | 150 (`1.5 medium`) |
| 5-s videos | — | credits only | 2 |
| Quip Performances | — | 3 | 10 |
| Read Aloud | ✅ unlimited | ✅ | ✅ |
| Quips | MacQuip + SoQuip | all 6 | all 6 |
| Exports | watermarked | no watermark, all remixes | + PDF / share, priority queue |
| Story cost | $0.08 | $1.09 | $2.73 |
| Image cost | $0.02 | $0.74 | $5.66 |
| Video cost | — | — | $0.54 |
| Performance cost | — | $0.46 | $1.54 |
| Stripe | — | $0.55 | $0.84 |
| Infra | $0.02 | $0.25 | $0.40 |
| **Worst-case cost** | **$0.12 burn** | **$3.10** | **$11.71** |
| **Worst-case margin** | — | **$3.89 (56%)** | **$3.28 (22%)** |
| **Typical (30%)** | $0.08 burn | $1.49 → **$5.50 (79%)** | $4.38 → **$10.61 (71%)** |

Both paid tiers are profitable **even against a pathological user**, which is the only test that matters — the average-user argument is a bonus, not a floor.

### Why $14.99, not $11.99, for the top tier

$11.99 with the Scenario-B quotas would clear only ~$0.28 worst-case (2%) — technically positive, but one provider price change or one heavier-than-modelled cohort erases it. $14.99 is also the price already coded and already live in Stripe, so keeping it means **zero migration** for existing subscribers. Changing it costs a price migration for no gain.

### Sensitivity — Plaidwright $6.99

| Utilisation | Cost | Margin |
|---|---|---|
| 10% | $1.03 | $5.96 (85%) |
| 25% | $1.38 | $5.61 (80%) |
| 50% | $1.95 | $5.04 (72%) |
| 75% | $2.53 | $4.46 (64%) |
| **100%** | **$3.10** | **$3.89 (56%)** |

The plan never goes negative. That is the property Scenario A lacks.

---

## 5. Credit packs

Repriced so that **the most expensive thing a credit can buy still clears margin**. New credit costs:

`story: 1 · image: 2 · Quip Performance: 6 · 5-s video: 10`

(today's `image: 3` over-charges for images and there is no perf/video cost at all — see `backend/src/lib/quota.js`)

Worst-case cost of one credit = **$0.0270** (the video path).

| Pack | Price | Worst-case cost | Margin | Floor price @ 40% target |
|---|---|---|---|---|
| 100 credits | $6.99 | $3.20 | $3.79 (54%) | $5.15 |
| 250 credits | $14.99 | $7.48 | $7.51 (50%) | $12.10 |
| 600 credits | $29.99 | $17.37 | $12.62 (42%) | $28.32 |

**The current $4.99 / 100-credit pack must go up.** At $4.99 with video on credits, worst case is $3.20 + $0.44 Stripe = $3.64 → 27% margin, and it undercuts the $6.99 subscription (100 credits for less than a month of Plaidwright kills the subscription upsell). $6.99 for 100 credits is the right anchor: same price as the sub, so the sub always looks better.

---

## 6. Free tier

Worst-case burn **$0.12 / user / month**.

| Funding | Free users covered |
|---|---|
| 1 Plaidwright sub @ typical use | 46 |
| 1 Plaidmaster sub @ typical use | 88 |

Applying a 30% safety factor: a **31:1 free-to-paid ratio is sustainable** on Plaidwright alone. At a realistic 3–5% conversion (20–33:1), the free tier is comfortably funded. It is not a risk — do not shrink it further for cost reasons.

The 5/week → 15/month change is roughly neutral in cost (21/mo → 15/mo) and simplifies the story: every tier becomes monthly, so `plans.limits.period` is always `month` and the weekly-rollover edge cases in `backend/src/lib/period.js` stop mattering.

---

## 7. What to change in the code

| # | Change | File |
|---|---|---|
| 1 | `STORY_CAP = { free: 15, plaidwright: 200, plaidmaster: 500 }` | `backend/src/lib/persist.js:325` |
| 2 | `IMAGE_CAP = { free: 3, plaidwright: 60, plaidmaster: 150 }` | `backend/src/lib/persist.js:326` |
| 3 | Same two caps in the SQL view | `backend/supabase/schema.sql:341,346` |
| 4 | Image model per tier: `mini` for free + plaidwright, `gpt-image-1.5` for plaidmaster; drop `high` | `backend/src/routes/ai.js:948,985` |
| 5 | `CREDIT_COST = { story: 1, image: 2, remix: 1, perf: 6, video: 10 }` | `backend/src/lib/quota.js` |
| 6 | Add `perf` and `video` as metered `usage_events.kind` values + caps | `quota.js`, `persist.js`, schema |
| 7 | Credit pack price → $6.99; add 250 / 600 packs + Stripe prices | `subscription.js:34`, `.env` |
| 8 | Free tier period `week` → `month` | `plans.limits`, `period.js` |
| 9 | Update the `PLANS` feature bullets to the Scenario-B table | `backend/src/routes/subscription.js:9-42` |
| 10 | Update the tier table in the README | `README.md:21` |

**Not yet built at all:** Quip Performance (ElevenLabs) and video (Runway). There is no ElevenLabs or Runway integration in the repo — both are new metered kinds, not just new quota rows.

---

## 8. Guardrails to ship alongside

- **Per-day sub-caps.** A monthly cap alone lets someone burn the whole quota in an hour and pin the queue. Cap at ~20% of the monthly figure per day.
- **Meter `/ai/plaidchat` and `/ai/vision`.** Both call `gpt-4o-mini` today and neither touches quota — an unmetered chat endpoint is an open tab.
- **Skip Stripe Billing's 0.7% if you can.** On Plaidwright that 0.7% is $0.05/mo — small, but it's 1.1% of gross margin for metering you already do yourself in `usage_events`.
- **Annual plans.** 2 months free (Plaidwright $69.99/yr, Plaidmaster $149.99/yr) cuts the $0.30 fixed Stripe fee from 12× to 1× — worth ~$3.30/yr/subscriber, which nearly pays for the discount's first month.
- **Turn on prompt caching for the Quip calls.** The FT system prompt is re-sent 19 times per story; cached input is half price. Small per story, real at volume.
- **Re-run the model quarterly.** Image pricing moved twice in the last year. `node docs/pricing-model.mjs` is the whole review.

---

## 9. Assumptions to challenge

| Assumption | Value | Risk if wrong |
|---|---|---|
| Story = 4 model calls | $0.0055 | Low — stories are 8–27% of cost, not the driver |
| ElevenLabs $0.05 / 1K chars | $0.15 / perf | **Medium** — tier-dependent; at scale it drops, on Creator it's higher. Verify against your actual contract before shipping performances. |
| Runway $0.05/s Gen-4 Turbo | $0.25 / clip | Medium — confirm current Gen-4 Turbo rate |
| Avg utilisation 30% | typical-case column | **Not load-bearing.** Scenario B is profitable at 100%. |
| Infra: $0.0055/image, $0.02/video | delivery | Low — B2 storage + egress, verify once real volume exists |

The one number worth verifying before launch is **ElevenLabs**, because Quip Performances are the second-largest line in both paid tiers.
