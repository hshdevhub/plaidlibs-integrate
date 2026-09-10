import { useState } from "react";
import { Link } from "react-router-dom";
import { FaEnvelope } from "react-icons/fa";
import { useFormik } from "formik";
import * as Yup from "yup";
import { requestPasswordReset } from "@/lib/authProviders";
import { useSnackbar } from "../../context/SnackbarContext";

// Previously "Forgot Password?" linked back to /login, so recovery was
// impossible. This starts the real Supabase reset flow; the emailed link lands
// on /reset-password.
const ForgotPassword = () => {
  const { showSnackbar } = useSnackbar();
  const [sent, setSent] = useState(false);

  const formik = useFormik({
    initialValues: { email: "" },
    validationSchema: Yup.object({
      email: Yup.string().email("Enter a valid email").required("Email is required"),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await requestPasswordReset(values.email);
        // Deliberately identical whether or not the address exists, so this
        // cannot be used to enumerate accounts.
        setSent(true);
      } catch (err) {
        showSnackbar(err.message || "Could not send the reset email", "error");
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16 bg-white dark:bg-[#121212]">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-black dark:text-white mb-2">Reset your password</h1>

        {sent ? (
          <div className="mt-4">
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              If an account exists for <strong>{formik.values.email}</strong>, a reset link is on
              its way. The link expires after a short time.
            </p>
            <Link to="/login" className="text-[#A72939] font-semibold hover:underline">
              Back to login
            </Link>
          </div>
        ) : (
          <form onSubmit={formik.handleSubmit} noValidate>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Enter the email you signed up with and we&apos;ll send a reset link.
            </p>

            <label htmlFor="email" className="sr-only">Email</label>
            <div className="relative mb-1">
              <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                aria-invalid={Boolean(formik.touched.email && formik.errors.email)}
                className="w-full pl-10 pr-4 py-2 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1f1f1f] text-black dark:text-white"
              />
            </div>
            {formik.touched.email && formik.errors.email && (
              <p className="text-sm text-[#A72939] mb-3">{formik.errors.email}</p>
            )}

            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="w-full mt-4 py-2 rounded bg-[#A72939] text-white font-semibold hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {formik.isSubmitting ? "Sending…" : "Send reset link"}
            </button>

            <p className="text-sm text-center mt-6 text-black dark:text-white">
              <Link to="/login" className="text-[#A72939] font-semibold hover:underline">
                Back to login
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
