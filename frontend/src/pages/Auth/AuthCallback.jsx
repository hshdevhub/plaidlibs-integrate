import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useSnackbar } from "../../context/SnackbarContext";

// OAuth redirect target (see redirectTo in lib/authProviders.js). Supabase
// exchanges the code in the URL for a session; we just wait for that to land and
// route onward.
const AuthCallback = () => {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();

  useEffect(() => {
    let done = false;
    const finish = (session) => {
      if (done) return;
      done = true;
      if (session) navigate("/dashboard/library", { replace: true });
      else {
        showSnackbar("Sign-in did not complete. Please try again.", "error");
        navigate("/login", { replace: true });
      }
    };

    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) finish(session);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data?.session) finish(data.session);
      else setTimeout(() => finish(null), 4000);
    });

    return () => sub?.subscription?.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#121212]">
      <p className="text-gray-600 dark:text-gray-300">Completing sign-in…</p>
    </div>
  );
};

export default AuthCallback;
