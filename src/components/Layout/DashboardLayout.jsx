import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  FaHome,
  FaRegCalendarAlt,
  FaPen,
  FaBook,
  FaImage,
  FaHeart,
  FaUserCog,
  FaBell,
  FaUserCircle,
  FaSun,
  FaMoon,
  FaSignOutAlt,
  FaTimes,
  FaChevronDown,
} from "react-icons/fa";
import { useTheme } from "../../hooks/ThemeContext";
import lightLogo from "../../assets/light/dashboard-logo.png";
import darkLogo from "../../assets/dark/dashboard-logo.png";
import profileImg from "../../assets/profile.jpg";

const navItems = [
  { name: "Home", icon: <FaHome size={16} />, path: "/dashboard/home" },
  {
    name: "Daily Reflections",
    icon: <FaRegCalendarAlt size={16} />,
    path: "/dashboard/daily-reflections",
  },
  {
    name: "Journaling",
    icon: <FaPen size={16} />,
    path: "/dashboard/journaling",
  },
  {
    name: "Prompt Cache",
    icon: <FaBook size={16} />,
    path: "/dashboard/prompt-cache",
  },
  { name: "Library", icon: <FaBook size={16} />, path: "/dashboard/library" },
  { name: "Gallery", icon: <FaImage size={16} />, path: "/dashboard/gallery" },
  {
    name: "Favorite",
    icon: <FaHeart size={16} />,
    path: "/dashboard/favorite",
  },
  {
    name: "Profile Settings",
    icon: <FaUserCog size={16} />,
    path: "/dashboard/profile",
  },
];

const DashboardLayout = ({ children }) => {
  const { theme, toggleTheme } = useTheme();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const dropdownRef = useRef();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      className={`flex min-h-screen bg-gray-100 dark:bg-black text-gray-800 dark:text-white ${
        theme === "dark" ? "dark" : ""
      }`}
    >
      {/* Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 right-0 z-40 w-64 h-screen bg-[#212121] text-white flex flex-col p-6 transition-transform duration-300 ease-in-out transform md:relative md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "translate-x-full"
        } md:left-0`}
      >
        <div className="flex items-center justify-between mb-[36%] md:self-center flex-col flex-col-reverse md:flex-row">
          <img
            src={theme === "dark" ? darkLogo : lightLogo}
            alt="Logo"
            className="h-[75%] dark:h-[90%] dark:mb-4"
          />
          <button
            className="md:hidden text-white text-xl w-full flex items-center justify-end"
            onClick={() => setSidebarOpen(false)}
          >
            <FaTimes />
          </button>
        </div>
        <nav className="flex flex-col gap-4">
          {navItems.map(({ name, icon, path }) => (
            <NavLink
              key={name}
              to={path}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-700 transition-all text-sm ${
                  isActive ? "bg-gray-700 font-semibold" : "text-gray-300"
                }`
              }
            >
              {icon}
              <span>{name}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 md:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Topbar */}
        <header className="w-full flex items-center justify-between bg-white dark:bg-[#212121] shadow px-4 md:px-6 py-4 z-10">
          <div className="flex items-center justify-between w-full flex-row md:flex-row-reverse">
            <div className="text-lg font-semibold md:hidden">Prompt Reflection</div>
            <div className="flex items-center gap-4">
              <button
                onClick={toggleTheme}
                className="text-base text-gray-600 dark:text-gray-200"
              >
                {theme === "dark" ? <FaSun size={18} /> : <FaMoon size={18} />}
              </button>
              <div className="relative mr-1">
                <FaBell className="text-gray-600 dark:text-gray-200 text-lg cursor-pointer" />
                <span className="absolute -top-2 -right-2  bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                  3
                </span>
              </div>
              <div
                className="relative flex items-center gap-1 cursor-pointer"
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                ref={dropdownRef}
              >
                <img
                  src={profileImg}
                  alt="Profile"
                  className="w-8 h-8 rounded-full object-cover border border-gray-400 dark:border-gray-600"
                />
                <FaChevronDown className="text-sm text-gray-700 dark:text-gray-200" />
                {showProfileDropdown && (
                  <div className="absolute right-0 top-10 w-48 bg-white dark:bg-black shadow-lg rounded-md py-2 text-sm z-50">
                    <div className="px-4 mt-2 font-medium text-gray-800 dark:text-white">
                      Jane Doe
                    </div>
                    <div className="px-4 text-gray-500 dark:text-gray-300">
                      jane.doe@email.com
                    </div>
                    <hr className="my-2 border-gray-300 dark:border-gray-600" />
                    <NavLink
                      to="/dashboard/profile"
                      className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-[#212121]"
                    >
                      Settings
                    </NavLink>
                    <NavLink to="/" className="cursor-pointer block w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-[#212121]">
                      Logout <FaSignOutAlt className="inline ml-2" />
                    </NavLink>
                  </div>
                )}
              </div>
              <button
                className="text-xl text-gray-700 dark:text-white md:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                ☰
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 md:py-18">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;