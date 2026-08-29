import { Router } from 'express';
import { requireUser } from '../middleware/auth.js';
import {
  listStories, listImages, markStorySaved,
  setStoryVisibility, likeStory, unlikeStory, likedStoryIds,
} from '../lib/persist.js';
import { publicUrlFor } from '../b2.js';
import { hasB2 } from '../env.js';

const router = Router();
router.use(requireUser);

// Attach resolvable URLs from the stored b2 keys so the gallery can render.
// thumb_url feeds the grid (fast); public_url is the original for the modal.
const withPublicUrl = (img) => ({
  ...img,
  public_url: img.b2_key && hasB2() ? publicUrlFor(img.b2_key) : null,
  thumb_url: img.thumb_b2_key && hasB2() ? publicUrlFor(img.thumb_b2_key) : null,
});

router.get('/', async (req, res) => {
  try {
    const saved_only = req.query.saved === '1';
    const [stories, images] = await Promise.all([
      listStories(req.user.id, { saved_only, limit: 100 }),
      listImages(req.user.id, { limit: 100 }),
    ]);
    // Mark which of the user's own stories they've liked (for the heart toggle).
    const likedSet = await likedStoryIds(req.user.id, stories.map((s) => s.id));
    const withLiked = stories.map((s) => ({ ...s, liked_by_me: likedSet.has(s.id) }));
    res.json({ data: { stories: withLiked, images: images.map(withPublicUrl) } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── visibility toggle ───────────────────────────────────────────────
router.post('/stories/:id/public', async (req, res) => {
  try {
    const out = await setStoryVisibility(req.params.id, req.user.id, true);
    res.json({ data: out });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/stories/:id/private', async (req, res) => {
  try {
    const out = await setStoryVisibility(req.params.id, req.user.id, false);
    res.json({ data: out });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── likes ───────────────────────────────────────────────────────────
router.post('/stories/:id/like', async (req, res) => {
  try {
    const out = await likeStory(req.params.id, req.user.id);
    res.json({ data: out });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/stories/:id/unlike', async (req, res) => {
  try {
    const out = await unlikeStory(req.params.id, req.user.id);
    res.json({ data: out });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/stories/:id/save', async (req, res) => {
  try {
    await markStorySaved(req.params.id, req.user.id, true);
    res.json({ data: { ok: true } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/stories/:id/unsave', async (req, res) => {
  try {
    await markStorySaved(req.params.id, req.user.id, false);
    res.json({ data: { ok: true } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
