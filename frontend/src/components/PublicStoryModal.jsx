import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { FaTimes, FaHeart, FaRegHeart, FaEye } from 'react-icons/fa';
import { api } from '../lib/api';

// Renders a story body: split on \n\n, treat \n as <br>, **bold** → <strong>.
const renderBody = (text) => {
  const renderInline = (t) =>
    String(t).split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
      p.startsWith('**') && p.endsWith('**')
        ? <strong key={i} className="text-[#A72939]">{p.slice(2, -2)}</strong>
        : <span key={i}>{p}</span>
    );
  return String(text)
    .replace(/<[^>]+>/g, '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p, pi) => (
      <p key={pi} className="mb-4 last:mb-0">
        {p.split(/\n/).map((line, li, arr) => (
          <span key={li}>{renderInline(line)}{li < arr.length - 1 && <br />}</span>
        ))}
      </p>
    ));
};

// `pick` may be a real top-pick (has story_id) or a dummy entry (excerpt only).
export default function PublicStoryModal({ pick, onClose }) {
  const isLoggedIn = useSelector((s) => Boolean(s.auth.user && s.auth.accessToken));
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(pick?.like_count ?? 0);
  const [liking, setLiking] = useState(false);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);

  useEffect(() => {
    if (!pick?.story_id) return;
    let active = true;
    setLoading(true);
    // Count a view at most once per tab session (server also dedupes by user/IP).
    const seenKey = `pl_viewed_${pick.story_id}`;
    if (!sessionStorage.getItem(seenKey)) {
      api.trackStoryView(pick.story_id).catch(() => {});
      try { sessionStorage.setItem(seenKey, '1'); } catch { /* private mode */ }
    }
    api.publicStory(pick.story_id)
      .then((s) => {
        if (!active) return;
        setStory(s);
        setLiked(!!s.liked_by_me);
        setLikeCount(s.like_count ?? 0);
      })
      .catch((e) => { if (active) setError(e.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [pick]);

  const toggleLike = async () => {
    if (!pick?.story_id || liking) return;
    const next = !liked;
    setLiking(true);
    setLiked(next);
    setLikeCount((c) => Math.max(0, c + (next ? 1 : -1)));
    try {
      const res = next ? await api.likeStory(pick.story_id) : await api.unlikeStory(pick.story_id);
      if (typeof res?.like_count === 'number') setLikeCount(res.like_count);
    } catch (err) {
      setLiked(!next); // revert
      setLikeCount((c) => Math.max(0, c + (next ? -1 : 1)));
      setError(err.message);
    } finally {
      setLiking(false);
    }
  };

  if (!pick) return null;
  const title = story?.title || pick.title || 'Untitled';
  const author = story?.author_name || pick.author || pick.author_name || 'Anonymous';
  const viewCount = story?.view_count ?? pick.view_count ?? 0;
  // Real story → full body; dummy → its excerpt/description.
  const body = story?.body || pick.description || pick.excerpt || pick.summary || '';
  const canLike = isLoggedIn && !!pick.story_id; // only logged-in users, real stories

  return (
    <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white dark:bg-[#1f1f1f] rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 sm:px-8 pt-6 pb-4 border-b border-gray-100 dark:border-gray-700">
          <div className="min-w-0">
            <h2 className="text-2xl font-[YoungSerif] text-[#A72939] leading-tight">{title}</h2>
            <p className="text-xs text-gray-500 mt-1.5">by {author}</p>
            <div className="text-[11px] text-gray-400 mt-1 flex items-center gap-3">
              <span className="inline-flex items-center gap-1"><FaHeart className="text-[#A72939]" /> {likeCount}</span>
              <span className="inline-flex items-center gap-1"><FaEye /> {viewCount}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0 -mr-2">
            {canLike && (
              <button
                onClick={toggleLike}
                disabled={liking}
                aria-label={liked ? 'Unlike' : 'Like'}
                title={liked ? 'Unlike' : 'Like'}
                className={`h-9 px-3 flex items-center gap-1.5 rounded-full text-sm font-semibold transition disabled:opacity-60 ${
                  liked
                    ? 'bg-[#A72939] text-white hover:bg-[#8e1f2d]'
                    : 'text-[#A72939] hover:bg-[#A72939]/10 border border-[#A72939]/30'
                }`}
              >
                {liked ? <FaHeart /> : <FaRegHeart />} {likeCount}
              </button>
            )}
            <button
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 flex items-center justify-center rounded-full text-gray-400 hover:text-[#A72939] hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            >
              <FaTimes />
            </button>
          </div>
        </div>
        <div className="overflow-y-auto px-6 sm:px-8 py-6">
          {loading && <p className="text-gray-500 italic">Loading story…</p>}
          {error && <p className="text-red-500 text-sm">{error}</p>}
          {!loading && (
            <div className="max-w-prose mx-auto text-[15px] leading-7 text-[#2a2a2a] dark:text-gray-200">
              {body ? renderBody(body) : <p className="text-gray-500 italic">Story body is empty.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
