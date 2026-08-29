/**
 * redis.js — minimal Upstash Redis REST client (no extra dependency).
 *
 * Upstash exposes a REST endpoint that accepts a Redis command as a JSON array
 * and returns { result }. We use it to cache the public top-picks payload so the
 * public API never hits Postgres/OpenAI on the hot path. All helpers fail soft:
 * if Redis isn't configured or errors, they return null and callers fall back
 * to the database.
 */
import { env, hasRedis } from '../env.js';

async function command(args) {
  if (!hasRedis()) return null;
  try {
    const res = await fetch(env.UPSTASH_REDIS_REST_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(args),
    });
    if (!res.ok) {
      console.warn('[redis] command failed:', res.status, await res.text().catch(() => ''));
      return null;
    }
    const json = await res.json();
    return json.result ?? null;
  } catch (err) {
    console.warn('[redis] command error:', err.message);
    return null;
  }
}

// Get a JSON value (returns parsed object/array, or null).
export async function redisGetJSON(key) {
  const raw = await command(['GET', key]);
  if (raw == null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// Set a JSON value with an optional TTL (seconds).
export async function redisSetJSON(key, value, ttlSeconds) {
  const args = ['SET', key, JSON.stringify(value)];
  if (ttlSeconds) args.push('EX', String(ttlSeconds));
  return command(args);
}

export { hasRedis };
