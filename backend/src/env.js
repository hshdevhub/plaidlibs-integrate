// Env resolution has to work in two runtimes:
//   - Node (local dev / any Node host): values come from .env via dotenv.
//   - Cloudflare Workers: vars and secrets are exposed on process.env by
//     `nodejs_compat`, but only once the isolate is running — so every value
//     below is a *getter*. Reading eagerly at module scope would snapshot
//     empty strings and make every integration look unconfigured.

const isWorkers =
  typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers';

if (!isWorkers) {
  await import('dotenv/config');
}

const warned = new Set();
const required = (name) => {
  const val = process.env[name];
  if (val === undefined || val === '') {
    if (!warned.has(name)) {
      warned.add(name);
      console.warn(`[env] ${name} is not set — endpoints depending on it will return 503.`);
    }
    return '';
  }
  return val;
};

const str = (name, fallback = '') => process.env[name] || fallback;
const num = (name, fallback) => Number(process.env[name] || fallback);

export const env = {
  get PORT() { return num('PORT', 8080); },
  get CORS_ORIGIN() { return str('CORS_ORIGIN', 'http://localhost:5173'); },
  get OPENAI_API_KEY() { return required('OPENAI_API_KEY'); },
  get SUPABASE_URL() { return required('SUPABASE_URL'); },
  get SUPABASE_ANON_KEY() { return required('SUPABASE_ANON_KEY'); },
  get SUPABASE_SERVICE_ROLE_KEY() { return required('SUPABASE_SERVICE_ROLE_KEY'); },
  get B2_ENDPOINT() { return str('B2_ENDPOINT'); },
  get B2_REGION() { return str('B2_REGION', 'us-west-002'); },
  get B2_ACCESS_KEY_ID() { return str('B2_ACCESS_KEY_ID'); },
  get B2_SECRET_ACCESS_KEY() { return str('B2_SECRET_ACCESS_KEY'); },
  get B2_BUCKET() { return str('B2_BUCKET', 'plaidlibs-images'); },
  get B2_PUBLIC_URL() { return str('B2_PUBLIC_URL'); },
  get STRIPE_SECRET_KEY() { return str('STRIPE_SECRET_KEY'); },
  get STRIPE_WEBHOOK_SECRET() { return str('STRIPE_WEBHOOK_SECRET'); },
  get STRIPE_PRICE_PLAIDWRIGHT() { return str('STRIPE_PRICE_PLAIDWRIGHT'); },
  get STRIPE_PRICE_PLAIDMASTER() { return str('STRIPE_PRICE_PLAIDMASTER'); },
  get STRIPE_PRICE_CREDIT_PACK_100() { return str('STRIPE_PRICE_CREDIT_PACK_100'); },
  get STRIPE_SUCCESS_URL() {
    return str('STRIPE_SUCCESS_URL', 'http://localhost:5173/dashboard/subscription?status=success');
  },
  get STRIPE_CANCEL_URL() {
    return str('STRIPE_CANCEL_URL', 'http://localhost:5173/dashboard/subscription?status=cancelled');
  },
  // Upstash Redis (REST) — caches the public top-picks payload.
  get UPSTASH_REDIS_REST_URL() { return str('UPSTASH_REDIS_REST_URL'); },
  get UPSTASH_REDIS_REST_TOKEN() { return str('UPSTASH_REDIS_REST_TOKEN'); },
  // Shared secret guarding POST /api/public/top-picks/rebuild (pg_cron + admin).
  get TOPPICKS_REBUILD_SECRET() { return str('TOPPICKS_REBUILD_SECRET'); },
  // How many stories to surface and the recency window (days) for "best picks".
  get TOPPICKS_LIMIT() { return num('TOPPICKS_LIMIT', 15); },
  get TOPPICKS_WINDOW_DAYS() { return num('TOPPICKS_WINDOW_DAYS', 30); },
  // Dedup window (hours) for unique view counting.
  get VIEW_DEDUP_HOURS() { return num('VIEW_DEDUP_HOURS', 2); },
  // Cap how many candidates get AI-judged per rebuild (cost guardrail).
  get TOPPICKS_AI_CANDIDATES() { return num('TOPPICKS_AI_CANDIDATES', 50); },
};

const looksReal = (v, ...badSubstrings) =>
  Boolean(v) && !badSubstrings.some((s) => v.toLowerCase().includes(s));

export const hasOpenAI = () => looksReal(env.OPENAI_API_KEY, 'sk-...');
export const hasSupabase = () =>
  looksReal(env.SUPABASE_URL, 'your-project') &&
  looksReal(env.SUPABASE_SERVICE_ROLE_KEY, 'eyjhbgcioi...');
export const hasB2 = () =>
  Boolean(env.B2_ENDPOINT && env.B2_ACCESS_KEY_ID && env.B2_SECRET_ACCESS_KEY && env.B2_BUCKET);
export const hasStripe = () => Boolean(env.STRIPE_SECRET_KEY);
export const hasRedis = () =>
  Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN);
