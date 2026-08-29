#!/usr/bin/env node
/**
 * PlaidLibs unit-economics model  —  docs/pricing-model.mjs
 * Every number is an input at the top; nothing downstream is hard-coded.
 * Run:  node docs/pricing-model.mjs
 */

// ─── 1. Provider rates (USD) ─────────────────────────────────────────
// OpenAI text, per 1M tokens. "ft" = fine-tuned inference, which bills at 2x
// base. The six Quips are ft:gpt-4o-mini-* (backend/src/quips.js), so every
// Quip call is FT-priced — this is the single most-missed line in the model.
const RATE = {
  ft4omini:   { in: 0.30, out: 1.20 },
  base4omini: { in: 0.15, out: 0.60 },
  gpt5mini:   { in: 0.25, out: 2.00 },
};
// OpenAI image, per 1M output tokens + tokens per 1024x1024 image by quality.
const IMG_RATE   = { 'gpt-image-1.5': 32.00, 'gpt-image-1': 40.00, 'gpt-image-1-mini': 8.00 };
const IMG_TOKENS = { low: 272, medium: 1056, high: 4160 };

const ELEVENLABS_PER_1K_CHARS = 0.05;   // v3 Conversational
const RUNWAY_PER_SEC          = 0.05;   // Gen-4 Turbo
const PERF_CHARS              = 3000;   // avg Quip Performance script
const VIDEO_SECS              = 5;

const tok = (m, tin, tout) => (tin * RATE[m].in + tout * RATE[m].out) / 1e6;
const img = (model, q) => (IMG_TOKENS[q] * IMG_RATE[model]) / 1e6;

// ─── 2. Unit costs ───────────────────────────────────────────────────
// One completed story is a whole CALL GRAPH, traced through the real code:
//   LibAte/index.jsx + QuipChat/index.jsx  ->  routes/ai.js
// Every /api/ai/quip task runs on the QUIP'S FINE-TUNED MODEL (ai.js:166 `model: quip.model`)
// -> ft:gpt-4o-mini-* (quips.js), which bills at 2x base.
// The story text itself is BASE gpt-4o-mini via /ai/story (ai.js:377), not the FT model.
// `submit_blank` short-circuits before OpenAI (ai.js:138) - it costs nothing.
// Quip system prompts are small: 347-571 chars (~87-143 tokens), measured from quips.js.
const STORY_CALLS = [
  // task                     n   model         in   out
  ['greeting            (FT)', 1, 'ft4omini',  180, 120],
  ['react_to_setup_choice(FT)',4, 'ft4omini',  190,  90],  // style, genre, absurdity, size
  ['request_blanks      (FT)', 1, 'ft4omini',  250, 500],  // returns 8-14 blank prompts
  ['react_to_blank      (FT)',10, 'ft4omini',  220,  90],  // ONE PER BLANK - the hidden cost
  ['suggest_for_me      (FT)', 3, 'ft4omini',  200,  40],  // "Surprise Me", ~3 of 10 blanks
  ['submit_blank  (no API call)',10,null,        0,   0],  // ai.js:138 short-circuit
  ['/ai/story          (base)',1, 'base4omini',700, 900],
  ['/ai/smooth         (base)',1, 'base4omini',1300,900],
  ['/ai/score          (base)',1, 'base4omini',900, 250],
];
const callCost = (c) => (c[2] ? c[1] * tok(c[2], c[3], c[4]) : 0);
const STORY_COST = STORY_CALLS.reduce((s, c) => s + callCost(c), 0);

// Each image ALSO fires a base gpt-4o-mini call: safePanelBeats() (ai.js:911) distills
// the story into a safe visual prompt before the image model is touched.
const IMAGE_PREP = tok('base4omini', 1900, 300);

const PERF_COST  = (PERF_CHARS / 1000) * ELEVENLABS_PER_1K_CHARS;
const VIDEO_COST = VIDEO_SECS * RUNWAY_PER_SEC;
const READ_ALOUD = 0;                                    // device / browser TTS

// Delivery: B2 storage + egress + Supabase rows + compute, per unit.
const INFRA = { story: 0.0002, image: 0.0035, video: 0.0200, perf: 0.0040 };

// ─── 3. Payments ─────────────────────────────────────────────────────
const stripeFee = (rev, useBilling) => rev * (0.029 + (useBilling ? 0.007 : 0)) + 0.30;

// ─── 4. Helpers ──────────────────────────────────────────────────────
const m2 = (n) => '$' + n.toFixed(2);
const m4 = (n) => '$' + n.toFixed(4);
const pc = (n) => (n * 100).toFixed(0) + '%';
const bar = (c = '─') => c.repeat(74);

