import './skeleton.css';

export const SkelLine = ({ width = '100%', height = 14, style }) => (
  <span className="skel skel--line" style={{ width, height, ...(style || {}) }} />
);

export const SkelBlock = ({ height = 80, style }) => (
  <div className="skel skel--block" style={{ height, ...(style || {}) }} />
);

// Tailored skeleton mimicking the QuipChat panel.
export const QuipChatSkeleton = () => (
  <div className="quipchat quipchat--skeleton">
    <div className="quipchat__header">
      <SkelLine width="38%" height={28} />
      <div style={{ height: 10 }} />
      <SkelLine width="60%" height={14} />
      <div style={{ height: 12 }} />
      <SkelLine width="48%" height={20} />
    </div>
    <div className="quipchat__modes">
      <SkelBlock height={160} />
      <SkelBlock height={160} />
    </div>
  </div>
);

// Marketing: featured/staff picks cards (image left, text right).
export const PicksSkeleton = ({ items = 4, cols = 2 }) => (
  <div className={`grid grid-cols-1 ${cols === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-6`}>
    {Array.from({ length: items }).map((_, i) => (
      <div key={i} className="bg-white dark:bg-[#1f1f1f] rounded-xl shadow-md overflow-hidden flex h-64">
        <div className="w-1/3"><SkelBlock height="100%" style={{ borderRadius: 0 }} /></div>
        <div className="w-2/3 p-6">
          <SkelLine width="70%" height={18} />
          <div style={{ height: 10 }} />
          <SkelLine /><div style={{ height: 4 }} /><SkelLine width="90%" /><div style={{ height: 4 }} /><SkelLine width="60%" />
          <div style={{ height: 20 }} />
          <SkelLine width="40%" height={12} />
        </div>
      </div>
    ))}
  </div>
);

// Marketing: 3-up "Top-Rated Stories" cards.
export const TopRatedSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="bg-white dark:bg-[#1f1f1f] rounded-xl shadow-md p-6 text-left">
        <div className="flex items-center gap-3 mb-4">
          <span className="skel" style={{ width: 40, height: 40, borderRadius: 9999 }} />
          <div className="flex-1"><SkelLine width="50%" height={14} /><SkelLine width="30%" height={10} /></div>
        </div>
        <SkelLine width="70%" height={18} /><div style={{ height: 8 }} />
        <SkelLine /><div style={{ height: 4 }} /><SkelLine width="85%" />
      </div>
    ))}
  </div>
);

// Marketing: portrait + 2x2 landscape gallery.
export const GallerySkeleton = () => (
  <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 auto-rows-fr">
    {Array.from({ length: 5 }).map((_, i) => (
      <div key={i} className={i === 0 ? 'row-span-2' : ''}>
        <SkelBlock height={i === 0 ? 320 : 150} />
      </div>
    ))}
  </div>
);

// Tailored skeleton mimicking the Library page grid.
export const LibrarySkeleton = ({ items = 4 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    {Array.from({ length: items }).map((_, i) => (
      <div
        key={i}
        className="bg-white dark:bg-[#2a2a2a] rounded-lg p-5 border border-gray-200 dark:border-gray-700"
      >
        <SkelLine width="60%" height={20} />
        <div style={{ height: 10 }} />
        <SkelLine width="40%" height={12} />
        <div style={{ height: 14 }} />
        <SkelLine />
        <div style={{ height: 6 }} />
        <SkelLine width="92%" />
        <div style={{ height: 6 }} />
        <SkelLine width="80%" />
      </div>
    ))}
  </div>
);
