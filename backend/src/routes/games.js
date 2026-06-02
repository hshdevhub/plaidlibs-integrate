import { Router } from 'express';
import { requireUser } from '../middleware/auth.js';
import { createGame, getGame, updateGame, isQuipFree } from '../lib/persist.js';
import { supabaseAdmin } from '../supabase.js';
import { getQuip } from '../quips.js';

const router = Router();
router.use(requireUser);

const ALLOWED_MODES = new Set([
  'libate', 'surprise', 'create_direct', 'create_storyline', 'plaidpic', 'plaidchat',
]);
const ALLOWED_AGES = new Set(['kids', 'teen', 'adult']);

router.post('/', async (req, res) => {
  const body = req.body || {};
  if (!ALLOWED_MODES.has(body.mode)) return res.status(400).json({ error: 'invalid_mode' });

  const quip = getQuip(body.quip_id);
  if (!quip) return res.status(400).json({ error: 'invalid_quip' });

  // Free-tier Quip gate (read directly from DB so it stays in sync with the seed).
  const db = supabaseAdmin();
  const { data: profile } = await db
    .from('profiles')
    .select('plan')
    .eq('id', req.user.id)
    .maybeSingle();

  if (profile?.plan === 'free') {
    const isFree = await isQuipFree(body.quip_id);
    if (!isFree) {
      return res
        .status(402)
        .json({ error: 'upgrade_required', reason: 'quip_locked', quip_id: body.quip_id });
    }
  }

  try {
    const gameId = await createGame(req.user.id, {
      mode: body.mode,
      quip_id: body.quip_id,
      age_tier: ALLOWED_AGES.has(body.age_tier) ? body.age_tier : 'teen',
      style: body.style,
      genre: body.genre,
      absurdity: body.absurdity,
      story_size: body.story_size,
      target_blanks: body.target_blanks,
      premise: body.premise,
      source_image_b2_key: body.source_image_b2_key,
    });
    res.json({ data: { game_id: gameId } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Persist code-extracted blanks for a game. Returns blanks with their DB ids.
router.post('/:id/blanks', async (req, res) => {
  const blanks = Array.isArray(req.body?.blanks) ? req.body.blanks : [];
  if (!blanks.length) return res.status(400).json({ error: 'blanks[] required' });
  try {
    // Verify ownership.
    await getGame(req.params.id, req.user.id);
    const { appendBlanks } = await import('../lib/persist.js');
    const rows = await appendBlanks(
      req.params.id,
      blanks.map((b, i) => ({
        position: b.position ?? i,
        part_of_speech: b.part_of_speech || b.pos || 'noun',
        prompt: b.prompt || `Give me a ${b.pos || 'noun'}`,
        hint: b.hint || null,
        original_word: b.original_word || null,
      }))
    );
    res.json({ data: { blanks: rows } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    await updateGame(req.params.id, req.user.id, req.body || {});
    res.json({ data: { ok: true } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  const db = supabaseAdmin();
  try {
    const game = await getGame(req.params.id, req.user.id);
    const [blanksRes, storiesRes] = await Promise.all([
      db.from('blanks').select('*, blank_responses(*)').eq('game_id', req.params.id).order('position'),
      db.from('stories').select('*').eq('game_id', req.params.id).order('created_at'),
    ]);
    res.json({
      data: {
        game,
        blanks: blanksRes.data || [],
        stories: storiesRes.data || [],
      },
    });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

export default router;
