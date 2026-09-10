import { Link, useLocation } from "react-router-dom";
import LandingLayout from "@/components/Layout/LandingLayout";

// Replaces the previous `<Navigate to="/" />` catch-all. Silently bouncing every
// unknown URL to the homepage hid broken internal links and made them
// effectively undebuggable — a mistyped `to=` looked like a working link.
const NotFound = () => {
  const { pathname } = useLocation();

  return (
    <LandingLayout>
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6 py-16">
        <p className="text-[#A72939] font-bold tracking-widest text-sm mb-3">404</p>
        <h1 className="text-3xl md:text-4xl font-bold text-black dark:text-white mb-4">
          This page doesn&apos;t exist
        </h1>
        <p className="text-gray-600 dark:text-gray-300 max-w-md mb-2">
          We couldn&apos;t find anything at
        </p>
        <code className="text-sm bg-gray-100 dark:bg-[#1f1f1f] text-black dark:text-white rounded px-3 py-1 mb-8 break-all">
          {pathname}
        </code>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            to="/"
            className="bg-[#A72939] hover:bg-[#871c2a] text-white px-6 py-2 rounded-full font-medium transition"
          >
            Back to home
          </Link>
          <Link
            to="/discover"
            className="border border-[#A72939] text-[#A72939] dark:text-white px-6 py-2 rounded-full font-medium transition hover:opacity-80"
          >
            Discover stories
          </Link>
        </div>
      </div>
    </LandingLayout>
  );
};

export default NotFound;