function evaluate(p) {
  const imgUnit = img(p.image.model, p.image.quality);
  const lines = [
    ['Stories',           p.q.stories, STORY_COST + INFRA.story],
    [`Images (${p.image.model.replace('gpt-image-', 'gi-')} ${p.image.quality})`,
                          p.q.images,  imgUnit + IMAGE_PREP + INFRA.image],
    ['Videos (5s)',       p.q.videos,  VIDEO_COST + INFRA.video],
    ['Quip Performances', p.q.perfs,   PERF_COST + INFRA.perf],
  ];
  const ai    = lines.reduce((s, [, n, u]) => s + n * u, 0);
  const fee   = p.price > 0 ? stripeFee(p.price, p.stripeBilling) : 0;
  const worst = ai + fee + p.fixed;
  const typ   = ai * p.util + fee + p.fixed;
  return { lines, imgUnit, ai, fee, worst, typ,
           wm: p.price - worst, tm: p.price - typ };
}

function report(p) {
  const r = evaluate(p);
  console.log(`\n${bar('═')}\n ${p.name}  —  ${m2(p.price)}/mo   [slug: ${p.slug}]\n${bar('═')}`);
  console.log('  item                          qty    unit cost     line cost');
  for (const [label, n, u] of r.lines) {
    if (!n) continue;
    console.log(`  ${label.padEnd(28)}${String(n).padStart(4)}   ${m4(u).padStart(10)}   ${m2(n * u).padStart(10)}`);
  }
  console.log(`  ${bar()}`);
  console.log(`  ${'AI + delivery @ 100% of quota'.padEnd(47)}${m2(r.ai).padStart(10)}`);
  console.log(`  ${('Stripe 2.9% + $0.30' + (p.stripeBilling ? ' + 0.7% Billing' : '')).padEnd(47)}${m2(r.fee).padStart(10)}`);
  console.log(`  ${'Fixed infra allowance'.padEnd(47)}${m2(p.fixed).padStart(10)}`);
  console.log(`  ${bar()}`);
  const marg = (v) => (p.price > 0 ? `margin ${m2(v).padStart(8)} (${pc(v / p.price).padStart(5)})` : `burn ${m2(-v)}/user/mo`);
  console.log(`  WORST CASE  — 100% of every quota      ${m2(r.worst).padStart(10)}   ${marg(r.wm)}`);
  console.log(`  TYPICAL     — ${pc(p.util)} utilisation           ${m2(r.typ).padStart(10)}   ${marg(r.tm)}`);
  return r;
}

// ─── 5. Scenarios ────────────────────────────────────────────────────
const SCENARIOS = {
  'A — AS PITCHED (gpt-image-1.5, quality gated by tier per ai.js:985)': [
    { name: 'Free', slug: 'free', price: 0, image: { model: 'gpt-image-1.5', quality: 'low' },
      q: { stories: 20, images: 4, videos: 0, perfs: 0 }, stripeBilling: false, fixed: 0.02, util: 0.60 },
    { name: 'Plaid', slug: 'plaidwright', price: 6.99, image: { model: 'gpt-image-1.5', quality: 'medium' },
      q: { stories: 200, images: 150, videos: 1, perfs: 5 }, stripeBilling: true, fixed: 0.25, util: 0.30 },
    { name: 'Plaid+', slug: 'plaidmaster', price: 11.99, image: { model: 'gpt-image-1.5', quality: 'high' },
      q: { stories: 400, images: 350, videos: 5, perfs: 15 }, stripeBilling: true, fixed: 0.40, util: 0.30 },
  ],
  'B — RECOMMENDED (cheaper image model, tighter image + perf quotas, higher top tier)': [
    { name: 'Free', slug: 'free', price: 0, image: { model: 'gpt-image-1-mini', quality: 'low' },
      q: { stories: 15, images: 3, videos: 0, perfs: 0 }, stripeBilling: false, fixed: 0.02, util: 0.60 },
    { name: 'Plaidwright', slug: 'plaidwright', price: 6.99, image: { model: 'gpt-image-1-mini', quality: 'medium' },
      q: { stories: 200, images: 60, videos: 0, perfs: 3 }, stripeBilling: true, fixed: 0.25, util: 0.30 },
    { name: 'Plaidmaster', slug: 'plaidmaster', price: 14.99, image: { model: 'gpt-image-1.5', quality: 'medium' },
      q: { stories: 500, images: 150, videos: 2, perfs: 10 }, stripeBilling: true, fixed: 0.40, util: 0.30 },
  ],
};

