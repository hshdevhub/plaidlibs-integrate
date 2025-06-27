import React from "react";
import { FaEnvelope, FaLock } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useTheme } from "../../hooks/ThemeContext";

const Register = () => {
  const { theme } = useTheme();
  return (
    <div className="flex flex-col md:flex-row h-screen">
      {/* Left Side Image - Hidden on small screens */}
      <div className="hidden md:flex w-1/2 h-screen bg-white items-center justify-center">
        <img
          src={'https://staging1.plaidlibs.com/static/images/dragon-knight.png'}
          alt="Login Visual"
          className="w-full h-full"
        />
      </div>

      {/* Right Side Background + Mask + Form */}
      <div
        className="w-full md:w-1/2 bg-cover bg-center relative h-screen md:h-auto"
        // style={{
        //   backgroundImage: `url(${theme === "dark" ? darkLoginBg : lightLoginBg})`,
        // }}
      >
        <div className="absolute inset-0 bg-white dark:bg-black dark:opacity-93 opacity-95" />
        <div className="max-w-xl mx-auto relative z-10 flex items-center justify-center h-full px-6 md:px-20">
          <div className="w-full max-w-xl text-white">
            <div className="flex items-center justify-end mb-4">
              <img
                src={'https://staging1.plaidlibs.com/static/images/scratches/signup_scratch.png'}
                alt="Logo"
                className="h-24 dark:h-18 mb-4"
              />
            </div>
            <h2 className="text-5xl font-bold mb-12 text-center text-[#A72939] dark:text-white font-[YoungSerif]">
              WELCOME
            </h2>

            <form className="space-y-6">
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black dark:text-white">
                  <FaEnvelope />
                </span>
                <input
                  type="text"
                  placeholder="Full Name"
                  className="pl-10 pr-4 py-3 placeholder:text-black/50 text-black dark:placeholder:text-white/50 w-full bg-[#FFFFFF] border border-[#A72939] dark:bg-[#212121] dark:text-white text-sm rounded outline-none"
                />
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black dark:text-white">
                  <FaEnvelope />
                </span>
                <input
                  type="email"
                  placeholder="Email"
                  className="pl-10 pr-4 py-3 placeholder:text-black/50 text-black dark:placeholder:text-white/50 w-full bg-[#FFFFFF] border border-[#A72939] dark:bg-[#212121] dark:text-white text-sm rounded outline-none"
                />
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black dark:text-white">
                  <FaLock />
                </span>
                <input
                  type="password"
                  placeholder="Password"
                  className="pl-10 pr-4 py-3 placeholder:text-black/50 text-black dark:placeholder:text-white/50 w-full  bg-[#FFFFFF] border border-[#A72939] dark:bg-[#212121] dark:text-white text-sm rounded outline-none"
                />
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-black dark:text-white">
                  <FaLock />
                </span>
                <input
                  type="password"
                  placeholder="Confirm Password"
                  className="pl-10 pr-4 py-3 placeholder:text-black/50 text-black dark:placeholder:text-white/50 w-full  bg-[#FFFFFF] border border-[#A72939] dark:bg-[#212121] dark:text-white text-sm rounded outline-none"
                />
              </div>

              <div className="flex justify-center gap-6 w-full">
                <Link
                  to="/dashboard/home"
                  className="w-full text-center py-2 rounded bg-[#A72939] dark:bg-[#A72939] hover:opacity-80 cursor-pointer transition text-white font-semibold"
                >
                  Register
                </Link>
              </div>

              {/* Divider */}
              <div className="max-w-sm mx-auto flex font-bold items-center justify-center gap-4 text-black dark:text-white text-sm">
                <div className="w-full h-px bg-gray-400" />
                <span className="whitespace-nowrap">OR</span>
                <div className="w-full h-px bg-gray-400" />
              </div>

              {/* Social Login */}
              <div className="flex justify-center gap-6">
                <button className="bg-white border border-[#A72939] dark:bg-[#212121] py-2 hover:opacity-70 cursor-pointer rounded-lg px-6 shadow-md">
                  <FcGoogle size={24} />
                </button>
                <button className="bg-white border border-[#A72939] dark:bg-[#212121] py-2 hover:opacity-70 cursor-pointer rounded-lg px-6 shadow-md">
                  <FaApple size={24} className="text-black dark:text-white" />
                </button>
              </div>

              {/* Register Link */}
              <p className="text-sm text-center mt-6 text-black dark:text-white">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="text-[#212121] dark:text-white underline font-semibold"
                >
                  Login Now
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

export default Register;
