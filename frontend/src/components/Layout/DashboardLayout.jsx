import { useState, useRef, useEffect } from "react";
import { Link, NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  FaBell,
  FaSignOutAlt,
  FaChevronDown,
  FaBars,
  FaTimes,
  FaFolderOpen,
  FaBookOpen,
  FaPlusSquare,
  FaHeart,
  FaCog,
  FaUserCircle,
  FaHome,
  FaPenFancy,
  FaMagic,
  FaFeatherAlt,
  FaComments,
} from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { avatarChanged, fetchUserProfile, logoutUser } from "../../redux/slices/authSlice";
import { useSnackbar } from "../../context/SnackbarContext";
import useMe from "../../hooks/useMe";
import { avatarSrc } from "../../lib/avatar";
import ErrorBoundary from "../ErrorBoundary";
import plaidPattern from "../../assets/plaid_pattern.png";
import plaidCracked from "../../assets/plaid_cracked.png";
import hubSparkle from "../../assets/hublogo.png";

const PRIMARY_NAV = [
  { to: "/dashboard", label: "Home", icon: FaHome, end: true },
  { to: "/dashboard/lib-ate", label: "Lib-Ate", icon: FaPenFancy, end: false },
  { to: "/dashboard/create", label: "Create", icon: FaFeatherAlt, end: false },
  { to: "/dashboard/plaidmagen", label: "PlaidMaGen", icon: FaMagic, end: false },
  { to: "/dashboard/chat", label: "PlaidChat", icon: FaComments, end: false },
];

const HUB_SECTIONS = [
  { id: "gallery", label: "My Gallery", icon: FaFolderOpen, to: "/dashboard/library?tab=gallery" },
  { id: "library", label: "My Library", icon: FaBookOpen, to: "/dashboard/library" },
  { id: "contributions", label: "My Contributions", icon: FaPlusSquare, to: "/dashboard/library?tab=contributions" },
  { id: "favorites", label: "My Favorites", icon: FaHeart, to: "/dashboard/library?tab=favorites" },
];

const navItemClass = ({ isActive }) =>
  `flex items-center gap-2.5 py-2 px-3 rounded-md text-[14px] transition ${
    isActive
      ? "text-[#A72939] bg-white/80 font-medium"
      : "text-gray-800 hover:bg-white/60"
  }`;

const PrimaryNav = ({ onNavigate }) => (
  <nav className="flex flex-col gap-1">
    {PRIMARY_NAV.map((n) => {
      const Icon = n.icon;
      return (
        <NavLink key={n.to} to={n.to} end={n.end} onClick={onNavigate} className={navItemClass}>
          <Icon className="text-[#A72939] text-[15px] flex-shrink-0" />
          <span className="truncate">{n.label}</span>
        </NavLink>
      );
    })}
  </nav>
);

const TOP_NAV = [
  { to: "/dashboard", label: "Home", end: true },
  { to: "/dashboard/contribute", label: "Contribute", end: false },
  { to: "/dashboard/discover", label: "Discover", end: false },
];

