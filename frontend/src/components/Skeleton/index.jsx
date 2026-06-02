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
