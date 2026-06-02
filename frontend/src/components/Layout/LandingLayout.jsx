import React, { useState } from "react";
import logoLight from "../../assets/light/logo.png";
import webLeftLight from "../../assets/light/landing-top-left.png";
import webRightLight from "../../assets/light/landing-top-right.png";
import logoDark from "../../assets/dark/logo.png";
import webLeftDark from "../../assets/dark/landing-top-left.png";
import webRightDark from "../../assets/dark/landing-top-right.png";
import { useTheme } from "../../hooks/ThemeContext";
import { NavLink, Link } from "react-router-dom";
import Footer from "../common/Footer";
import Logo from "@/assets/static/logo.png";
import { FaUser } from "react-icons/fa";
import { useSelector } from "react-redux";

const Layout = ({ children }) => {
  const { theme, toggleTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { accessToken, user } = useSelector((s) => s.auth);
  const isLoggedIn = Boolean(accessToken && user);

  const navItems = [
    { label: "Home", path: "/" },
    { label: "Create", path: "/create" },
    { label: "Discover", path: "/discover" },
    { label: "Contribute", path: "/contribute" },
    { label: "About Us", path: "/about" },
    { label: "Featured Community Member", path: "/community-leaderboard" },
    { label: "Join the Community", path: "/signup" },
    { label: "Shop", path: "/shop" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-black text-white">
      {/* Decorative Images + Logo Section */}
      <div className="relative w-full">
        <img
          src={theme === "dark" ? webLeftDark : webLeftLight}
          alt="Left Decoration"
          className="absolute top-0 left-0 h-full pointer-events-none opacity-20"
        />
        <img
          src={theme === "dark" ? webRightDark : webRightLight}
          alt="Right Decoration"
          className="absolute top-0 right-0 h-full pointer-events-none opacity-20"
        />

        <div className="hidden md:flex items-center justify-between px-4 md:px-8 py-4 z-10 relative gap-4 flex-wrap">
          {/* Logo on the left */}
          <div className="flex items-center gap-2">
            <img
              src={Logo}
              alt="Logo"
              className="h-12 md:h-16"
            />
            {/* <span className="text-lg md:text-xl font-semibold text-black dark:text-white">
              PlaidLibs
            </span> */}
          </div>

          {/* Search bar in center */}
          <div className="flex-grow max-w-xl w-full relative">
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1f1f1f] text-black dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          {/* Action buttons on the right */}
          <div className="flex gap-2 mt-3 md:mt-0">
            <NavLink
              to="/join-the-community"
              className="px-4 py-2 rounded-full border border-black text-black dark:text-white dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition"
            >
              Join the Community
            </NavLink>
            <NavLink
              to="/contribute"
              className="px-4 py-2 rounded-full bg-black text-white dark:bg-white dark:text-black hover:opacity-90 transition"
            >
              Contribute
            </NavLink>
          </div>
        </div>
      </div>

      {/* Sticky Navbar */}
      <nav className="w-full sticky top-0 bg-[#A72939] z-100 shadow-md">
        <div className="flex justify-between items-center px-4 md:px-8 md:justify-center py-2">
          <div className="text-lg font-semibold text-white md:hidden">
            PlaidLibs
          </div>

          {/* Hamburger Menu */}
          <div className="md:hidden">
            <button
              onClick={() => setDrawerOpen(true)}
              className="text-white text-2xl"
            >
              ☰
            </button>
          </div>

          {/* Desktop Menu */}
          <ul className="hidden md:flex items-center gap-8 text-white text-base font-normal">
            {navItems.map(({ label, path }) => (
              <NavLink
                key={label}
                to={path}
                className={({ isActive }) =>
                  `transition-all duration-200 cursor-pointer hover:underline ${
                    isActive ? "font-medium underline" : ""
                  }`
                }
                onClick={() => setDrawerOpen(false)}
              >
                {label}
              </NavLink>
            ))}
            <label className="inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={theme === "dark"}
                onChange={toggleTheme}
              />
              <div className="relative w-11 h-6 bg-gray-300 rounded-full peer dark:bg-gray-500 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-[#000000]/30" />
            </label>

            {isLoggedIn ? (
              <Link
                to="/dashboard/library"
                className="ml-2 px-3 py-1 rounded-full bg-[#A72939] text-white text-sm font-semibold hover:opacity-90 flex items-center gap-2"
              >
                <FaUser /> My Dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                className="ml-2 px-3 py-1 rounded-full bg-[#A72939] text-white text-sm font-semibold hover:opacity-90 flex items-center gap-2"
              >
                <FaUser /> Login
              </Link>
            )}
          </ul>
        </div>
      </nav>

      {/* Mobile Drawer Overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 md:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <div
        className={`fixed top-0 right-0 w-64 h-full bg-white dark:bg-[#212121] z-100 transform transition-transform duration-300 ease-in-out flex flex-col justify-between ${
          drawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div>
          <div className="flex justify-between items-center border-b border-black/20 dark:border-white/20 p-6 mb-6">
            <span className="text-xl font-semibold text-black dark:text-white">Menu</span>
            <button
              onClick={() => setDrawerOpen(false)}
              className="text-black dark:text-white text-xl"
            >
              ✕
            </button>
          </div>
          <div className="px-6 pb-4 relative">
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1f1f1f] text-black dark:text-white placeholder-gray-500 dark:placeholder-gray-400 mb-4"
            />
            <div className="absolute left-9 top-[calc(16%)]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-gray-500 dark:text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>
          <ul className="flex flex-col gap-6 px-6 pb-6 text-base font-medium text-black dark:text-white">
            {navItems.map(({ label, path }) => (
              <NavLink
                key={label}
                to={path}
                className={({ isActive }) =>
                  `transition-all duration-200 cursor-pointer hover:underline ${
                    isActive ? "font-semibold underline" : ""
                  }`
                }
                onClick={() => {
                  setDrawerOpen(false);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                {label}
              </NavLink>
            ))}
          </ul>
        </div>
        <div className="p-6 flex flex-col gap-3">
          <NavLink
            to="/join-the-community"
            className="w-full text-center px-4 py-2 rounded-md bg-black text-white dark:bg-white dark:text-black font-semibold hover:opacity-90 transition"
          >
            Join the Community
          </NavLink>
          <NavLink
            to="/contribute"
            className="w-full text-center px-4 py-2 rounded-md bg-[#A72939] text-white font-semibold hover:opacity-90 transition"
          >
            Contribute
          </NavLink>
          <button
            onClick={toggleTheme}
            className="w-full mt-4 py-2 px-4 text-center text-sm rounded-md bg-black text-white dark:bg-white dark:text-black font-semibold shadow hover:opacity-90 transition"
          >
            Switch to {theme === "dark" ? "Light" : "Dark"} Mode
          </button>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-grow min-h-screen">{children}</main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Layout;
