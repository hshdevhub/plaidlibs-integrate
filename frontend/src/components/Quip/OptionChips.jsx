const ChipButton = ({ children, special, onClick, disabled }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    className={`px-3.5 py-2 rounded-full text-[13px] transition disabled:opacity-40 disabled:cursor-not-allowed text-left ${
      special
        ? "border border-[#A72939] bg-[#A72939]/10 text-[#A72939] hover:bg-[#A72939] hover:text-white font-medium"
        : "border border-[#A72939]/30 bg-white text-gray-800 hover:bg-[#A72939] hover:text-white hover:border-[#A72939]"
    }`}
  >
    {children}
  </button>
);

const OptionChips = ({ options, onPick, onWildCard, onReshuffle, disabled }) => (
  <div className="flex flex-wrap gap-2 mt-3">
    {options.map((opt, i) => {
      const label = typeof opt === "string" ? opt : opt.label || opt.value;
      const sub = typeof opt === "string" ? null : opt.desc;
      const emoji = typeof opt === "string" ? null : opt.emoji;
      const key = typeof opt === "string" ? opt : opt.id ?? opt.value ?? opt.label ?? i;
      return (
        <ChipButton key={key} onClick={() => onPick(opt)} disabled={disabled}>
          {emoji && <span className="mr-1.5">{emoji}</span>}
          <span className="font-medium">{label}</span>
          {sub && <span className="ml-1.5 text-[11px] opacity-70">— {sub}</span>}
        </ChipButton>
      );
    })}
    {onWildCard && (
      <ChipButton special onClick={onWildCard} disabled={disabled}>
        🃏 Wild Card
      </ChipButton>
    )}
    {onReshuffle && (
      <ChipButton special onClick={onReshuffle} disabled={disabled}>
        🔁 Reshuffle
      </ChipButton>
    )}
  </div>
);

export { ChipButton };
export default OptionChips;
