/**
 * public.js — unauthenticated endpoints for the marketing site.
 * Top picks are served from Redis (warmed by the weekly rebuild) and fall back
 * to the top_picks table. The rebuild endpoint is guarded by a shared secret
 * and is what pg_cron (via pg_net) calls weekly.
 */
import { Router } from 'express';
import crypto from 'crypto';
import { supabaseAdmin } from '../supabase.js';
import { env, hasB2 } from '../env.js';
import { publicUrlFor } from '../b2.js';
import { optionalUser } from '../middleware/auth.js';
import { redisGetJSON } from '../lib/redis.js';
import { rebuildTopPicks, TOP_PICKS_CACHE_KEY } from '../lib/scoring.js';
import {
  incrementStoryView, getContributionLeaderboard, getPublicStory, listPublicImages, likedStoryIds,
} from '../lib/persist.js';

const router = Router();

// A stable per-viewer key: the logged-in user when available, else a hash of
// client IP + user-agent (so reloads / repeat anonymous visits dedupe).
const viewerKeyFor = (req) => {
  if (req.user?.id) return `u:${req.user.id}`;
  const ip = (req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || '').trim();
  const ua = req.headers['user-agent'] || '';
  return 'ip:' + crypto.createHash('sha256').update(`${ip}|${ua}`).digest('hex').slice(0, 32);
};

// ─── GET /api/public/top-picks ───────────────────────────────────────
router.get('/top-picks', async (_req, res) => {
  try {
    // Hot path: Redis.
    const cached = await redisGetJSON(TOP_PICKS_CACHE_KEY);
    if (cached) return res.json({ data: cached, source: 'cache' });

    // Fallback: read the table and shape the same payload.
    const sb = supabaseAdmin();
    if (!sb) return res.json({ data: { picks: [], built_at: null }, source: 'none' });
    const { data, error } = await sb
      .from('top_picks')
      .select('*')
      .eq('window_key', 'last_30d')
      .order('rank', { ascending: true });
    if (error) throw error;
    const picks = (data || []).map((r) => ({
      story_id: r.story_id,
      rank: r.rank,
      title: r.title,
      excerpt: r.excerpt,
      author_name: r.author_name,
      score: r.score,
      like_count: r.like_count,
      view_count: r.view_count,
      cover_url: r.cover_b2_key && hasB2() ? publicUrlFor(r.cover_b2_key) : null,
    }));
    res.json({ data: { window: 'last_30d', built_at: picks[0] ? data[0].built_at : null, picks }, source: 'db' });
  } catch (err) {
    // Public marketing path: never break the page — degrade to empty.
    console.warn('[public] top-picks fallback failed:', err.message);
    res.json({ data: { window: 'last_30d', built_at: null, picks: [] }, source: 'error' });
  }
});

// ─── GET /api/public/leaderboard ─────────────────────────────────────
router.get('/leaderboard', async (req, res) => {
  try {
    const limit = Math.min(50, Number(req.query.limit) || 20);
    const rows = await getContributionLeaderboard(limit);
    res.json({ data: rows });
  } catch (err) {
    console.warn('[public] leaderboard fallback failed:', err.message);
    res.json({ data: [] });
  }
});

// ─── GET /api/public/stories/:id  (full story for "Read More") ───────
// optionalUser: when a valid token is sent, we also return liked_by_me.
router.get('/stories/:id', optionalUser, async (req, res) => {
  try {
    const story = await getPublicStory(req.params.id);
    if (!story) return res.status(404).json({ error: 'Story not found or not public' });
    const cover = (story.plaidmaggen_images || []).slice(-1)[0]?.b2_key || null;
    let likedByMe = false;
    if (req.user?.id) {
      const liked = await likedStoryIds(req.user.id, [story.id]);
      likedByMe = liked.has(story.id);
    }
    res.json({
      data: {
        id: story.id,
        title: story.title,
        body: story.smoothed_text || story.assembled_html || '',
        author_name: story.profiles?.display_name || story.profiles?.email?.split('@')[0] || 'Anonymous',
        word_count: story.word_count,
        like_count: story.like_count ?? 0,
        view_count: story.view_count ?? 0,
        liked_by_me: likedByMe,
        created_at: story.created_at,
        cover_url: cover && hasB2() ? publicUrlFor(cover) : null,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/public/top-images  (gallery) ───────────────────────────
router.get('/top-images', async (req, res) => {
  try {
    const limit = Math.min(24, Number(req.query.limit) || 12);
    const imgs = await listPublicImages({ limit });
    const data = imgs.map((img) => ({
      id: img.id,
      prompt: img.prompt,
      caption: img.caption,
      like_count: img.like_count ?? 0,
      view_count: img.view_count ?? 0,
      public_url: img.b2_key && hasB2() ? publicUrlFor(img.b2_key) : null,
    }));
    res.json({ data });
  } catch (err) {
    console.warn('[public] top-images fallback failed:', err.message);
    res.json({ data: [] });
  }
});

// ─── POST /api/public/stories/:id/view ───────────────────────────────
// optionalUser so a logged-in viewer dedupes by user id (else hashed IP+UA).
router.post('/stories/:id/view', optionalUser, async (req, res) => {
  try {
    const out = await incrementStoryView(req.params.id, viewerKeyFor(req), env.VIEW_DEDUP_HOURS);
    res.json({ data: out });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/public/top-picks/rebuild  (secret-guarded) ────────────
// Called weekly by pg_cron+pg_net, or manually for testing.
router.post('/top-picks/rebuild', async (req, res) => {
  if (!env.TOPPICKS_REBUILD_SECRET) {
    return res.status(503).json({ error: 'Rebuild secret not configured' });
  }
  if (req.get('x-rebuild-secret') !== env.TOPPICKS_REBUILD_SECRET) {
    return res.status(401).json({ error: 'Invalid rebuild secret' });
  }
  try {
    const summary = await rebuildTopPicks();
    res.json({ data: { ok: true, ...summary } });
  } catch (err) {
    console.error('[public] rebuild failed:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
