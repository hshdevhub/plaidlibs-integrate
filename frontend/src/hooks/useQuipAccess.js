import { useEffect, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { api } from '../lib/api';

// Tells the Quip picker which Quips this user can actually play, so locked ones
// are shown as locked *before* they're picked rather than failing with a 402
// after the click.
//
// Fail-open by design: if the catalogue or the plan can't be read we lock
// nothing. A metadata hiccup shouldn't block play — the server still enforces
// the real gate on createGame and /api/ai/quip.
export default function useQuipAccess() {
  const isLoggedIn = useSelector((s) => Boolean(s.auth.user && s.auth.accessToken));
  const [state, setState] = useState({ loading: true, plan: null, freeIds: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    const [catalogue, me] = await Promise.all([
      api.quips().catch(() => null),
      isLoggedIn ? api.me().catch(() => null) : Promise.resolve(null),
    ]);
    setState({
      loading: false,
      plan: me?.plan ?? null,
      freeIds: Array.isArray(catalogue)
        ? catalogue.filter((q) => q.is_free_tier).map((q) => q.id)
        : null,
    });
  }, [isLoggedIn]);

  useEffect(() => { load(); }, [load]);

  const isLocked = useCallback(
    (quipId) => {
      if (!state.freeIds || state.plan !== 'free') return false;
      return !state.freeIds.includes(quipId);
    },
    [state.freeIds, state.plan]
  );

  return { loading: state.loading, plan: state.plan, isLocked, refresh: load };
}
