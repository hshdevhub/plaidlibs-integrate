// Builds the JSON payload for `wrangler secret bulk` from backend/.env, so the
// dev Worker gets the same integration keys without fifteen interactive prompts.
// Non-secret config (CORS_ORIGIN, Stripe redirect URLs) stays in wrangler.jsonc.
import { readFileSync, writeFileSync } from 'node:fs';

const KEYS = [
  'OPENAI_API_KEY',
  'SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY',
  'B2_ENDPOINT', 'B2_REGION', 'B2_ACCESS_KEY_ID', 'B2_SECRET_ACCESS_KEY',
  'B2_BUCKET', 'B2_PUBLIC_URL',
  'STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET',
  'STRIPE_PRICE_PLAIDWRIGHT', 'STRIPE_PRICE_PLAIDMASTER', 'STRIPE_PRICE_CREDIT_PACK_100',
  'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN', 'TOPPICKS_REBUILD_SECRET',
];

const src = process.argv[2] || 'backend/.env';
const out = process.argv[3] || '.cf-secrets.json';

const env = Object.fromEntries(
  readFileSync(src, 'utf8')
    .split('\n')
    .filter((l) => l.trim() && !l.trim().startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    })
);

const payload = {};
const missing = [];
for (const k of KEYS) {
  if (env[k]) payload[k] = env[k];
  else missing.push(k);
}

writeFileSync(out, JSON.stringify(payload, null, 2));
console.log(`wrote ${out} with ${Object.keys(payload).length} secrets`);
if (missing.length) console.log(`skipped (not set in ${src}): ${missing.join(', ')}`);
console.log(`\nnext: npx wrangler secret bulk ${out} && rm ${out}`);
