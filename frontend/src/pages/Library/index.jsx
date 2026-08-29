import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api';
import useMe from '../../hooks/useMe';
import UsageMeter from '../../components/UsageMeter';
import { LibrarySkeleton } from '../../components/Skeleton';
import { FaTimes, FaHeart, FaRegHeart } from 'react-icons/fa';

// Render modal/overlay content at the document root so `fixed inset-0` is
// relative to the viewport — escapes the dashboard's nested stacking context
// (the fixed topbar/sidebar would otherwise paint over the overlay).
function ModalPortal({ children }) {
  if (typeof document === 'undefined') return null;
  return createPortal(children, document.body);
}

// Defensively coerce any "story" shape into a flat string before rendering.
const coerceStoryText = (val) => {
  if (typeof val === 'string') return val;
  if (Array.isArray(val)) {
    return val
      .map((item) => {
        if (item == null) return '';
        if (typeof item === 'string') return item;
        if (typeof item === 'object') {
          return (
            item.text || item.body || item.content || item.story || item.paragraph ||
            item.line || item.caption || item.description || item.value ||
            (item.title ? `${item.title}\n` : '') || ''
          );
        }
        return String(item);
      })
      .filter(Boolean)
      .join('\n\n');
  }
  if (val && typeof val === 'object') {
    return val.text || val.body || val.content || val.story || '';
  }
  return val == null ? '' : String(val);
};

// Story body renderer — same logic as QuipChat: split on \n\n, treat \n as <br>,
// turn **bold** markers into <strong>.
const renderStoryBody = (text) => {
  text = coerceStoryText(text);
  const renderInline = (t) =>
    t.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
      p.startsWith('**') && p.endsWith('**')
        ? <strong key={i} className="text-[#b88500] dark:text-[#f0c060]">{p.slice(2, -2)}</strong>
        : <span key={i}>{p}</span>
    );
  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return paragraphs.map((p, pi) => {
    const lines = p.split(/\n/);
    return (
      <p key={pi} className="mb-4 last:mb-0">
        {lines.map((line, li) => (
          <span key={li}>
            {renderInline(line)}
            {li < lines.length - 1 && <br />}
          </span>
        ))}
      </p>
    );
  });
};

