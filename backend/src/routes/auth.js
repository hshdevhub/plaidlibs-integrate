import { Router } from 'express';
import { supabaseAdmin } from '../supabase.js';
import { requireUser } from '../middleware/auth.js';

const router = Router();

router.post('/signup', async (req, res) => {
  const { email, password, full_name, username } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  const db = supabaseAdmin();
  if (!db) return res.status(503).json({ error: 'Supabase not configured' });

  const { data, error } = await db.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name, username },
  });
  if (error) return res.status(400).json({ error: error.message });

  await db.from('profiles').upsert({
    id: data.user.id,
    email,
    full_name: full_name || null,
    username: username || null,
  });
  res.json({ data: { id: data.user.id, email: data.user.email } });
});

router.get('/me', requireUser, async (req, res) => {
  const db = supabaseAdmin();
  const { data } = await db.from('profiles').select('*').eq('id', req.user.id).maybeSingle();
  res.json({ data: { user: req.user, profile: data } });
});

export default router;
