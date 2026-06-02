import { useEffect, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { api } from '../lib/api';

export default function useMe() {
  const isLoggedIn = useSelector((s) => Boolean(s.auth.user && s.auth.accessToken));
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!isLoggedIn) {
      setMe(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      setMe(await api.me());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn]);

  useEffect(() => { refresh(); }, [refresh]);

  return { me, loading, error, refresh, isLoggedIn };
}