console.log(`${bar('═')}\n PlaidLibs unit economics\n${bar('═')}`);
console.log(`\n Story (22 model calls: 19 fine-tuned + 3 base) = ${m4(STORY_COST)}`);
for (const c of STORY_CALLS)
  console.log(`   ${c[0].padEnd(28)} x${String(c[1]).padStart(2)}  ${String(c[2]||'-').padEnd(11)} ${String(c[3]).padStart(5)} in /${String(c[4]).padStart(5)} out   ${m4(callCost(c))}`);
const ftCalls = STORY_CALLS.filter(c=>c[2]==='ft4omini').reduce((s,c)=>s+c[1],0);
console.log(`   ${'-> '+ftCalls+' fine-tuned calls + 3 base calls per completed story'}`);
console.log('\n Image, 1024x1024, per quality:');
console.log('   model              low        medium     high');
for (const model of Object.keys(IMG_RATE))
  console.log(`   ${model.padEnd(18)} ${m4(img(model,'low'))}    ${m4(img(model,'medium'))}    ${m4(img(model,'high'))}`);
console.log(`\n Quip Performance (${PERF_CHARS} chars) = ${m4(PERF_COST)}   |   5s video = ${m4(VIDEO_COST)}   |   Read Aloud = ${m4(READ_ALOUD)}`);

const out = {};
for (const [title, plans] of Object.entries(SCENARIOS)) {
  console.log(`\n\n${bar('█')}\n SCENARIO ${title}\n${bar('█')}`);
  out[title] = plans.map((p) => ({ p, r: report(p) }));
}

// ─── 6. Credit pack, priced off the worst credit ─────────────────────
// Credit costs charged in-app (backend/src/lib/quota.js CREDIT_COST):
const CREDIT_COST = { story: 1, image: 2, perf: 6, video: 10 };
const worstImage  = img('gpt-image-1.5', 'medium') + INFRA.image;
const perCredit = Math.max(
  (STORY_COST + INFRA.story) / CREDIT_COST.story,
  worstImage / CREDIT_COST.image,
  (PERF_COST + INFRA.perf) / CREDIT_COST.perf,
  (VIDEO_COST + INFRA.video) / CREDIT_COST.video,
);
console.log(`\n\n${bar('█')}\n CREDIT PACKS   (1 story = ${CREDIT_COST.story} cr, image = ${CREDIT_COST.image}, performance = ${CREDIT_COST.perf}, 5s video = ${CREDIT_COST.video})\n${bar('█')}`);
console.log(` Worst-case cost of one credit (video path) = ${m4(perCredit)}`);
console.log('  pack        price     worst cost    margin        floor price');
for (const [n, price] of [[100, 6.99], [250, 14.99], [600, 29.99]]) {
  const cost  = n * perCredit + stripeFee(price, false);
  const floor = (n * perCredit + 0.30) / (1 - 0.029) / 0.6;   // 40% target margin
  console.log(`  ${String(n).padStart(4)} cr   ${m2(price).padStart(8)}   ${m2(cost).padStart(10)}   ${m2(price - cost).padStart(7)} (${pc((price - cost) / price).padStart(4)})   ${m2(floor).padStart(8)}`);
}

// ─── 7. Free-tier funding ratio ──────────────────────────────────────
console.log(`\n\n${bar('█')}\n FREE-TIER FUNDING (Scenario B)\n${bar('█')}`);
const B = out[Object.keys(SCENARIOS)[1]];
const freeBurn = B[0].r.worst;
console.log(` Free worst-case burn: ${m2(freeBurn)}/user/mo`);
for (const { p, r } of B.slice(1))
  console.log(`  one ${p.name} sub at typical use funds ${(r.tm / freeBurn).toFixed(0).padStart(3)} free users  →  safe free:paid ratio ≈ ${Math.floor(r.tm / freeBurn * 0.7)}:1`);

// ─── 8. Sensitivity: what breaks Scenario B ──────────────────────────
console.log(`\n\n${bar('█')}\n SENSITIVITY — Plaidwright @ $6.99, worst-case margin vs. utilisation\n${bar('█')}`);
const pw = SCENARIOS[Object.keys(SCENARIOS)[1]][1];
console.log('  utilisation   cost      margin');
for (const u of [0.1, 0.25, 0.5, 0.75, 1.0]) {
  const r = evaluate({ ...pw, util: u });
  console.log(`  ${pc(u).padStart(9)}   ${m2(r.typ).padStart(7)}   ${m2(r.tm).padStart(7)} (${pc(r.tm / pw.price).padStart(5)})`);
}
