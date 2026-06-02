// Note: stories now flow through /api/ai/quip (creation), /api/library (list), and
// /api/library/stories/:id/{save,unsave}. This file is kept as a thin compat shim
// for delete operations.
import { Router } from 'express';
import { requireUser } from '../middleware/auth.js';
import { supabaseAdmin } from '../supabase.js';

const router = Router();
router.use(requireUser);

router.get('/', async (req, res) => {
  const db = supabaseAdmin();
  const { data, error } = await db
    .from('stories')
    .select('*')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data });
});

router.delete('/:id', async (req, res) => {
  const db = supabaseAdmin();
  const { error } = await db
    .from('stories')
    .delete()
    .eq('id', req.params.id)
    .eq('user_id', req.user.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ data: { ok: true } });
});

export default router;
