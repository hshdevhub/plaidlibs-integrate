import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { requireUser } from '../middleware/auth.js';
import { getMyUsage } from '../lib/persist.js';
import { uploadToB2, deleteFromB2 } from '../b2.js';
import { hasB2 } from '../env.js';
import { supabaseAdmin } from '../supabase.js';
import { sniffImageType } from '../lib/imageFetch.js';
import { avatarPrefix, avatarUrlFor, MAX_AVATAR_BYTES } from '../lib/avatar.js';

const router = Router();
router.use(requireUser);

const AVATAR_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

router.get('/', async (req, res) => {
  try {
    const me = await getMyUsage(req.user.id);
    res.json({ data: me });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const currentAvatarKey = async (userId) => {
  const { data, error } = await supabaseAdmin()
    .from('profiles')
    .select('avatar_b2_key')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data?.avatar_b2_key || null;
};

const setAvatarKey = async (userId, key) => {
  const { error } = await supabaseAdmin()
    .from('profiles')
    .update({ avatar_b2_key: key })
    .eq('id', userId);
  if (error) throw error;
};

// Best-effort: a stale object left in the bucket is harmless, so a failed delete
// must not fail the request that replaced or removed it.
const discardAvatar = async (userId, key) => {
  if (!key || !key.startsWith(avatarPrefix(userId))) return;
  try {
    await deleteFromB2(key);
  } catch (err) {
    console.warn('[me/avatar] could not delete old avatar:', err.message);
  }
};

// Body: { image_b64 } — a data URL or bare base64 of an already-cropped image.
router.post('/avatar', async (req, res) => {
  if (!hasB2()) {
    return res.status(503).json({ error: 'Image storage is not configured.' });
  }
  const raw = String(req.body?.image_b64 || '').replace(/^data:image\/[\w+]+;base64,/, '');
  if (!raw) return res.status(400).json({ error: 'image_b64 required' });
  if ((raw.length * 3) / 4 > MAX_AVATAR_BYTES) {
    return res.status(413).json({ error: 'Image is too large (max 1 MB).' });
  }

  const buffer = Buffer.from(raw, 'base64');
  const type = sniffImageType(buffer);
  if (!AVATAR_TYPES[type]) {
    return res.status(400).json({ error: 'Use a JPEG, PNG or WebP image.' });
  }

  try {
    const previous = await currentAvatarKey(req.user.id);
    // Fresh key per upload, so browsers and the CDN never serve a cached old photo.
    const key = `${avatarPrefix(req.user.id)}${randomUUID()}.${AVATAR_TYPES[type]}`;
    await uploadToB2({ key, body: buffer, contentType: type });
    await setAvatarKey(req.user.id, key);
    if (previous !== key) await discardAvatar(req.user.id, previous);
    res.json({ data: { avatar_url: avatarUrlFor(req.user.id, key) } });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

router.delete('/avatar', async (req, res) => {
  try {
    const previous = await currentAvatarKey(req.user.id);
    await setAvatarKey(req.user.id, null);
    await discardAvatar(req.user.id, previous);
    res.json({ data: { avatar_url: null } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
