import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { env, hasOpenAI, hasSupabase, hasB2, stripeReadiness } from './env.js';
import aiRoutes from './routes/ai.js';
import storyRoutes from './routes/stories.js';
import imageRoutes from './routes/images.js';
import subscriptionRoutes, { webhookHandler } from './routes/subscription.js';
import authRoutes from './routes/auth.js';
import meRoutes from './routes/me.js';
import libraryRoutes from './routes/library.js';
import gameRoutes from './routes/games.js';
import quipRoutes from './routes/quips.js';
import publicRoutes from './routes/public.js';
import { checkSchema, getSchemaState, logSchemaState } from './lib/schemaCheck.js';
import { hasRedis } from './env.js';

const app = express();

app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((s) => s.trim()), credentials: true }));

// Stripe webhook needs the raw body — mount before express.json().
app.post(
  '/api/subscription/webhook',
  express.raw({ type: 'application/json' }),
  webhookHandler
);

app.use(express.json({ limit: '20mb' }));
app.use(morgan('dev'));

app.get('/health', async (_req, res) => {
  // Re-probe the schema if we haven't yet confirmed it's applied, so this endpoint
  // reflects the live state after the user runs the SQL.
  let schema = getSchemaState();
  if (hasSupabase() && !schema.applied) {
    schema = await checkSchema();
  }
  res.json({
    ok: true,
    openai: hasOpenAI(),
    supabase: hasSupabase(),
    b2: hasB2(),
    stripe: stripeReadiness(),
    schema,
    time: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/me', meRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/quips', quipRoutes);
app.use('/api/library', libraryRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/public', publicRoutes);

app.use((err, _req, res, _next) => {
  console.error('[error]', err);
  res.status(500).json({ error: err.message || 'Internal error' });
});

app.listen(env.PORT, async () => {
  console.log(`[plaidlibs-backend] listening on http://localhost:${env.PORT}`);
  console.log(`  openai:   ${hasOpenAI() ? 'OK' : 'NOT CONFIGURED'}`);
  console.log(`  supabase: ${hasSupabase() ? 'OK' : 'NOT CONFIGURED'}`);
  console.log(`  b2:       ${hasB2() ? 'OK' : 'NOT CONFIGURED'}`);
  const stripe = stripeReadiness();
  console.log(
    `  stripe:   ${stripe.ready ? `OK (${stripe.mode} mode)` : `INCOMPLETE — missing ${stripe.missing.join(', ')}`}`
  );
  console.log(`  redis:    ${hasRedis() ? 'OK' : 'NOT CONFIGURED'}`);
  if (hasSupabase()) {
    const state = await checkSchema();
    logSchemaState(state);
  } else {
    console.warn('  schema:   skipped (supabase not configured)');
  }
});
