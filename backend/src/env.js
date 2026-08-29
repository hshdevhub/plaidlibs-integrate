import 'dotenv/config';

const required = (name, fallback) => {
  const val = process.env[name] ?? fallback;
  if (val === undefined || val === '') {
    console.warn(`[env] ${name} is not set — endpoints depending on it will return 503.`);
    return '';
  }
  return val;
};

export const env = {
  PORT: Number(process.env.PORT || 8080),
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
  OPENAI_API_KEY: required('OPENAI_API_KEY'),
  SUPABASE_URL: required('SUPABASE_URL'),
  SUPABASE_ANON_KEY: required('SUPABASE_ANON_KEY'),
  SUPABASE_SERVICE_ROLE_KEY: required('SUPABASE_SERVICE_ROLE_KEY'),
  B2_ENDPOINT: process.env.B2_ENDPOINT || '',
  B2_REGION: process.env.B2_REGION || 'us-west-002',
  B2_ACCESS_KEY_ID: process.env.B2_ACCESS_KEY_ID || '',
  B2_SECRET_ACCESS_KEY: process.env.B2_SECRET_ACCESS_KEY || '',
  B2_BUCKET: process.env.B2_BUCKET || 'plaidlibs-images',
  B2_PUBLIC_URL: process.env.B2_PUBLIC_URL || '',
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || '',
  STRIPE_PRICE_PLAIDWRIGHT: process.env.STRIPE_PRICE_PLAIDWRIGHT || '',
  STRIPE_PRICE_PLAIDMASTER: process.env.STRIPE_PRICE_PLAIDMASTER || '',
  STRIPE_PRICE_CREDIT_PACK_100: process.env.STRIPE_PRICE_CREDIT_PACK_100 || '',
  STRIPE_SUCCESS_URL:
    process.env.STRIPE_SUCCESS_URL || 'http://localhost:5173/dashboard/subscription?status=success',
  STRIPE_CANCEL_URL:
    process.env.STRIPE_CANCEL_URL || 'http://localhost:5173/dashboard/subscription?status=cancelled',
  // Upstash Redis (REST) — caches the public top-picks payload.
  UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL || '',
  UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN || '',
  // Shared secret guarding POST /api/public/top-picks/rebuild (pg_cron + admin).
  TOPPICKS_REBUILD_SECRET: process.env.TOPPICKS_REBUILD_SECRET || '',
  // How many stories to surface and the recency window (days) for "best picks".
  TOPPICKS_LIMIT: Number(process.env.TOPPICKS_LIMIT || 15),
  TOPPICKS_WINDOW_DAYS: Number(process.env.TOPPICKS_WINDOW_DAYS || 30),
  // Dedup window (hours) for unique view counting.
  VIEW_DEDUP_HOURS: Number(process.env.VIEW_DEDUP_HOURS || 2),
  // Cap how many candidates get AI-judged per rebuild (cost guardrail).
  TOPPICKS_AI_CANDIDATES: Number(process.env.TOPPICKS_AI_CANDIDATES || 50),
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
