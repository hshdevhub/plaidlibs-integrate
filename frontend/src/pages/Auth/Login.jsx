import React, { useEffect, useState } from "react";
import { FaEnvelope, FaLock } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import { useSnackbar } from '../../context/SnackbarContext';
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { clearAuthError, fetchUserProfile, loginUser } from '../../redux/slices/authSlice';
import LoginImg from "@/assets/static/login.png";
import LoginMask from "@/assets/static/login_mask.png";
import { isProviderEnabled, anyProviderEnabled, signInWithProvider, resendConfirmation } from "@/lib/authProviders";

const Login = () => {
  const { showSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error, accessToken, user } = useSelector((state) => state.auth);
  // Set when sign-in fails because the address was never confirmed, so we can
  // offer to resend the link instead of leaving the user stuck.
  const [unconfirmedEmail, setUnconfirmedEmail] = useState(null);
  const [resendState, setResendState] = useState("idle"); // idle | sending | sent

  useEffect(() => {
    if (accessToken && user) {
      showSnackbar("Login Successful", "success");
      navigate("/dashboard/library");
    }
  }, [accessToken, user]);

  useEffect(() => {
    if (error) {
      showSnackbar(error, "error");
      dispatch(clearAuthError());
    }
  }, [error, dispatch]);

  const handleResend = async () => {
    setResendState("sending");
    try {
      await resendConfirmation(unconfirmedEmail);
      setResendState("sent");
      showSnackbar("Confirmation email sent — check your inbox (and spam).", "success");
    } catch (err) {
      setResendState("idle");
      showSnackbar(err.message || "Could not resend the email", "error");
    }
  };

  const handleProvider = async (provider) => {
    try {
      await signInWithProvider(provider);
    } catch (err) {
      showSnackbar(err.message || `Could not sign in with ${provider}`, "error");
    }
  };

  const formik = useFormik({
    initialValues: {
      username: '',
      password: '',
    },
    validationSchema: Yup.object({
      username: Yup.string()
        .email('Enter a valid email address')
        .required('Email is required'),
      password: Yup.string()
        .min(6, 'Password must be at least 6 characters')
        .required('Password is required'),
    }),
    onSubmit: (values) => {
      setUnconfirmedEmail(null);
      setResendState("idle");
      dispatch(loginUser({ username: values.username, password: values.password }))
        .unwrap()
        .then(() => {
          dispatch(fetchUserProfile());
        })
        .catch((err) => {
          if (/email not confirmed/i.test(String(err))) setUnconfirmedEmail(values.username);
          console.error(err);
        });

    },
  });

  return (
    <div className="flex flex-col md:flex-row h-screen">
      <div className="hidden md:flex w-1/2 h-screen bg-white items-center justify-center">
        <img src={LoginImg} alt="Login Visual" className="w-full h-full" />
      </div>

      <div className="w-full md:w-1/2 bg-cover bg-center relative h-screen md:h-auto">
        <div className="absolute inset-0 bg-white dark:bg-black dark:opacity-93 opacity-95" />
        <div className="max-w-xl mx-auto relative z-10 flex items-center justify-center h-full px-6 md:px-20">
          <div className="w-full max-w-xl text-white">
            <div className="flex items-center justify-end mb-4">
              <img
                src={LoginMask}
                alt="Logo"
                className="h-24 dark:h-18 mb-4"
              />
            </div>
            <h2 className="text-5xl font-bold mb-12 text-center text-[#A72939] dark:text-white font-[YoungSerif]">
              WELCOME
            </h2>

            <form onSubmit={formik.handleSubmit} className="space-y-6">
              <div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black dark:text-white">
                    <FaEnvelope />
                  </span>
                  <input
                    type="email"
                    name="username"
                    placeholder="Email"
                    autoComplete="email"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.username}
                    className={`pl-10 pr-4 py-3 placeholder:text-black/50 text-black dark:placeholder:text-white/50 w-full bg-[#FFFFFF] border ${formik.touched.username && formik.errors.username
                      ? "border-red-500"
                      : "border-[#A72939]"
                      } dark:bg-[#212121] dark:text-white text-sm rounded outline-none`}
                  />
                </div>
                {formik.touched.username && formik.errors.username && (
                  <p className="text-red-500 text-xs mt-1 ml-1">{formik.errors.username}</p>
                )}
              </div>

              <div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black dark:text-white">
                    <FaLock />
                  </span>
                  <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.password}
                    className={`pl-10 pr-4 py-3 placeholder:text-black/50 text-black dark:placeholder:text-white/50 w-full bg-[#FFFFFF] border ${formik.touched.password && formik.errors.password
                      ? "border-red-500"
                      : "border-[#A72939]"
                      } dark:bg-[#212121] dark:text-white text-sm rounded outline-none`}
                  />
                </div>
                {formik.touched.password && formik.errors.password && (
                  <p className="text-red-500 text-xs mt-1 ml-1">{formik.errors.password}</p>
                )}
              </div>

              {unconfirmedEmail && (
                <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                  <p>
                    <strong>{unconfirmedEmail}</strong> hasn't been confirmed yet. Click the link in
                    the email we sent when you signed up — or get a new one:
                  </p>
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resendState !== "idle"}
                    className="mt-2 font-semibold text-[#A72939] underline disabled:opacity-60 disabled:no-underline"
                  >
                    {resendState === "sending"
                      ? "Sending…"
                      : resendState === "sent"
                      ? "Sent — check your inbox"
                      : "Resend confirmation email"}
                  </button>
                </div>
              )}

              <div className="text-right text-sm">
                <Link to="/forgot-password" className="text-[#585858] dark:text-white hover:underline">
                  Forgot Password?
                </Link>
              </div>

              <div className="flex justify-center gap-6 w-full">
                <button
                  type="submit"
                  className="w-full text-center py-2 rounded bg-[#A72939] dark:bg-[#A72939] hover:opacity-80 cursor-pointer transition text-white font-semibold"
                >
                  Login
                </button>
              </div>

              {anyProviderEnabled() && (
                <>
                  <div className="max-w-sm mx-auto flex font-bold items-center justify-center gap-4 text-black dark:text-white text-sm">
                    <div className="w-full h-px bg-gray-400" />
                    <span className="whitespace-nowrap">OR</span>
                    <div className="w-full h-px bg-gray-400" />
                  </div>

                  <div className="flex justify-center gap-6">
                    {isProviderEnabled("google") && (
                      <button
                        type="button"
                        aria-label="Continue with Google"
                        onClick={() => handleProvider("google")}
                        className="bg-white border border-[#A72939] dark:bg-[#212121] py-2 hover:opacity-70 cursor-pointer rounded-lg px-6 shadow-md"
                      >
                        <FcGoogle size={24} />
                      </button>
                    )}
                    {isProviderEnabled("apple") && (
                      <button
                        type="button"
                        aria-label="Continue with Apple"
                        onClick={() => handleProvider("apple")}
                        className="bg-white border border-[#A72939] dark:bg-[#212121] py-2 hover:opacity-70 cursor-pointer rounded-lg px-6 shadow-md"
                      >
                        <FaApple size={24} className="text-black dark:text-white" />
                      </button>
                    )}
                  </div>
                </>
              )}

              <p className="text-sm text-center mt-6 text-black dark:text-white">
                Don't have an account?{' '}
                <Link to="/signup" className="text-[#212121] dark:text-white underline font-semibold">
                  Register Here
                </Link>
              </p>
            </form>

            <div className="flex justify-center mt-6 mx-14">
              <Link
                to="/"
                className="w-full text-center py-2 rounded-full border border-[#A72939] text-[#A72939] hover:opacity-80 cursor-pointer transition font-semibold"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
