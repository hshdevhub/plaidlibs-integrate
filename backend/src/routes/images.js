import { Router } from 'express';
import { requireUser } from '../middleware/auth.js';
import { uploadToB2 } from '../b2.js';
import { hasB2 } from '../env.js';
import { createImage } from '../lib/persist.js';
import { supabaseAdmin } from '../supabase.js';
import { randomUUID } from 'node:crypto';

const router = Router();
router.use(requireUser);

router.get('/', async (req, res) => {
  const db = supabaseAdmin();
  const { data, error } = await db
    .from('plaidmaggen_images')
    .select('*')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data });
});

// Upload b64/url → B2 → write plaidmaggen_images row.
router.post('/save', async (req, res) => {
  const { image_b64, image_url, prompt, story_id, size = '1024x1024', quality = 'low' } = req.body || {};
  if (!image_b64 && !image_url) {
    return res.status(400).json({ error: 'image_b64 or image_url required' });
  }
  if (!hasB2()) {
    return res.status(503).json({
      error: 'Backblaze B2 not configured. Set B2_* in backend/.env to enable image persistence.',
    });
  }

  try {
    let buffer;
    if (image_b64) {
      buffer = Buffer.from(image_b64.replace(/^data:image\/\w+;base64,/, ''), 'base64');
    } else {
      const r = await fetch(image_url);
      if (!r.ok) throw new Error(`Fetch source image failed: HTTP ${r.status}`);
      buffer = Buffer.from(await r.arrayBuffer());
    }

    const key = `${req.user.id}/${randomUUID()}.png`;
    await uploadToB2({ key, body: buffer, contentType: 'image/png' });
    const id = await createImage(req.user.id, {
      story_id: story_id || null,
      prompt: prompt || '',
      size,
      quality,
      b2_key: key,
      bytes: buffer.length,
    });
    res.json({ data: { id, b2_key: key } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const db = supabaseAdmin();
  const { error } = await db
    .from('plaidmaggen_images')
    .delete()
    .eq('id', req.params.id)
    .eq('user_id', req.user.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: { ok: true } });
});

export default router;
