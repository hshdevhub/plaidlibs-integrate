import { supabaseAdmin } from '../supabase.js';

const REQUIRED_TABLES = ['profiles', 'quips', 'games', 'blanks', 'stories', 'plaidmaggen_images', 'usage_events'];
const EXPECTED_QUIP_IDS = ['MacQuip', 'DJQWip', 'DonQuip', 'ErrQuip', 'McQuip', 'SoQuip'];

let _state = { applied: false, reason: 'unchecked', detail: null };

export const getSchemaState = () => _state;

export const checkSchema = async () => {
  const db = supabaseAdmin();
  if (!db) {
    _state = { applied: false, reason: 'supabase-not-configured', detail: null };
    return _state;
  }

  // Probe one critical table — if it errors with "does not exist", schema isn't applied.
  try {
    const { error: probeErr } = await db.from('profiles').select('id', { head: true, count: 'exact' });
    if (probeErr) {
      const missing = /does not exist|relation .* does not exist|schema cache/i.test(probeErr.message || '');
      _state = {
        applied: false,
        reason: missing ? 'tables-missing' : 'query-error',
        detail: probeErr.message,
      };
      return _state;
    }
    const { data: quips, error: qErr } = await db.from('quips').select('id');
    if (qErr) {
      _state = { applied: false, reason: 'query-error', detail: qErr.message };
      return _state;
    }
    const ids = (quips || []).map((q) => q.id);
    const missing = EXPECTED_QUIP_IDS.filter((q) => !ids.includes(q));
    if (missing.length) {
      _state = { applied: false, reason: 'quips-incomplete', detail: { missing, present: ids } };
      return _state;
    }
    _state = { applied: true, reason: 'ok', detail: { tables: REQUIRED_TABLES, quips: ids } };
    return _state;
  } catch (err) {
    _state = { applied: false, reason: 'exception', detail: err.message };
    return _state;
  }
};

export const logSchemaState = (state) => {
  if (state.applied) {
    console.log(`  schema:   OK (${state.detail.quips.length} quips, ${state.detail.tables.length} tables)`);
    return;
  }
  console.warn(`  schema:   NOT APPLIED — ${state.reason}`);
  if (state.reason === 'tables-missing') {
    console.warn('            Run backend/supabase/schema.sql in the Supabase SQL editor.');
  } else if (state.reason === 'quips-incomplete') {
    console.warn(`            Missing quips: ${state.detail?.missing?.join(', ')}`);
    console.warn('            Re-run backend/supabase/schema.sql (it re-seeds quips idempotently).');
  } else if (state.detail) {
    console.warn(`            ${typeof state.detail === 'string' ? state.detail : JSON.stringify(state.detail)}`);
  }
};
