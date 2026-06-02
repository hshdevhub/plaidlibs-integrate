import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.warn('[supabase] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY missing — auth will fail until set.');
}

export const supabase = createClient(url || 'http://localhost', key || 'public-anon-key', {
  auth: { persistSession: true, autoRefreshToken: true },
});
