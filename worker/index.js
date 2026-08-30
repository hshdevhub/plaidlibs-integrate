// Cloudflare Workers entry point for dev.plaidlibs.com.
//
// The Express app is reused as-is: `httpServerHandler` bridges workerd to the
// node:http server that app.listen() creates. Static assets (the built Vite SPA)
// are served by the assets binding; only the patterns listed under
// `run_worker_first` in wrangler.jsonc ever reach this Worker.
import { env as cfEnv } from 'cloudflare:workers';
import { httpServerHandler } from 'cloudflare:node';
import { createApp } from '../backend/src/app.js';

// lib/thumbnail.js picks this up. It can't import `cloudflare:workers` itself,
// since the same module has to load under plain Node for local dev.
globalThis.__CF_IMAGES__ = cfEnv.IMAGES ?? null;

// Loopback port only — workerd routes to it internally, nothing is exposed.
const PORT = 8787;

createApp().listen(PORT);

export default httpServerHandler({ port: PORT });
