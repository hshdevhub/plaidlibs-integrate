import { FaLock, FaTimes } from "react-icons/fa";

// One banner for both upgrade paths: a locked Quip, or a spent story quota.
const UpgradeBanner = ({ title, message, onUpgrade, onDismiss }) => (
  <div className="max-w-2xl mx-auto w-full bg-[#FFF3F3] border border-[#A72939]/30 rounded-xl p-4 mb-4 flex items-start justify-between gap-4">
    <div className="flex gap-3 min-w-0">
      <FaLock className="text-[#A72939] mt-1 flex-shrink-0" />
      <div className="text-[14px] text-gray-800 min-w-0">
        <p className="font-semibold text-[#A72939]">{title}</p>
        <p className="text-[13px] text-gray-700">{message}</p>
      </div>
    </div>
    <div className="flex items-center gap-2 flex-shrink-0">
      <button
        onClick={onUpgrade}
        className="px-4 py-2 bg-[#A72939] text-white text-[13px] font-medium rounded-full hover:bg-[#8d1f2d] transition"
      >
        Upgrade
      </button>
      {onDismiss && (
        <button
          onClick={onDismiss}
          aria-label="Dismiss"
          className="w-8 h-8 rounded-full text-gray-400 hover:text-gray-700 hover:bg-white/70 flex items-center justify-center transition"
        >
          <FaTimes className="text-xs" />
        </button>
      )}
    </div>
  </div>
);

export default UpgradeBanner;
