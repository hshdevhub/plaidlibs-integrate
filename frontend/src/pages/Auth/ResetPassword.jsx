import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaLock } from "react-icons/fa";
import { useFormik } from "formik";
import * as Yup from "yup";
import { supabase } from "@/lib/supabase";
import { updatePassword } from "@/lib/authProviders";
import { useSnackbar } from "../../context/SnackbarContext";

// Landing page for the emailed reset link. Supabase turns the link's token into
// a PASSWORD_RECOVERY session, and only in that session may the password be set.
const ResetPassword = () => {
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    // Fires when the recovery token in the URL has been exchanged for a session.
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    // Cover the case where the exchange already happened before we subscribed.
    supabase.auth.getSession().then(({ data }) => {
      if (data?.session) setReady(true);
      else setTimeout(() => setInvalid((prev) => (ready ? prev : true)), 2500);
    });
    return () => sub?.subscription?.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formik = useFormik({
    initialValues: { password: "", confirm: "" },
    validationSchema: Yup.object({
      password: Yup.string().min(8, "Use at least 8 characters").required("Password is required"),
      confirm: Yup.string()
        .oneOf([Yup.ref("password")], "Passwords do not match")
        .required("Confirm your password"),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await updatePassword(values.password);
        showSnackbar("Password updated — you can log in now", "success");
        await supabase.auth.signOut();
        navigate("/login");
      } catch (err) {
        showSnackbar(err.message || "Could not update the password", "error");
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16 bg-white dark:bg-[#121212]">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-black dark:text-white mb-6">Choose a new password</h1>

        {invalid && !ready ? (
          <div>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              This reset link is invalid or has expired. Request a new one to continue.
            </p>
            <Link to="/forgot-password" className="text-[#A72939] font-semibold hover:underline">
              Request a new link
            </Link>
          </div>
        ) : !ready ? (
          <p className="text-gray-600 dark:text-gray-300">Checking your reset link…</p>
        ) : (
          <form onSubmit={formik.handleSubmit} noValidate>
            {[
              { name: "password", label: "New password", auto: "new-password" },
              { name: "confirm", label: "Confirm password", auto: "new-password" },
            ].map((f) => (
              <div key={f.name} className="mb-3">
                <label htmlFor={f.name} className="sr-only">{f.label}</label>
                <div className="relative">
                  <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    id={f.name}
                    name={f.name}
                    type="password"
                    autoComplete={f.auto}
                    placeholder={f.label}
                    value={formik.values[f.name]}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    aria-invalid={Boolean(formik.touched[f.name] && formik.errors[f.name])}
                    className="w-full pl-10 pr-4 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1f1f1f] text-black dark:text-white"
                  />
                </div>
                {formik.touched[f.name] && formik.errors[f.name] && (
                  <p className="text-sm text-[#A72939] mt-1">{formik.errors[f.name]}</p>
                )}
              </div>
            ))}

            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="w-full mt-4 py-2 rounded bg-[#A72939] text-white font-semibold hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {formik.isSubmitting ? "Updating…" : "Update password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
