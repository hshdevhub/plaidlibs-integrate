import React, { useState, useRef, useEffect } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  FaFolder,
  FaImages,
  FaBook,
  FaSun,
  FaMoon,
  FaBell,
  FaSignOutAlt,
  FaRegImage,
  FaRegFileAlt,
  FaHeart,
  FaChevronDown,
  FaBars,
  FaThLarge,
  FaTimes,
  FaTheaterMasks,
  FaCameraRetro,
  FaCreditCard,
} from "react-icons/fa";
import { useTheme } from "../../hooks/ThemeContext";
import profileImg from "../../assets/profile.jpg";
import backgroundImg from "../../assets/dashboard_background.png";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile, logoutUser } from "../../redux/slices/authSlice";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from "../../context/SnackbarContext";

const DashboardLayout = ({ children }) => {
  const { theme, toggleTheme } = useTheme();
  const [showFavorites, setShowFavorites] = useState(false);
  const [showQuips, setShowQuips] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const QUIP_LINKS = [
    { to: "/dashboard/play/macquip", label: "MacQuip" },
    { to: "/dashboard/play/djquip", label: "DJ Q'Wip" },
    { to: "/dashboard/play/donquip", label: "DonQuip" },
    { to: "/dashboard/play/errquip", label: "ErrQuip" },
    { to: "/dashboard/play/mcquip", label: "McQuip" },
    { to: "/dashboard/play/soquip", label: "SoQuip" },
  ];
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();

  const drawerRef = useRef(null);

  const { accessToken, user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (accessToken && (!user || !user.email)) {
      dispatch(fetchUserProfile());
    }
  }, [accessToken, user, dispatch]);

  console.log(user)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (drawerRef.current && !drawerRef.current.contains(event.target)) {
        setDrawerOpen(false);
      }
    };
    if (drawerOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [drawerOpen]);

  const handleLogout = () => {
    dispatch(logoutUser());
    showSnackbar("Logged Out Successfully", "success");
    navigate("/");
  };


  return (
    <div className={`h-screen overflow-hidden ${theme === "dark" ? "dark" : ""}`}>
      {/* Backdrop */}
      {drawerOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-40 transition-opacity duration-300 ease-in-out md:hidden" />
      )}

      {/* Mobile Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-64 bg-[#F8F6F3] dark:bg-[#212121] text-[#1f1f1f] dark:text-white z-[60] shadow-md dark:shadow-xl transform transition-transform duration-300 ease-in-out ${drawerOpen ? "translate-x-0" : "translate-x-full"} md:hidden`}
        ref={drawerRef}
      >
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-300 dark:border-gray-600">
          <h2 className="text-lg font-bold text-[#A72939]">Menu</h2>
          <button onClick={() => setDrawerOpen(false)}>
            <FaTimes className="text-lg text-gray-700 dark:text-white" />
          </button>
        </div>

        <div className="p-6 pb-32">
          <div className="mb-4">
            <h3 className="text-sm font-semibold mb-2 text-gray-500 uppercase tracking-wide">Top Navigation</h3>
            <NavLink to="/home" className={({ isActive }) => `block py-2 px-4 rounded ${isActive ? 'text-[#A72939] bg-white dark:bg-[#2a2a2a]' : 'hover:bg-gray-200 dark:hover:bg-[#2a2a2a]'}`}>Home</NavLink>
            <NavLink to="/contribute" className={({ isActive }) => `block py-2 px-4 rounded ${isActive ? 'text-[#A72939] bg-white dark:bg-[#2a2a2a]' : 'hover:bg-gray-200 dark:hover:bg-[#2a2a2a]'}`}>Contribute</NavLink>
            <NavLink to="/discover" className={({ isActive }) => `block py-2 px-4 rounded ${isActive ? 'text-[#A72939] bg-white dark:bg-[#2a2a2a]' : 'hover:bg-gray-200 dark:hover:bg-[#2a2a2a]'}`}>Discover</NavLink>
          </div>

          <div className="mb-4">
            <h3 className="text-sm font-semibold mb-2 text-gray-500 uppercase tracking-wide">HUB</h3>
            <NavLink to="/dashboard/gallery" className={({ isActive }) => `flex items-center gap-2 py-2 px-4 rounded ${isActive ? 'text-[#A72939] bg-white dark:bg-[#2a2a2a]' : 'hover:bg-gray-200 dark:hover:bg-[#2a2a2a]'}`}>
              <FaImages /> My Gallery
            </NavLink>
            <NavLink to="/dashboard/library" className={({ isActive }) => `flex items-center gap-2 py-2 px-4 rounded ${isActive ? 'text-[#A72939] bg-white dark:bg-[#2a2a2a]' : 'hover:bg-gray-200 dark:hover:bg-[#2a2a2a]'}`}>
              <FaBook /> My Library
            </NavLink>
            <NavLink to="/dashboard/contributions" className={({ isActive }) => `flex items-center gap-2 py-2 px-4 rounded ${isActive ? 'text-[#A72939] bg-white dark:bg-[#2a2a2a]' : 'hover:bg-gray-200 dark:hover:bg-[#2a2a2a]'}`}>
              <FaFolder /> My Contributions
            </NavLink>
            <button
              onClick={() => setShowFavorites(!showFavorites)}
              className="flex items-center justify-between w-full py-2 px-4 hover:bg-gray-200 dark:hover:bg-[#2a2a2a] rounded text-sm font-medium"
            >
              <span className="flex items-center gap-2">
                <FaHeart /> My Favorites
              </span>
              <FaChevronDown className={`transition transform ${showFavorites ? 'rotate-180' : 'rotate-0'}`} />
            </button>
            {showFavorites && (
              <div className="ml-6 mt-2 space-y-2">
                <NavLink to="/dashboard/favorites/pictures" className={({ isActive }) => `flex items-center gap-2 text-sm px-4 py-1 rounded ${isActive ? 'text-[#A72939]' : 'text-gray-700 dark:text-white'} hover:text-[#A72939]`}>
                  <FaRegImage /> Pictures
                </NavLink>
                <NavLink to="/dashboard/favorites/literature" className={({ isActive }) => `flex items-center gap-2 text-sm px-4 py-1 rounded ${isActive ? 'text-[#A72939]' : 'text-gray-700 dark:text-white'} hover:text-[#A72939]`}>
                  <FaRegFileAlt /> Literature
                </NavLink>
              </div>
            )}
          </div>

          <div className="mb-4">
            <h3 className="text-sm font-semibold mb-2 text-gray-500 uppercase tracking-wide">Play</h3>
            <button
              onClick={() => setShowQuips(!showQuips)}
              className="flex items-center justify-between w-full py-2 px-4 hover:bg-gray-200 dark:hover:bg-[#2a2a2a] rounded text-sm font-medium"
            >
              <span className="flex items-center gap-2">
                <FaTheaterMasks /> Quip Crew
              </span>
              <FaChevronDown className={`transition transform ${showQuips ? 'rotate-180' : 'rotate-0'}`} />
            </button>
            {showQuips && (
              <div className="ml-6 mt-2 space-y-1">
                {QUIP_LINKS.map((q) => (
                  <NavLink
                    key={q.to}
                    to={q.to}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) => `block text-sm px-4 py-1 rounded ${isActive ? 'text-[#A72939]' : 'text-gray-700 dark:text-white'} hover:text-[#A72939]`}
                  >
                    {q.label}
                  </NavLink>
                ))}
              </div>
            )}
            <NavLink
              to="/dashboard/plaidmagen"
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) => `flex items-center gap-2 py-2 px-4 rounded ${isActive ? 'text-[#A72939] bg-white dark:bg-[#2a2a2a]' : 'hover:bg-gray-200 dark:hover:bg-[#2a2a2a]'}`}
            >
              <FaCameraRetro /> PlaidMaGen
            </NavLink>
            <NavLink
              to="/dashboard/subscription"
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) => `flex items-center gap-2 py-2 px-4 rounded ${isActive ? 'text-[#A72939] bg-white dark:bg-[#2a2a2a]' : 'hover:bg-gray-200 dark:hover:bg-[#2a2a2a]'}`}
            >
              <FaCreditCard /> Subscription
            </NavLink>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-300 dark:border-gray-600 bg-[#F8F6F3] dark:bg-[#212121]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={profileImg} alt="User" className="w-10 h-10 rounded-full object-cover border" />
              <div>
                <p className="text-sm font-medium">{user?.full_name || user?.username || user?.email || 'Guest'}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email || ''}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="rounded-full p-2 bg-[#A72939] text-white">
              <FaSignOutAlt />
            </button>

          </div>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-[#F8F6F3] dark:bg-[#212121] text-[#1f1f1f] dark:text-white p-6 pt-24 shadow-md dark:shadow-xl fixed top-0 left-0 bottom-0 z-30">
        <div className="mx-auto flex items-center gap-2 justify-center mb-6">
          <FaThLarge className="text-[#A72939] text-2xl" />
          <h2 className="text-xl font-bold text-[#A72939] text-center w-full">HUB</h2>
        </div>
        <nav className="flex flex-col gap-4">
          <NavLink to="/dashboard/gallery" className={({ isActive }) => `flex items-center gap-3 px-2 py-[6px] rounded ${isActive ? 'text-[#A72939] font-semibold' : 'hover:bg-gray-200 dark:hover:bg-[#2a2a2a]'}`}>
            <FaImages /> My Gallery
          </NavLink>
          <NavLink to="/dashboard/library" className={({ isActive }) => `flex items-center gap-3 px-2 py-[6px] rounded ${isActive ? 'text-[#A72939] font-semibold' : 'hover:bg-gray-200 dark:hover:bg-[#2a2a2a]'}`}>
            <FaBook /> My Library
          </NavLink>
          <NavLink to="/dashboard/contributions" className={({ isActive }) => `flex items-center gap-3 px-2 py-[6px] rounded ${isActive ? 'text-[#A72939] font-semibold' : 'hover:bg-gray-200 dark:hover:bg-[#2a2a2a]'}`}>
            <FaFolder /> My Contributions
          </NavLink>
          <div>
            <button
              onClick={() => setShowFavorites(!showFavorites)}
              className="flex items-center justify-between w-full py-[6px] px-2 hover:bg-gray-200 dark:hover:bg-[#2a2a2a] rounded text-sm font-medium"
            >
              <span className="flex items-center gap-2">
                <FaHeart /> My Favorites
              </span>
              <FaChevronDown className={`transition transform ${showFavorites ? 'rotate-180' : 'rotate-0'}`} />
            </button>
            {showFavorites && (
              <div className="ml-6 mt-2 space-y-2">
                <NavLink to="/dashboard/favorites/pictures" className={({ isActive }) => `flex items-center gap-2 text-sm px-2 py-1 rounded ${isActive ? 'text-[#A72939]' : 'text-gray-700 dark:text-white'} hover:text-[#A72939]`}>
                  <FaRegImage /> Pictures
                </NavLink>
                <NavLink to="/dashboard/favorites/literature" className={({ isActive }) => `flex items-center gap-2 text-sm px-2 py-1 rounded ${isActive ? 'text-[#A72939]' : 'text-gray-700 dark:text-white'} hover:text-[#A72939]`}>
                  <FaRegFileAlt /> Literature
                </NavLink>
              </div>
            )}
          </div>

          <div className="pt-2 mt-2 border-t border-gray-300 dark:border-gray-600">
            <button
              onClick={() => setShowQuips(!showQuips)}
              className="flex items-center justify-between w-full py-[6px] px-2 hover:bg-gray-200 dark:hover:bg-[#2a2a2a] rounded text-sm font-medium"
            >
              <span className="flex items-center gap-2">
                <FaTheaterMasks /> Quip Crew
              </span>
              <FaChevronDown className={`transition transform ${showQuips ? 'rotate-180' : 'rotate-0'}`} />
            </button>
            {showQuips && (
              <div className="ml-6 mt-2 space-y-1">
                {QUIP_LINKS.map((q) => (
                  <NavLink
                    key={q.to}
                    to={q.to}
                    className={({ isActive }) => `block text-sm px-2 py-1 rounded ${isActive ? 'text-[#A72939]' : 'text-gray-700 dark:text-white'} hover:text-[#A72939]`}
                  >
                    {q.label}
                  </NavLink>
                ))}
              </div>
            )}
            <NavLink
              to="/dashboard/plaidmagen"
              className={({ isActive }) => `flex items-center gap-3 px-2 py-[6px] rounded ${isActive ? 'text-[#A72939] font-semibold' : 'hover:bg-gray-200 dark:hover:bg-[#2a2a2a]'}`}
            >
              <FaCameraRetro /> PlaidMaGen
            </NavLink>
            <NavLink
              to="/dashboard/subscription"
              className={({ isActive }) => `flex items-center gap-3 px-2 py-[6px] rounded ${isActive ? 'text-[#A72939] font-semibold' : 'hover:bg-gray-200 dark:hover:bg-[#2a2a2a]'}`}
            >
              <FaCreditCard /> Subscription
            </NavLink>
          </div>
        </nav>
        <div className="mt-auto pt-4 border-t border-gray-300 dark:border-gray-600">
          <div className="flex items-center gap-3">
            <img src={profileImg} alt="User" className="w-10 h-10 rounded-full object-cover border" />
            <div>
              <p className="text-sm font-medium">{user?.full_name || 'John Doe'}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Pro Plan</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Topbar */}
      <header className="w-full bg-[#F8F6F3] dark:bg-[#1a1a1a] shadow-md py-4 px-6 flex justify-between items-center z-50 fixed top-0 left-0 right-0">
        <div className="text-2xl font-bold text-[#A72939] dark:text-white font-[YoungSerif]">
          PLAIDLIBS
        </div>
        <div className="flex items-center gap-4 md:hidden">
          <FaBell className="text-gray-600 dark:text-gray-300 text-lg cursor-pointer" />
          <button onClick={toggleTheme} className="text-gray-700 dark:text-white text-xl">
            {theme === "dark" ? <FaSun /> : <FaMoon />}
          </button>
          <button onClick={() => setDrawerOpen(true)} className="text-xl text-[#A72939] dark:text-white">
            <FaBars />
          </button>
        </div>
        <div className="hidden md:flex items-center gap-6">
          <NavLink to="/home" className={({ isActive }) => `text-sm font-medium ${isActive ? 'text-[#A72939]' : 'text-gray-700 dark:text-white'} hover:text-[#A72939]`}>
            Home
          </NavLink>
          <NavLink to="/contribute" className={({ isActive }) => `text-sm font-medium ${isActive ? 'text-[#A72939]' : 'text-gray-700 dark:text-white'} hover:text-[#A72939]`}>
            Contribute
          </NavLink>
          <NavLink to="/discover" className={({ isActive }) => `text-sm font-medium ${isActive ? 'text-[#A72939]' : 'text-gray-700 dark:text-white'} hover:text-[#A72939]`}>
            Discover
          </NavLink>
          <FaBell className="text-gray-600 dark:text-gray-300 text-lg cursor-pointer" />
          <button onClick={toggleTheme} className="text-gray-700 dark:text-white text-xl">
            {theme === "dark" ? <FaSun /> : <FaMoon />}
          </button>
          <button onClick={handleLogout} className="rounded-full cursor-pointer px-4 py-2 bg-[#A72939] text-white text-sm font-medium">
            Logout
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex h-full pt-16 overflow-hidden md:pl-64">
        <main
          className="flex-1 overflow-y-auto relative text-[#1f1f1f] dark:text-white"
          style={{
            backgroundImage: `url(${backgroundImg})`,
            backgroundSize: 'cover',
            backgroundAttachment: 'fixed',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
          }}
        >
          <div className="p-6 bg-white/94 dark:bg-black/92 min-h-full">
            {children}
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