const SidebarSections = ({ onNavigate }) => {
  const location = useLocation();
  const currentTab = location.pathname.startsWith("/dashboard/library")
    ? new URLSearchParams(location.search).get("tab") || "library"
    : null;
  return (
    <nav className="flex flex-col gap-1">
      {HUB_SECTIONS.map((s) => {
        const Icon = s.icon;
        const isActive = currentTab === s.id;
        return (
          <Link
            key={s.id}
            to={s.to}
            onClick={onNavigate}
            className={`flex items-center gap-2.5 py-2 px-3 rounded-md text-[14px] transition ${
              isActive
                ? "text-[#A72939] bg-white/80 font-medium"
                : "text-gray-800 hover:bg-white/60"
            }`}
          >
            <Icon className="text-[#A72939] text-[15px] flex-shrink-0" />
            <span className="truncate">{s.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

const NotifBell = ({ count }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative"
        aria-label="Notifications"
      >
        <FaBell className="text-gray-600 text-lg hover:text-[#A72939]" />
        {count > 0 && (
          <span className="absolute -top-1 -right-1 bg-[#A72939] text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
            {count}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-xl shadow-lg border border-gray-100 z-50">
          <div className="p-3 border-b border-gray-100">
            <h4 className="font-semibold text-sm text-gray-800">Notifications</h4>
          </div>
          <div className="p-4 text-center text-[13px] text-gray-500">
            You're all caught up.
          </div>
        </div>
      )}
    </div>
  );
};

const ProfileDropdown = ({ user, plan: planSlug, planLoading, onLogout, onNavigate }) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const ref = useRef(null);
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);
  const name = user?.full_name || user?.username || user?.display_name || user?.email?.split("@")[0] || "Guest";
  // The auth user comes from Supabase and never carries a plan — it lives on the
  // profile row, so it has to come from /api/me. Don't fall back to "Free Plan"
  // while that's in flight or a subscriber sees the wrong tier on every load.
  const slug = planSlug || user?.plan || null;
  const plan = slug ? `${slug[0].toUpperCase()}${slug.slice(1)} Plan` : planLoading ? "\u2026" : "Free Plan";

  const go = (path) => {
    setOpen(false);
    onNavigate?.();
    navigate(path);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-white/60 transition"
      >
        <img
          src={avatarSrc(user)}
          alt={name}
          className="w-9 h-9 rounded-full object-cover border border-gray-200"
        />
        <div className="flex-1 text-left min-w-0">
          <p className="text-[13px] font-medium text-gray-800 leading-tight truncate">{name}</p>
          <p className="text-[11px] text-gray-500 leading-tight">{plan}</p>
        </div>
        <FaChevronDown className="text-gray-400 text-xs flex-shrink-0" />
      </button>
      {open && (
        <div className="absolute bottom-full mb-2 left-0 right-0 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
          <button
            onClick={() => go("/dashboard/profile")}
            className="w-full text-left px-3 py-2 text-[13px] text-gray-700 hover:bg-gray-50 flex items-center gap-2"
          >
            <FaUserCircle className="text-gray-500" /> Profile
          </button>
          <button
            onClick={() => go("/dashboard/subscription")}
            className="w-full text-left px-3 py-2 text-[13px] text-gray-700 hover:bg-gray-50 flex items-center gap-2"
          >
            <FaCog className="text-gray-500" /> Account & Plan
          </button>
          <div className="border-t border-gray-100 my-1" />
          <button
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="w-full text-left px-3 py-2 text-[13px] text-[#A72939] hover:bg-gray-50 flex items-center gap-2"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      )}
    </div>
  );
};

const DashboardLayout = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { showSnackbar } = useSnackbar();
  const drawerRef = useRef(null);
  const { accessToken, user } = useSelector((state) => state.auth);
  const { me, loading: meLoading } = useMe();
  const notifCount = 0;

  useEffect(() => {
    if (accessToken && (!user || !user.email)) dispatch(fetchUserProfile());
  }, [accessToken, user, dispatch]);

  // /api/me is the source of truth for the uploaded avatar; copy it into Redux
  // (which every avatar on the dashboard reads) each time it is fetched. Keyed on
  // `me` alone: this copy goes stale the moment the Profile page uploads, and
  // re-running on Redux changes would write the stale value back over the new one.
  useEffect(() => {
    if (me) dispatch(avatarChanged(me.user?.avatar_url ?? null));
  }, [me, dispatch]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handler = (e) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target)) setDrawerOpen(false);
    };
    if (drawerOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [drawerOpen]);

  const handleLogout = () => {
    dispatch(logoutUser());
    showSnackbar("Logged Out Successfully", "success");
    navigate("/");
  };

  return (
    <div className="h-screen overflow-hidden bg-[#F5F4F0]">
      {/* Topbar */}
      <header className="w-full bg-[#F8F6F3] py-3 px-6 flex justify-between items-center z-40 fixed top-0 left-0 right-0 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarCollapsed((v) => !v)}
            className="hidden md:flex w-8 h-8 items-center justify-center rounded text-gray-500 hover:bg-gray-100 hover:text-[#A72939]"
            aria-label="Toggle sidebar"
          >
            <FaBars className="text-sm" />
          </button>
          <Link
            to="/dashboard"
            className="text-xl font-bold text-[#A72939] font-[YoungSerif] tracking-wide hover:opacity-80 transition"
          >
            PLAID LIBS
          </Link>
        </div>

        <div className="flex items-center gap-4 md:hidden">
          <NotifBell count={notifCount} />
          <button
            onClick={() => setDrawerOpen(true)}
            className="text-xl text-[#A72939]"
            aria-label="Open menu"
          >
            <FaBars />
          </button>
        </div>

        <div className="hidden md:flex items-center gap-7">
          {TOP_NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `text-[14px] font-medium pb-1 ${
                  isActive
                    ? "text-[#A72939] border-b-2 border-[#A72939]"
                    : "text-gray-700 hover:text-[#A72939]"
                }`
              }
            >
              {n.label}
            </NavLink>
          ))}
          <NotifBell count={notifCount} />
          <button
            onClick={handleLogout}
            className="rounded-full px-5 py-1.5 bg-[#A72939] text-white text-[13px] font-medium hover:bg-[#8d1f2d] transition"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 md:hidden" />
      )}
      <div
        ref={drawerRef}
        className={`fixed top-0 right-0 h-full w-64 bg-[#F8F6F3] text-gray-800 z-[60] shadow-xl transform transition-transform duration-300 ${
          drawerOpen ? "translate-x-0" : "translate-x-full"
        } md:hidden`}
      >
        <div className="flex justify-between items-center px-5 py-4 border-b border-gray-200">
          <h2 className="text-base font-bold text-[#A72939]">Menu</h2>
          <button onClick={() => setDrawerOpen(false)} aria-label="Close menu">
            <FaTimes className="text-gray-700" />
          </button>
        </div>
        <div className="p-5 space-y-1 overflow-y-auto h-[calc(100%-128px)]">
          <PrimaryNav onNavigate={() => setDrawerOpen(false)} />
          <p className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            My Hub
          </p>
          <SidebarSections onNavigate={() => setDrawerOpen(false)} />
          <div className="pt-3 mt-3 border-t border-gray-200">
            {TOP_NAV.filter((n) => n.to !== "/dashboard").map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `block py-2 px-3 rounded text-[14px] ${
                    isActive ? "text-[#A72939] bg-white" : "hover:bg-gray-100"
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-gray-200 bg-[#F8F6F3]">
          <ProfileDropdown
            user={user}
            plan={me?.plan}
            planLoading={meLoading}
            onLogout={handleLogout}
            onNavigate={() => setDrawerOpen(false)}
          />
        </div>
      </div>

      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col bg-[#F8F6F3] pt-20 fixed top-0 left-0 bottom-0 z-30 border-r border-gray-100 transition-all duration-200 ${
          sidebarCollapsed ? "w-0 overflow-hidden" : "w-60 p-5 pt-20"
        }`}
      >
        {!sidebarCollapsed && (
          <>
            <Link
              to="/dashboard"
              className="flex items-center gap-2 mb-5 pl-1 hover:opacity-80 transition"
            >
              <img src={hubSparkle} alt="" className="w-6 h-6 object-contain" />
              <h2 className="text-lg font-bold text-gray-800 tracking-wide">HUB</h2>
            </Link>
            <div className="flex-1 overflow-y-auto -mr-2 pr-2">
              <PrimaryNav />
              <p className="px-3 pt-5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                My Hub
              </p>
              <SidebarSections />
            </div>
            <div className="pt-4 border-t border-gray-200">
              <ProfileDropdown user={user} plan={me?.plan} planLoading={meLoading} onLogout={handleLogout} />
            </div>
          </>
        )}
      </aside>

      {/* Main */}
      <div
        className={`flex h-full pt-14 overflow-hidden transition-all duration-200 ${
          sidebarCollapsed ? "md:pl-0" : "md:pl-60"
        }`}
      >
        <main
          className="flex-1 overflow-hidden relative bg-white"
          style={{
            backgroundImage: `url(${plaidPattern})`,
            backgroundRepeat: "repeat",
            backgroundSize: "320px",
          }}
        >
          <img
            src={plaidCracked}
            alt=""
            aria-hidden
            className="pointer-events-none absolute top-4 right-4 w-28 md:w-36 opacity-95 select-none z-0"
          />
          <div className="relative z-10 h-full overflow-y-auto">
            {/* Inner boundary: a crashing page keeps the sidebar, so the user can navigate away. */}
            <ErrorBoundary resetKey={location.pathname}>
              <Outlet />
            </ErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
