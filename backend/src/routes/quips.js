import { Router } from 'express';
import { supabaseAdmin } from '../supabase.js';
import { QUIPS } from '../quips.js';

const router = Router();

// Public catalogue of the Quips and which ones a Free plan can use, so the
// client can show locked Quips as locked *before* someone picks one instead of
// letting them hit a 402 afterwards.
// Never exposes system_prompt or fine_tune_id.
//
// The DB is the only authority on the free tier — it drifts from the schema.sql
// seed (SoQuip is free in production but not in the seed). So when the DB can't
// be read we do NOT guess: every Quip is reported free, the client locks
// nothing, and the real gate on createGame still does its job. Guessing wrong
// would lock a Quip the user has actually paid for.
const STATIC_FALLBACK = Object.entries(QUIPS).map(([id, q], i) => ({
  id,
  display_name: q.name,
  tagline: q.epithet,
  is_free_tier: true,
  sort_order: i + 1,
}));

router.get('/', async (_req, res) => {
  const db = supabaseAdmin();
  if (!db) return res.json({ data: STATIC_FALLBACK, source: 'static' });

  try {
    const { data, error } = await db
      .from('quips')
      .select('id, display_name, tagline, is_free_tier, sort_order')
      .eq('active', true)
      .order('sort_order');
    if (error) throw error;
    if (!data?.length) return res.json({ data: STATIC_FALLBACK, source: 'static' });
    return res.json({ data, source: 'db' });
  } catch (err) {
    // A metadata lookup must never block play — fall back to the static list.
    console.warn('[quips] falling back to static list:', err.message);
    return res.json({ data: STATIC_FALLBACK, source: 'static' });
  }
});

export default router;
