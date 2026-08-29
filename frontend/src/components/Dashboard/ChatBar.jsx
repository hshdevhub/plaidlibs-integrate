import { useState } from "react";
import { FiPlus, FiSliders, FiArrowUp } from "react-icons/fi";

const ChatBar = ({ placeholder, onSubmit, disabled = false, busy = false }) => {
  const [value, setValue] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled || busy) return;
    const ok = await onSubmit?.(trimmed);
    if (ok !== false) setValue("");
  };

  const isLocked = disabled || busy;

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-gray-100"
    >
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full bg-transparent px-5 pt-4 pb-2 text-[15px] text-gray-700 placeholder:text-gray-400 placeholder:italic focus:outline-none disabled:cursor-not-allowed"
      />
      <div className="flex items-center justify-between px-3 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50"
            aria-label="Add"
          >
            <FiPlus size={16} />
          </button>
          <button
            type="button"
            className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50"
            aria-label="Options"
          >
            <FiSliders size={16} />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[#A72939] font-bold text-sm tracking-tight select-none">PL</span>
          <button
            type="submit"
            disabled={isLocked || !value.trim()}
            className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Send"
          >
            {busy ? (
              <span className="w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <FiArrowUp size={16} />
            )}
          </button>
        </div>
      </div>
    </form>
  );
};

export default ChatBar;