function StoryModal({ story, onClose, onToggleFavorite }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  if (!story) return null;
  const body = story.smoothed_text || story.assembled_html || story.body || '';
  const meta = [story.games?.quip_id, story.games?.style, story.games?.genre, story.games?.absurdity]
    .filter(Boolean)
    .join(' · ');

  return (
    <ModalPortal>
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#1f1f1f] rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 sm:px-8 pt-6 pb-4 border-b border-gray-100 dark:border-gray-700">
          <div className="min-w-0">
            <h2 className="text-2xl font-[YoungSerif] text-[#A72939] dark:text-[#ff6b7d] leading-tight">
              {story.title || 'Untitled'}
            </h2>
            {meta && <p className="text-xs text-gray-500 mt-2">{meta}{story.word_count ? ` · ${story.word_count} words` : ''}</p>}
            <div className="text-xs text-gray-400 mt-1 flex items-center gap-2 flex-wrap">
              {story.created_at && <span>{new Date(story.created_at).toLocaleString()}</span>}
              {story.remix_type && story.remix_type !== 'original' && (
                <span className="px-2 py-0.5 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 rounded-full">
                  {story.remix_type}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0 -mr-2">
            <button
              onClick={() => onToggleFavorite?.(story)}
              aria-label={story.saved ? 'Remove from favorites' : 'Add to favorites'}
              title={story.saved ? 'Remove from favorites' : 'Add to favorites'}
              className={`w-9 h-9 flex items-center justify-center rounded-full transition ${
                story.saved
                  ? 'text-[#A72939] hover:bg-gray-100 dark:hover:bg-gray-800'
                  : 'text-gray-400 hover:text-[#A72939] hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {story.saved ? <FaHeart /> : <FaRegHeart />}
            </button>
            <button
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 flex items-center justify-center rounded-full text-gray-400 hover:text-[#A72939] hover:bg-gray-100 dark:hover:text-[#ff6b7d] dark:hover:bg-gray-800 transition"
            >
              <FaTimes />
            </button>
          </div>
        </div>
        <div className="overflow-y-auto px-6 sm:px-8 py-6">
          <div className="max-w-prose mx-auto text-[15px] leading-7 text-[#2a2a2a] dark:text-gray-200">
            {body ? renderStoryBody(body) : <p className="text-gray-500 italic">Story body is empty.</p>}
          </div>
        </div>
      </div>
    </div>
    </ModalPortal>
  );
}

async function toBlobUrl(url) {
  const r = await fetch(url, { mode: 'cors' });
  const blob = await r.blob();
  return URL.createObjectURL(blob);
}

async function downloadImage(url, filename = 'plaidmaggen.png') {
  try {
    const obj = await toBlobUrl(url);
    const a = document.createElement('a');
    a.href = obj;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(obj), 4000);
  } catch (_err) {
    window.open(url, '_blank');
  }
}

async function openFullSize(url) {
  try {
    const obj = await toBlobUrl(url);
    window.open(obj, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(obj), 60000);
  } catch (_err) {
    window.open(url, '_blank');
  }
}

// Progressive image: paints the (already-cached) thumbnail instantly as a
// blurred placeholder, then fades in the full-resolution original once it loads.
// Falls back gracefully when no thumbnail exists.
function ProgressiveImage({ thumbUrl, fullUrl, alt, className }) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);

  // A cached full image can finish before React attaches onLoad — detect it.
  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, [fullUrl]);

  return (
    <div className="relative">
      {thumbUrl && !loaded && (
        <img
          src={thumbUrl}
          alt=""
          aria-hidden
          className={`absolute inset-0 w-full h-full object-contain rounded-xl blur-lg scale-105 ${className}`}
        />
      )}
      {thumbUrl && !loaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="w-8 h-8 border-2 border-white/40 border-t-white rounded-full animate-spin" />
        </div>
      )}
      <img
        ref={imgRef}
        src={fullUrl}
        alt={alt}
        onLoad={() => setLoaded(true)}
        className={`w-full object-contain rounded-xl shadow-2xl bg-black transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      />
    </div>
  );
}

function ImageModal({ image, onClose, onToggleFavorite }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  if (!image) return null;

  return (
    <ModalPortal>
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={onClose}>
      <div className="max-w-5xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-3">
          {image.public_url && (
            <div className="flex gap-2">
              <button
                onClick={() => downloadImage(image.public_url, `plaidmaggen-${image.id || Date.now()}.png`)}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded text-sm"
              >⬇ Download</button>
              <button
                onClick={() => openFullSize(image.public_url)}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded text-sm"
              >↗ Open full size</button>
            </div>
          )}
          <div className="flex items-center gap-3 ml-auto">
            <button
              onClick={() => onToggleFavorite?.(image)}
              aria-label={image.saved ? 'Remove from favorites' : 'Add to favorites'}
              title={image.saved ? 'Remove from favorites' : 'Add to favorites'}
              className={`text-xl transition ${image.saved ? 'text-[#ff6b7d]' : 'text-white/90 hover:text-[#ff6b7d]'}`}
            >
              {image.saved ? <FaHeart /> : <FaRegHeart />}
            </button>
            <button onClick={onClose} className="text-white text-2xl hover:text-orange-400"><FaTimes /></button>
          </div>
        </div>
        {image.public_url ? (
          <ProgressiveImage
            thumbUrl={image.thumb_url}
            fullUrl={image.public_url}
            alt={image.prompt}
            className="max-h-[75vh]"
          />
        ) : (
          <div className="bg-[#2a2a2a] text-gray-300 p-12 rounded-xl text-center">
            Image stored at <code className="text-xs">{image.b2_key}</code> — public URL not available.
          </div>
        )}
        <div className="mt-3 text-gray-200 text-sm bg-black/40 rounded-lg p-3">
          {image.prompt}
        </div>
      </div>
    </div>
    </ModalPortal>
  );
}

// Generic confirm dialog used before flipping a story's public/private state.
function ConfirmDialog({ open, title, message, confirmLabel, tone = 'primary', busy, onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onCancel]);

  if (!open) return null;

  const confirmClass =
    tone === 'danger'
      ? 'bg-gray-700 hover:bg-gray-800 text-white'
      : 'bg-[#A72939] hover:bg-[#8d1f2d] text-white';

  return (
    <ModalPortal>
      <div
        className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={busy ? undefined : onCancel}
      >
        <div
          className="bg-white dark:bg-[#1f1f1f] rounded-2xl w-full max-w-md shadow-2xl border border-gray-200 dark:border-gray-700 p-6"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className="text-lg font-semibold font-[YoungSerif] text-[#A72939] dark:text-[#ff6b7d] mb-2">
            {title}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{message}</p>
          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={onCancel}
              disabled={busy}
              className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={busy}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition disabled:opacity-60 ${confirmClass}`}
            >
              {busy ? 'Working…' : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
}

const isOriginal = (s) => (s.remix_type || 'original') === 'original';
const NONE = () => false;
const ALL = () => true;

// Sidebar sections map to the same Library page via ?tab=. Each section picks
// which stories and which images it shows; Favorites shows both (saved only).
const SECTIONS = [
  { id: 'library', label: 'My Library', stories: ALL, images: NONE,
    empty: 'No stories yet — generate one from a Quip page.' },
  { id: 'gallery', label: 'My Gallery', stories: NONE, images: ALL,
    empty: 'No images yet — try PlaidMagGen.' },
  { id: 'contributions', label: 'My Contributions', stories: isOriginal, images: NONE,
    empty: 'No original stories yet — create one to see it here.' },
  { id: 'favorites', label: 'My Favorites', stories: (s) => !!s.saved, images: (i) => !!i.saved,
    empty: 'No favorites yet — tap the heart on a story or image.' },
];

export default function Library() {
  const { me, isLoggedIn } = useMe();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const section = SECTIONS.find((s) => s.id === tabParam) || SECTIONS[0];
  const setTab = (id) => setSearchParams(id === 'library' ? {} : { tab: id });
  const [data, setData] = useState({ stories: [], images: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [openStory, setOpenStory] = useState(null);
  const [openImage, setOpenImage] = useState(null);
  const [confirmStory, setConfirmStory] = useState(null); // story pending public/private flip
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) return;
    (async () => {
      setLoading(true);
      try {
        const lib = await api.library();
        setData(lib || { stories: [], images: [] });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [isLoggedIn]);

  const countFor = (s) =>
    data.stories.filter(s.stories).length + data.images.filter(s.images).length;
  const visibleStories = data.stories.filter(section.stories);
  const visibleImages = data.images.filter(section.images);

  // Toggle story favorite (save/unsave) with optimistic UI; revert on failure.
  const toggleFavorite = async (story, e) => {
    e?.stopPropagation();
    const next = !story.saved;
    const apply = (saved) =>
      setData((d) => ({
        ...d,
        stories: d.stories.map((s) =>
          s.id === story.id
            ? { ...s, saved, saved_at: saved ? new Date().toISOString() : null }
            : s
        ),
      }));
    apply(next);
    setOpenStory((os) => (os && os.id === story.id ? { ...os, saved: next } : os));
    try {
      if (next) await api.saveStory(story.id);
      else await api.unsaveStory(story.id);
    } catch (err) {
      apply(!next); // revert
      setOpenStory((os) => (os && os.id === story.id ? { ...os, saved: !next } : os));
      setError(err.message);
    }
  };

  // Open the confirm dialog before flipping a story's public/private state.
  const requestToggleVisibility = (story, e) => {
    e?.stopPropagation();
    setConfirmStory(story);
  };

  // Confirmed: flip the story's public/private visibility (optimistic; revert on failure).
  const confirmToggleVisibility = async () => {
    const story = confirmStory;
    if (!story) return;
    const next = !(story.is_public ?? true);
    const apply = (is_public) =>
      setData((d) => ({
        ...d,
        stories: d.stories.map((s) => (s.id === story.id ? { ...s, is_public } : s)),
      }));
    setConfirmBusy(true);
    apply(next);
    try {
      if (next) await api.makeStoryPublic(story.id);
      else await api.makeStoryPrivate(story.id);
      setConfirmStory(null);
    } catch (err) {
      apply(!next); // revert
      setError(err.message);
      setConfirmStory(null);
    } finally {
      setConfirmBusy(false);
    }
  };

  // Toggle image favorite — same optimistic pattern against the images list.
  const toggleImageFavorite = async (image, e) => {
    e?.stopPropagation();
    const next = !image.saved;
    const apply = (saved) =>
      setData((d) => ({
        ...d,
        images: d.images.map((i) =>
          i.id === image.id
            ? { ...i, saved, saved_at: saved ? new Date().toISOString() : null }
            : i
        ),
      }));
    apply(next);
    setOpenImage((oi) => (oi && oi.id === image.id ? { ...oi, saved: next } : oi));
    try {
      if (next) await api.favoriteImage(image.id);
      else await api.unfavoriteImage(image.id);
    } catch (err) {
      apply(!next); // revert
      setOpenImage((oi) => (oi && oi.id === image.id ? { ...oi, saved: !next } : oi));
      setError(err.message);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#F4F1E9] dark:bg-[#1a1a1a] text-[#1f1f1f] dark:text-white px-4 md:px-12 py-10">
        <h1 className="text-3xl font-bold mb-2 font-[YoungSerif] text-[#A72939]">My Library</h1>
        <p className="text-gray-600 dark:text-gray-300">
          <Link to="/login" className="underline">Sign in</Link> to see your saved stories and images.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F1E9] dark:bg-[#1a1a1a] text-[#1f1f1f] dark:text-white px-4 md:px-12 py-10">
      <div className="flex flex-col lg:flex-row gap-6 mb-8 max-w-6xl mx-auto">
        <div className="flex-1">
          <h1 className="text-3xl md:text-4xl font-bold font-[YoungSerif] text-[#A72939] mb-2">{section.label}</h1>
          <p className="text-gray-600 dark:text-gray-300">Every story and image you've saved.</p>
        </div>
        <div className="w-full lg:w-80">
          <UsageMeter me={me} />
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="flex gap-2 mb-4 border-b border-gray-300 dark:border-gray-700 overflow-x-auto">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setTab(s.id)}
              className={`px-4 py-2 font-medium whitespace-nowrap ${
                section.id === s.id
                  ? 'text-[#A72939] border-b-2 border-[#A72939]'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              {s.label} ({countFor(s)})
            </button>
          ))}
        </div>

        {loading && <LibrarySkeleton items={section.id === 'gallery' ? 6 : 4} />}
        {error && <p className="text-red-500">{error}</p>}

        {!loading && visibleStories.length === 0 && visibleImages.length === 0 && (
          <p className="text-gray-500">{section.empty}</p>
        )}

        {!loading && visibleStories.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleStories.map((s) => (
              <div
                key={s.id}
                onClick={() => setOpenStory(s)}
                className="relative text-left bg-white dark:bg-[#2a2a2a] rounded-lg p-5 border border-gray-200 dark:border-gray-700 hover:border-[#A72939] dark:hover:border-[#ff6b7d] hover:shadow-md transition cursor-pointer"
              >
                <button
                  onClick={(e) => toggleFavorite(s, e)}
                  aria-label={s.saved ? 'Remove from favorites' : 'Add to favorites'}
                  title={s.saved ? 'Remove from favorites' : 'Add to favorites'}
                  className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full transition ${
                    s.saved
                      ? 'text-[#A72939]'
                      : 'text-gray-300 hover:text-[#A72939]'
                  }`}
                >
                  {s.saved ? <FaHeart /> : <FaRegHeart />}
                </button>
                <div className="flex items-baseline justify-between mb-2 pr-8">
                  <h3 className="font-semibold font-[YoungSerif] text-[#A72939] dark:text-[#ff6b7d] text-lg">{s.title}</h3>
                  <span className="text-xs text-gray-500">
                    {new Date(s.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mb-2">
                  {[s.games?.quip_id, s.games?.style, s.games?.genre, s.games?.absurdity]
                    .filter(Boolean)
                    .join(' · ')}
                  {s.word_count ? ` · ${s.word_count} words` : ''}
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap line-clamp-6 text-gray-800 dark:text-gray-200">
                  {(s.smoothed_text || s.assembled_html || '').replace(/\*\*/g, '')}
                </p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => requestToggleVisibility(s, e)}
                      title={(s.is_public ?? true) ? 'Public — click to make private' : 'Private — click to make public'}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition ${
                        (s.is_public ?? true)
                          ? 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-300'
                          : 'bg-gray-200 text-gray-600 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {(s.is_public ?? true) ? '🌐 Public' : '🔒 Private'}
                    </button>
                    {(s.is_public ?? true) && (
                      <span className="text-[11px] text-gray-400">
                        ♥ {s.like_count ?? 0} · 👁 {s.view_count ?? 0}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#A72939] dark:text-[#ff6b7d] font-semibold">Read full story →</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && visibleImages.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {visibleImages.map((img) => (
              <div
                key={img.id}
                onClick={() => setOpenImage(img)}
                className="relative text-left bg-white dark:bg-[#2a2a2a] rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 hover:border-[#A72939] dark:hover:border-[#ff6b7d] transition cursor-pointer"
              >
                <button
                  onClick={(e) => toggleImageFavorite(img, e)}
                  aria-label={img.saved ? 'Remove from favorites' : 'Add to favorites'}
                  title={img.saved ? 'Remove from favorites' : 'Add to favorites'}
                  className={`absolute top-2 right-2 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-black/40 backdrop-blur-sm transition ${
                    img.saved ? 'text-[#ff6b7d]' : 'text-white/90 hover:text-[#ff6b7d]'
                  }`}
                >
                  {img.saved ? <FaHeart /> : <FaRegHeart />}
                </button>
                {img.thumb_url || img.public_url ? (
                  <img
                    src={img.thumb_url || img.public_url}
                    alt={img.prompt}
                    loading="lazy"
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 flex items-center justify-center bg-gray-100 dark:bg-[#1f1f1f] text-xs text-gray-400 text-center px-3">
                    {img.b2_key ? img.b2_key.split('/').pop() : 'image'}
                  </div>
                )}
                <div className="p-3">
                  <p className="text-xs text-gray-500 mb-1">
                    {new Date(img.created_at).toLocaleDateString()} · {img.size}
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-200 line-clamp-2">{img.prompt}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {openStory && (
        <StoryModal
          story={openStory}
          onClose={() => setOpenStory(null)}
          onToggleFavorite={toggleFavorite}
        />
      )}
      {openImage && (
        <ImageModal
          image={openImage}
          onClose={() => setOpenImage(null)}
          onToggleFavorite={toggleImageFavorite}
        />
      )}

      <ConfirmDialog
        open={!!confirmStory}
        busy={confirmBusy}
        title={(confirmStory?.is_public ?? true) ? 'Make this story private?' : 'Make this story public?'}
        message={
          (confirmStory?.is_public ?? true)
            ? 'It will be removed from Discover and the community feed. Only you will be able to see it, and existing likes and views will be hidden.'
            : 'It will appear in Discover and the community feed, where anyone can read, like, and favorite it.'
        }
        confirmLabel={(confirmStory?.is_public ?? true) ? 'Make private' : 'Make public'}
        tone={(confirmStory?.is_public ?? true) ? 'danger' : 'primary'}
        onConfirm={confirmToggleVisibility}
        onCancel={() => { if (!confirmBusy) setConfirmStory(null); }}
      />
    </div>
  );
}
