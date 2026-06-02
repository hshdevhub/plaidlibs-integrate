import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate, Navigate } from 'react-router-dom';
import QuipChat from '../../components/QuipChat';
import useMe from '../../hooks/useMe';
import { QuipChatSkeleton } from '../../components/Skeleton';
import { FaArrowLeft } from 'react-icons/fa';

const QUIP_META = {
  MacQuip:  { name: 'MacQuip™',     tagline: 'The Scottish Bard' },
  DJQWip:   { name: "DJ Q'Wip™",   tagline: "The Beat-Droppin' Quipmaster" },
  DonQuip:  { name: 'DonQuip™',     tagline: 'The Plaidfather' },
  ErrQuip:  { name: 'ErrQuip™',     tagline: 'The Glitch in the Narrative' },
  McQuip:   { name: 'McQuip™',      tagline: 'Chaos Bard of the Margins' },
  SoQuip:   { name: 'SoQuip™',      tagline: 'The Porchside Philosopher' },
};

// URL slugs (used by sidebar) map to canonical Quip IDs the backend understands.
const SLUG_TO_QUIP = {
  macquip:  'MacQuip',
  djquip:   'DJQWip',
  donquip:  'DonQuip',
  errquip:  'ErrQuip',
  mcquip:   'McQuip',
  soquip:   'SoQuip',
};

export default function Play() {
  const { quipId: slug } = useParams();
  const navigate = useNavigate();
  const { me, loading: meLoading, isLoggedIn } = useMe();
  const [showSkeleton, setShowSkeleton] = useState(true);

  const quipId = SLUG_TO_QUIP[slug?.toLowerCase()] || slug;
  const meta = QUIP_META[quipId];

  // Brief skeleton to let me + window settle (and to make the load feel deliberate, not janky).
  useEffect(() => {
    const t = setTimeout(() => setShowSkeleton(false), 350);
    return () => clearTimeout(t);
  }, []);

  if (!meta) return <Navigate to="/dashboard/library" replace />;

  return (
    <div className="min-h-screen bg-[#F4F1E9] dark:bg-[#1a1a1a] text-[#1f1f1f] dark:text-white px-4 md:px-12 py-6 md:py-10">
      <div className="flex items-center gap-4 mb-6 max-w-6xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 hover:text-[#A72939]"
        >
          <FaArrowLeft /> Back
        </button>
        <div className="flex-1">
          <h1 className="text-2xl md:text-3xl font-bold font-[YoungSerif] text-[#A72939]">
            {meta.name}
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">{meta.tagline}</p>
        </div>
        <Link
          to={`/dashboard/quip/${slug}`}
          className="text-sm text-gray-500 dark:text-gray-400 hover:text-[#A72939] underline"
        >
          View persona
        </Link>
      </div>

      <div className="max-w-6xl mx-auto">
        {showSkeleton || (meLoading && !me && isLoggedIn) ? (
          <QuipChatSkeleton />
        ) : (
          <QuipChat quipId={quipId} />
        )}
      </div>
    </div>
  );
}
