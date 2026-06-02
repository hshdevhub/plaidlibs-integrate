import { Router } from 'express';
import { requireUser } from '../middleware/auth.js';
import { listStories, listImages, markStorySaved } from '../lib/persist.js';

const router = Router();
router.use(requireUser);

router.get('/', async (req, res) => {
  try {
    const saved_only = req.query.saved === '1';
    const [stories, images] = await Promise.all([
      listStories(req.user.id, { saved_only, limit: 100 }),
      listImages(req.user.id, { limit: 100 }),
    ]);
    res.json({ data: { stories, images } });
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
