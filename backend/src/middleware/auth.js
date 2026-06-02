import { supabaseAdmin } from '../supabase.js';

export const requireUser = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing bearer token' });

  const admin = supabaseAdmin();
  if (!admin) return res.status(503).json({ error: 'Supabase not configured' });

  const { data, error } = await admin.auth.getUser(token);
  if (error || !data?.user) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
  req.user = data.user;
  req.accessToken = token;
  next();
};

export const optionalUser = async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();
  const admin = supabaseAdmin();
  if (!admin) return next();
  const { data } = await admin.auth.getUser(token);
  if (data?.user) {
    req.user = data.user;
    req.accessToken = token;
  }
  next();
};
