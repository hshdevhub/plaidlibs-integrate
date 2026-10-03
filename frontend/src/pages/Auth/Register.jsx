import React, { useEffect } from "react";
import { FaEnvelope, FaLock } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import { useSnackbar } from '../../context/SnackbarContext';
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { signupUser, clearAuthError } from '../../redux/slices/authSlice';
import signupImg from "@/assets/static/signup.png";
import signupMask from "@/assets/static/signup_mask.png";
import { isProviderEnabled, anyProviderEnabled, signInWithProvider } from "@/lib/authProviders";

const Register = () => {
  const { showSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error, accessToken, user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (accessToken && user) {
      showSnackbar("Signup Successful", "success");
      navigate("/dashboard/library");
    } else if (user && !accessToken) {
      // Email-confirmation flows return a user but no session — bounce to login.
      showSnackbar("Check your email to confirm your account, then sign in.", "info");
      navigate("/login");
    }
  }, [accessToken, user]);

  useEffect(() => {
    if (error) {
      showSnackbar(error, "error");
      dispatch(clearAuthError());
    }
  }, [error, dispatch]);

  const handleProvider = async (provider) => {

    try {

      await signInWithProvider(provider);

    } catch (err) {

      showSnackbar(err.message || `Could not sign up with ${provider}`, "error");

    }

  };


  const formik = useFormik({
    initialValues: {
      full_name: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
    validationSchema: Yup.object({
      full_name: Yup.string().required('Full Name is required'),
      username: Yup.string().required('Username is required'),
      email: Yup.string()
        .required('Email is required')
        .matches(
          /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
          'Enter a valid email address'
        ),
      password: Yup.string()
        .required('Password is required')
        .matches(
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
          'Password must be at least 8 characters, include uppercase, lowercase, number, and special character'
        ),
      confirmPassword: Yup.string().oneOf([Yup.ref('password')], 'Passwords must match').required('Confirm your password')
    }),
    onSubmit: (values) => {
      const { full_name, username, email, password } = values;
      dispatch(signupUser({ full_name, username, email, password }));
    },
  });

  return (
    <div className="flex flex-col md:flex-row h-screen overflow-hidden">
      <div className="hidden md:flex w-1/2 bg-white items-center justify-center sticky top-0 h-screen">
        <img src={signupImg} alt="Login Visual" className="w-full h-full" />
      </div>

      <div className="w-full md:w-1/2 bg-cover bg-center relative h-full md:h-screen overflow-y-auto">
        <div className="absolute inset-0 bg-white dark:bg-black dark:opacity-93 opacity-95" />
        <div className="max-w-xl mx-auto relative z-10 flex items-center justify-center h-full px-6 md:px-20">
          <div className="w-full max-w-xl text-white">
            <div className="flex items-center justify-end mb-4">
              <img src={signupMask} alt="Logo" className="h-24 dark:h-18 mb-4" />
            </div>
            <h2 className="text-5xl font-bold mb-12 text-center text-[#A72939] dark:text-white font-[YoungSerif]">WELCOME</h2>

            <form onSubmit={formik.handleSubmit} className="space-y-6">
              {['full_name', 'username', 'email', 'password', 'confirmPassword'].map((field, index) => (
                <div key={index}>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black dark:text-white">
                      {field.includes('password') || field.includes('confirmPassword') ? <FaLock /> : <FaEnvelope />}
                    </span>
                    <input
                      type={field.includes('password') || field.includes('confirmPassword') ? 'password' : 'text'}
                      name={field}
                      autoComplete="off"
                      placeholder={field === 'confirmPassword' ? 'Confirm Password' : field.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values[field]}
                      className={`pl-10 pr-4 py-3 placeholder:text-black/50 text-black dark:placeholder:text-white/50 w-full bg-[#FFFFFF] border ${formik.touched[field] && formik.errors[field] ? "border-red-500" : "border-[#A72939]"} dark:bg-[#212121] dark:text-white text-sm rounded outline-none`}
                    />
                  </div>
                  {formik.touched[field] && formik.errors[field] && (
                    <p className="text-red-500 text-xs mt-1 ml-1">{formik.errors[field]}</p>
                  )}
                </div>
              ))}

              <div className="flex justify-center gap-6 w-full">
                <button type="submit" className="w-full text-center py-2 rounded bg-[#A72939] dark:bg-[#A72939] hover:opacity-80 cursor-pointer transition text-white font-semibold">
                  Register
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
                Already have an account?{' '}
                <Link to="/login" className="text-[#212121] dark:text-white underline font-semibold">
                  Login Now
                </Link>
              </p>
            </form>

            <div className="flex justify-center mt-6 mx-14">
              <Link to="/" className="w-full text-center py-2 rounded-full border border-[#A72939] text-[#A72939] hover:opacity-80 cursor-pointer transition font-semibold">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
