import libateIcon from "../../assets/libate.png";
import plaidplayIcon from "../../assets/plaidplay.png";
import plaidmagenIcon from "../../assets/plaidmagen_logo.png";
import createIcon from "../../assets/create.png";
import chatIcon from "../../assets/chat.png";
import plaidpicIcon from "../../assets/plaidpicupload.png";

export const FEATURES = [
  { id: "lib-ate", label: "Lib-Ate", icon: libateIcon, to: "/dashboard/lib-ate" },
  { id: "plaidplay", label: "PlaidPlay", icon: plaidplayIcon, to: null },
  { id: "plaidmagen", label: "PlaidMaGen", icon: plaidmagenIcon, to: "/dashboard/plaidmagen" },
  { id: "create", label: "Create", icon: createIcon, to: "/dashboard/create" },
  { id: "chat", label: "Chat", icon: chatIcon, to: "/dashboard/chat" },
  { id: "plaidpic", label: "PlaidPic Upload", icon: plaidpicIcon, to: null },
];

const FeatureButtons = ({ active, onSelect, exclude = [] }) => {
  const items = FEATURES.filter((f) => !exclude.includes(f.id));
  return (
    <div className="flex items-end justify-center gap-6 md:gap-8 flex-wrap">
      {items.map((f) => {
        const isActive = active === f.id;
        return (
          <button
            key={f.id}
            type="button"
            onClick={() => onSelect?.(f)}
            className={`flex flex-col items-center gap-1.5 group transition ${
              isActive ? "opacity-100" : "opacity-90 hover:opacity-100"
            }`}
          >
            <div
              className={`w-12 h-12 md:w-14 md:h-14 rounded-xl bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] flex items-center justify-center border ${
                isActive ? "border-[#A72939]" : "border-transparent group-hover:border-gray-200"
              }`}
            >
              <img src={f.icon} alt={f.label} className="w-7 h-7 md:w-8 md:h-8 object-contain" />
            </div>
            <span className="text-[11px] md:text-xs text-gray-700">{f.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default FeatureButtons;
