import { Router } from 'express';
import { requireUser } from '../middleware/auth.js';
import { getMyUsage } from '../lib/persist.js';

const router = Router();
router.use(requireUser);

router.get('/', async (req, res) => {
  try {
    const me = await getMyUsage(req.user.id);
    res.json({ data: me });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
