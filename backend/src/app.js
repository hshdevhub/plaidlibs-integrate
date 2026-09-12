import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { env, hasOpenAI, hasSupabase, hasB2, hasRedis, stripeReadiness } from './env.js';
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

const isWorkers =
  typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers';

// The app is built here and started by an entry point: src/server.js under Node,
// worker/index.js on Cloudflare Workers. Nothing in this file may bind a port or
// touch the filesystem, so both runtimes can share it.
export function createApp() {
  const app = express();

  app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((s) => s.trim()), credentials: true }));

  // Stripe webhook needs the raw body — mount before express.json().
  app.post(
    '/api/subscription/webhook',
    express.raw({ type: 'application/json' }),
    webhookHandler
  );

  app.use(express.json({ limit: '20mb' }));
  // morgan compiles its format string with `new Function`, which workerd blocks
  // ("Code generation from strings disallowed") and which stalls the response.
  // Workers requests are logged by the observability config instead.
  if (!isWorkers) app.use(morgan('dev'));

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

  return app;
}

export async function logStartup() {
  console.log(`  openai:   ${hasOpenAI() ? 'OK' : 'NOT CONFIGURED'}`);
  console.log(`  supabase: ${hasSupabase() ? 'OK' : 'NOT CONFIGURED'}`);
  console.log(`  b2:       ${hasB2() ? 'OK' : 'NOT CONFIGURED'}`);
  const stripe = stripeReadiness();
  console.log(
    `  stripe:   ${stripe.ready ? `OK (${stripe.mode} mode)` : `INCOMPLETE — missing ${stripe.missing.join(', ')}`}`
  );
  console.log(`  redis:    ${hasRedis() ? 'OK' : 'NOT CONFIGURED'}`);
  if (hasSupabase()) {
    logSchemaState(await checkSchema());
  } else {
    console.warn('  schema:   skipped (supabase not configured)');
  }
}
