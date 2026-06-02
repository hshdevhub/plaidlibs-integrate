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
