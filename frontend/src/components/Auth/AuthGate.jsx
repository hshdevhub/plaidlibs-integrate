import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { supabase } from '../../lib/supabase';
import { sessionApplied } from '../../redux/slices/authSlice';

// Sits at the root of the app. Hydrates Supabase auth into Redux at boot
// and keeps Redux in sync as tokens refresh / the user signs in/out.
export default function AuthGate({ children }) {
  const dispatch = useDispatch();

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      dispatch(sessionApplied(data?.session || null));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      dispatch(sessionApplied(session || null));
    });
    return () => {
      mounted = false;
      sub.subscription?.unsubscribe?.();
    };
  }, [dispatch]);

  return children;
}
