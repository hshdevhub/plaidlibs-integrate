import { useMemo } from "react";
import { FaRegQuestionCircle, FaDice, FaLock } from "react-icons/fa";
import { QUIPS } from "../../lib/plaidCore";

const Avatar = ({ q, isBusy, locked }) => (
  <div
    className={`relative w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden bg-white shadow-sm transition ${
      isBusy
        ? "ring-2 ring-[#A72939]"
        : locked
          ? "ring-1 ring-gray-200"
          : "group-hover:ring-2 group-hover:ring-[#A72939]/60"
    }`}
  >
    <img
      src={q.logo}
      alt={q.name}
      className={`w-full h-full object-cover transition ${
        locked ? "grayscale opacity-45 group-hover:opacity-60" : ""
      }`}
    />
    {locked && (
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="w-7 h-7 rounded-full bg-white/90 shadow flex items-center justify-center">
          <FaLock className="text-[11px] text-[#A72939]" />
        </span>
      </span>
    )}
    {isBusy && (
      <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
        <span className="w-5 h-5 border-2 border-[#A72939] border-t-transparent rounded-full animate-spin" />
      </div>
    )}
  </div>
);

const QuipTile = ({ q, isBusy, locked, disabled, onPick, onLocked }) => {
  const activate = () => (locked ? onLocked?.(q) : onPick(q));
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={activate}
        disabled={disabled}
        title={locked ? `${q.name} — upgrade to unlock` : `Choose ${q.name}`}
        className="group disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Avatar q={q} isBusy={isBusy} locked={locked} />
      </button>
      <div className="flex items-center gap-1.5 mt-1">
        <button
          onClick={activate}
          disabled={disabled}
          className={`text-sm font-medium disabled:cursor-not-allowed ${
            locked ? "text-gray-400 hover:text-[#A72939]" : "text-gray-800 hover:text-[#A72939]"
          }`}
        >
          {q.name}
        </button>
        <a
          href={`/quip/${q.id.toLowerCase()}`}
          target="_blank"
          rel="noopener noreferrer"
          title={`About ${q.name}`}
          aria-label={`About ${q.name}`}
          className="text-gray-400 hover:text-[#A72939] transition"
        >
          <FaRegQuestionCircle className="text-xs" />
        </a>
      </div>
      {locked && (
        <span className="mt-0.5 px-2 py-0.5 rounded-full bg-[#A72939]/10 text-[#A72939] text-[10px] font-semibold tracking-wide uppercase">
          Premium
        </span>
      )}
    </div>
  );
};

export const QuipSelectSkeleton = ({ icon, iconAlt = "PlaidLibs" }) => (
  <div className="w-full max-w-3xl mx-auto">
    <div className="flex gap-3 bg-[#F3EFE6] rounded-2xl p-4 mb-8 shadow-sm">
      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center flex-shrink-0">
        {icon ? (
          <img src={icon} alt={iconAlt} className="w-7 h-7 object-contain" />
        ) : (
          <span className="w-7 h-7 rounded bg-gray-200 animate-pulse" />
        )}
      </div>
      <div className="flex-1 space-y-2 py-1">
        <span className="block h-3.5 w-3/4 rounded bg-gray-200 animate-pulse" />
        <span className="block h-3.5 w-1/2 rounded bg-gray-200 animate-pulse" />
      </div>
    </div>
    <div className="grid grid-cols-3 md:grid-cols-6 gap-y-8 gap-x-4 px-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex flex-col items-center gap-2">
          <span className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gray-200 animate-pulse" />
          <span className="h-3 w-14 rounded bg-gray-200 animate-pulse" />
        </div>
      ))}
    </div>
    <p className="text-center text-[12.5px] text-gray-500 mt-8">Rounding up the Quips…</p>
  </div>
);

// Shared Quip picker used by every mode that opens with "who's telling this?".
// `showRandom` adds the roulette tile — "Random Quip: fate picks your narrator"
// — which only ever lands on a Quip the user can actually play.
const QuipSelect = ({
  icon,
  iconAlt = "PlaidLibs",
  heading,
  subheading,
  onPick,
  onLocked,
  busyQuipId,
  showRandom = false,
  loading = false,
  isLocked = () => false,
}) => {
  const unlocked = useMemo(() => QUIPS.filter((q) => !isLocked(q.id)), [isLocked]);
  const lockedCount = QUIPS.length - unlocked.length;

  if (loading) return <QuipSelectSkeleton icon={icon} iconAlt={iconAlt} />;

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="flex gap-3 bg-[#F3EFE6] rounded-2xl p-4 mb-8 shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center flex-shrink-0">
          <img src={icon} alt={iconAlt} className="w-7 h-7 object-contain" />
        </div>
        <div className="flex-1 text-[15px] text-gray-800 leading-relaxed">
          <p className="font-medium">{heading}</p>
          {subheading && <p className="mt-1">{subheading}</p>}
          {lockedCount > 0 && (
            <p className="mt-1.5 text-[12.5px] text-gray-600">
              🔒 {lockedCount} {lockedCount === 1 ? "Quip is" : "Quips are"} locked on your Free plan.
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 md:grid-cols-6 gap-y-8 gap-x-4 px-2">
        {QUIPS.map((q) => (
          <QuipTile
            key={q.id}
            q={q}
            isBusy={busyQuipId === q.id}
            locked={isLocked(q.id)}
            disabled={!!busyQuipId}
            onPick={onPick}
            onLocked={onLocked}
          />
        ))}
      </div>

      {showRandom && unlocked.length > 0 && (
        <div className="flex justify-center mt-8">
          <button
            type="button"
            onClick={() => onPick(unlocked[Math.floor(Math.random() * unlocked.length)])}
            disabled={!!busyQuipId}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#A72939] bg-[#A72939]/10 text-[#A72939] text-[13.5px] font-medium hover:bg-[#A72939] hover:text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaDice /> Random Quip — let fate pick
          </button>
        </div>
      )}
    </div>
  );
};

export default QuipSelect;
