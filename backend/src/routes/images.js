import { Router } from 'express';
import sharp from 'sharp';
import { requireUser } from '../middleware/auth.js';
import { uploadToB2, publicUrlFor } from '../b2.js';
import { hasB2 } from '../env.js';
import { createImage, markImageSaved } from '../lib/persist.js';
import { supabaseAdmin } from '../supabase.js';
import { randomUUID } from 'node:crypto';

const router = Router();
router.use(requireUser);

// Gallery grid loads the small thumbnail; the modal/full view loads the original.
const THUMB_WIDTH = 512;

const withUrls = (img) => ({
  ...img,
  public_url: img.b2_key && hasB2() ? publicUrlFor(img.b2_key) : null,
  thumb_url: img.thumb_b2_key && hasB2() ? publicUrlFor(img.thumb_b2_key) : null,
});

router.get('/', async (req, res) => {
  const db = supabaseAdmin();
  const { data, error } = await db
    .from('plaidmaggen_images')
    .select('*')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: (data || []).map(withUrls) });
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

    const uid = randomUUID();
    const key = `${req.user.id}/${uid}.png`;
    await uploadToB2({ key, body: buffer, contentType: 'image/png' });

    // Generate + upload a downscaled thumbnail. Fail-soft: a thumbnail error
    // must never block saving the original (gallery falls back to public_url).
    let thumbKey = null;
    try {
      const thumbBuffer = await sharp(buffer)
        .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
        .webp({ quality: 72 })
        .toBuffer();
      thumbKey = `${req.user.id}/${uid}_thumb.webp`;
      await uploadToB2({ key: thumbKey, body: thumbBuffer, contentType: 'image/webp' });
    } catch (thumbErr) {
      thumbKey = null;
      console.warn('[images/save] thumbnail generation failed:', thumbErr.message);
    }

    const id = await createImage(req.user.id, {
      story_id: story_id || null,
      prompt: prompt || '',
      size,
      quality,
      b2_key: key,
      thumb_b2_key: thumbKey,
      bytes: buffer.length,
    });
    res.json({ data: { id, b2_key: key, thumb_b2_key: thumbKey } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/save', async (req, res) => {
  try {
    await markImageSaved(req.params.id, req.user.id, true);
    res.json({ data: { ok: true } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/unsave', async (req, res) => {
  try {
    await markImageSaved(req.params.id, req.user.id, false);
    res.json({ data: { ok: true } });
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
