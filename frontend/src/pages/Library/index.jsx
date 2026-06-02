import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import useMe from '../../hooks/useMe';
import UsageMeter from '../../components/UsageMeter';
import { LibrarySkeleton } from '../../components/Skeleton';
import { FaTimes } from 'react-icons/fa';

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

function StoryModal({ story, onClose }) {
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
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#1f1f1f] rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white dark:bg-[#1f1f1f] border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-[YoungSerif] text-[#A72939] dark:text-[#ff6b7d]">
              {story.title || 'Untitled'}
            </h2>
            {meta && <div className="text-xs text-gray-500 mt-1">{meta}{story.word_count ? ` · ${story.word_count} words` : ''}</div>}
            <div className="text-xs text-gray-400 mt-0.5">
              {story.created_at && new Date(story.created_at).toLocaleString()}
              {story.remix_type && story.remix_type !== 'original' && (
                <span className="ml-2 px-2 py-0.5 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300 rounded-full">
                  {story.remix_type}
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-[#A72939] dark:hover:text-[#ff6b7d] text-xl flex-shrink-0">
            <FaTimes />
          </button>
        </div>
        <div className="px-6 py-6 text-[#1f1f1f] dark:text-gray-200 leading-relaxed text-base">
          {body ? renderStoryBody(body) : <p className="text-gray-500 italic">Story body is empty.</p>}
        </div>
      </div>
    </div>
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

function ImageModal({ image, onClose }) {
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
          <button onClick={onClose} className="text-white text-2xl hover:text-orange-400 ml-auto"><FaTimes /></button>
        </div>
        {image.public_url ? (
          <img src={image.public_url} alt={image.prompt} className="w-full max-h-[75vh] object-contain rounded-xl shadow-2xl bg-black" />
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
  );
}

export default function Library() {
  const { me, isLoggedIn } = useMe();
  const [tab, setTab] = useState('stories');
  const [data, setData] = useState({ stories: [], images: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [openStory, setOpenStory] = useState(null);
  const [openImage, setOpenImage] = useState(null);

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
          <h1 className="text-3xl md:text-4xl font-bold font-[YoungSerif] text-[#A72939] mb-2">My Library</h1>
          <p className="text-gray-600 dark:text-gray-300">Every story and image you've saved.</p>
        </div>
        <div className="w-full lg:w-80">
          <UsageMeter me={me} />
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="flex gap-2 mb-4 border-b border-gray-300 dark:border-gray-700">
          {['stories', 'images'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 font-medium capitalize ${
                tab === t
                  ? 'text-[#A72939] border-b-2 border-[#A72939]'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              {t} ({data[t]?.length || 0})
            </button>
          ))}
        </div>

        {loading && <LibrarySkeleton items={tab === 'images' ? 6 : 4} />}
        {error && <p className="text-red-500">{error}</p>}

        {tab === 'stories' && !loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.stories.length === 0 && (
              <p className="text-gray-500 col-span-2">No stories yet — generate one from a Quip page.</p>
            )}
            {data.stories.map((s) => (
              <button
                key={s.id}
                onClick={() => setOpenStory(s)}
                className="text-left bg-white dark:bg-[#2a2a2a] rounded-lg p-5 border border-gray-200 dark:border-gray-700 hover:border-[#A72939] dark:hover:border-[#ff6b7d] hover:shadow-md transition cursor-pointer"
              >
                <div className="flex items-baseline justify-between mb-2">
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
                <div className="mt-3 text-xs text-[#A72939] dark:text-[#ff6b7d] font-semibold">
                  Read full story →
                </div>
              </button>
            ))}
          </div>
        )}

        {tab === 'images' && !loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.images.length === 0 && (
              <p className="text-gray-500 col-span-3">No images yet — try PlaidMagGen.</p>
            )}
            {data.images.map((img) => (
              <button
                key={img.id}
                onClick={() => setOpenImage(img)}
                className="text-left bg-white dark:bg-[#2a2a2a] rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 hover:border-[#A72939] dark:hover:border-[#ff6b7d] transition cursor-pointer"
              >
                {img.public_url ? (
                  <img src={img.public_url} alt={img.prompt} className="w-full h-48 object-cover" />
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
              </button>
            ))}
          </div>
        )}
      </div>

      {openStory && <StoryModal story={openStory} onClose={() => setOpenStory(null)} />}
      {openImage && <ImageModal image={openImage} onClose={() => setOpenImage(null)} />}
    </div>
  );
}
