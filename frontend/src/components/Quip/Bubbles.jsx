export const QuipBubble = ({ quip, children }) => (
  <div className="flex gap-3">
    <img
      src={quip.logo}
      alt={quip.name}
      className="w-9 h-9 rounded-full object-cover flex-shrink-0 mt-0.5"
    />
    <div className="flex-1 text-[14.5px] text-gray-800 leading-relaxed">{children}</div>
  </div>
);

export const UserBubble = ({ userImg, children }) => (
  <div className="flex gap-3">
    <img
      src={userImg}
      alt="You"
      className="w-9 h-9 rounded-full object-cover flex-shrink-0 mt-0.5"
    />
    <div className="flex-1 bg-gray-100 rounded-lg px-4 py-2 text-[14.5px] text-gray-800">
      {children}
    </div>
  </div>
);

export const TypingDots = ({ quip }) => (
  <div className="flex gap-3">
    <img
      src={quip.logo}
      alt={quip.name}
      className="w-9 h-9 rounded-full object-cover flex-shrink-0 mt-0.5"
    />
    <div className="flex items-center gap-1 pt-3">
      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" />
      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:120ms]" />
      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:240ms]" />
    </div>
  </div>
);

// The thin vertical rail that runs alongside a thread: mode icon at the top,
// the active Quip's portrait at the bottom.
export const ThreadRail = ({ icon, iconAlt, quip }) => (
  <div className="hidden md:flex flex-col items-center gap-3 pt-2">
    <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center">
      <img src={icon} alt={iconAlt} className="w-6 h-6 object-contain" />
    </div>
    <div className="w-px flex-1 bg-gray-300" />
    <div className="w-12 h-12 rounded-full overflow-hidden bg-white shadow">
      <img src={quip.logo} alt={quip.name} className="w-full h-full object-cover" />
    </div>
  </div>
);
