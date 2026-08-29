import { useState, useEffect, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaRedo } from "react-icons/fa";
import ChatBar from "../../../components/Dashboard/ChatBar";
import FeatureButtons from "../../../components/Dashboard/FeatureButtons";
import QuipSelect from "../../../components/Quip/QuipSelect";
import UpgradeBanner from "../../../components/Quip/UpgradeBanner";
import useQuipAccess from "../../../hooks/useQuipAccess";
import { QuipBubble, UserBubble, TypingDots, ThreadRail } from "../../../components/Quip/Bubbles";
import { useSnackbar } from "../../../context/SnackbarContext";
import { api } from "../../../lib/api";
import chatIcon from "../../../assets/chat.png";
import profileImg from "../../../assets/profile.jpg";

// 💬 PlaidChat™ — Quip Concierge Chat Mode.
// No forms, no templates: an open conversation where the Quip stays in
// character and steers the user toward the mode that fits what they want.
const MODES = {
  libate: { label: "Lib-Ate", emoji: "🧵", to: "/dashboard/lib-ate" },
  create: { label: "Create", emoji: "✍️", to: "/dashboard/create" },
  plaidmagen: { label: "PlaidMaGen", emoji: "🟡", to: "/dashboard/plaidmagen" },
  plaidplay: { label: "PlaidPlay", emoji: "🎯", to: null },
  plaidpic: { label: "PlaidPic", emoji: "🖼️", to: null },
};

// Openers used while the Quip's own greeting is still in flight, and as the
// fallback if it never arrives.
const FALLBACK_GREETING =
  "Oh hello. Another brilliant human who doesn't know what they want. You've come to the right place. What are we feeling today? Chaos? Romance? Frogs in power suits?";

const STARTERS = [
  "I don't know what any of these do",
  "Just wanna mess around",
  "I want to make a story about my cat starting a cult",
  "Show me something wild",
];

const newQuipMsg = (text, extra = {}) => ({ role: "quip", text, ...extra });
const newUserMsg = (text) => ({ role: "user", text });

const SuggestionChips = ({ suggestions, disabled, onPick }) => (
  <div className="flex flex-wrap gap-2 mt-3">
    {suggestions.map((s) => {
      const mode = MODES[s.mode];
      if (!mode) return null;
      return (
        <button
          key={s.mode}
          type="button"
          disabled={disabled}
          onClick={() => onPick(s.mode)}
          className="px-3.5 py-2 rounded-full text-[13px] font-medium border border-[#A72939] bg-[#A72939]/10 text-[#A72939] hover:bg-[#A72939] hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="mr-1.5">{mode.emoji}</span>
          {s.label || `Try ${mode.label}`}
        </button>
      );
    })}
  </div>
);

const Thread = ({ quip, userImg, messages, busy, onSuggestion }) => {
  const endRef = useRef(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  return (
    <div className="flex gap-6 w-full max-w-3xl mx-auto">
      <div className="flex-1 space-y-5">
        {messages.map((m, i) =>
          m.role === "user" ? (
            <UserBubble key={i} userImg={userImg}>
              {m.text}
            </UserBubble>
          ) : (
            <QuipBubble key={i} quip={quip}>
              <p className="whitespace-pre-wrap">{m.text}</p>
              {m.suggestions?.length > 0 && (
                <SuggestionChips
                  suggestions={m.suggestions}
                  disabled={busy}
                  onPick={onSuggestion}
                />
              )}
            </QuipBubble>
          )
        )}
        {busy && <TypingDots quip={quip} />}
        <div ref={endRef} />
      </div>

      <ThreadRail icon={chatIcon} iconAlt="PlaidChat" quip={quip} />
    </div>
  );
};

const PlaidChat = () => {
  const { user } = useSelector((state) => state.auth);
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const userImg = user?.avatar_url || profileImg;

  const [selected, setSelected] = useState(null);
  const [gameId, setGameId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [startingQuipId, setStartingQuipId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [lockedQuip, setLockedQuip] = useState(null);
  const { loading: accessLoading, isLocked } = useQuipAccess();

  const handleReset = useCallback(() => {
    setSelected(null);
    setGameId(null);
    setMessages([]);
  }, []);

  const handlePickQuip = useCallback(
    async (quip) => {
      if (startingQuipId) return;
      setLockedQuip(null);
      setStartingQuipId(quip.id);
      try {
        const game = await api.createGame({
          mode: "plaidchat",
          quip_id: quip.id,
          age_tier: "teen",
        });
        const newGameId = game?.game_id;
        if (!newGameId) throw new Error("Could not open the chat");

        let greeting = null;
        try {
          const r = await api.quip(
            quip.id,
            {
              task: "greeting",
              mode: "plaidchat",
              instruction:
                "Open a relaxed concierge chat. Greet the user in character in 1-2 sentences and invite them to say what they're in the mood for.",
            },
            newGameId
          );
          greeting = r?.text || r?.greeting || r?.reply || null;
        } catch {
          // fall through to the canned opener
        }

        setSelected(quip);
        setGameId(newGameId);
        setMessages([newQuipMsg(greeting || FALLBACK_GREETING)]);
      } catch (err) {
        // Server-side gate (defence in depth — the tile should already be locked).
        if (/upgrade|locked|402/i.test(err.message || "")) setLockedQuip(quip);
        else showSnackbar(err.message || "Could not start PlaidChat", "error");
      } finally {
        setStartingQuipId(null);
      }
    },
    [startingQuipId, showSnackbar]
  );

  const sendMessage = useCallback(
    async (raw) => {
      const text = String(raw || "").trim();
      if (!text || !selected || busy) return false;

      const history = messages.map((m) => ({ role: m.role, text: m.text }));
      setMessages((prev) => [...prev, newUserMsg(text)]);
      setBusy(true);
      try {
        const data = await api.plaidChat({
          quipId: selected.id,
          game_id: gameId,
          message: text,
          history,
        });
        setMessages((prev) => [
          ...prev,
          newQuipMsg(data?.text || "…", { suggestions: data?.suggestions || [] }),
        ]);
        return true;
      } catch (err) {
        // Keep the user's line on screen — losing what they typed is worse than
        // the failure itself. The Quip just stumbles out loud.
        showSnackbar(err.message || "The Quip went quiet — try again", "error");
        setMessages((prev) => [
          ...prev,
          newQuipMsg("…static. Say that again? Something in the plaid just short-circuited."),
        ]);
        return true;
      } finally {
        setBusy(false);
      }
    },
    [selected, gameId, messages, busy, showSnackbar]
  );

  // A suggestion hands off to the mode with this Quip already chosen, so the
  // user doesn't get asked "who's narrating?" twice.
  const handleSuggestion = useCallback(
    (modeKey) => {
      const mode = MODES[modeKey];
      if (!mode) return;
      if (!mode.to) {
        showSnackbar(`${mode.label} is coming soon`, "info");
        return;
      }
      const lastUser = [...messages].reverse().find((m) => m.role === "user");
      navigate(mode.to, {
        state: {
          quipId: selected?.id,
          ...(modeKey === "create" && lastUser ? { variant: "storyline", premise: lastUser.text } : {}),
        },
      });
    },
    [messages, selected, navigate, showSnackbar]
  );

  const handleFeature = useCallback(
    (f) => {
      if (f.to) navigate(f.to, { state: { quipId: selected?.id } });
      else showSnackbar(`${f.label} is coming soon`, "info");
    },
    [navigate, selected, showSnackbar]
  );

  return (
    <div className="flex flex-col h-full px-4 pt-6 pb-6 overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden min-h-0">
        {lockedQuip && (
          <UpgradeBanner
            title={`${lockedQuip.name} is a Premium Quip`}
            message={`${lockedQuip.epithet} isn't available on the Free plan. Upgrade to chat with every Quip — or pick an unlocked one.`}
            onUpgrade={() => navigate("/dashboard/subscription")}
            onDismiss={() => setLockedQuip(null)}
          />
        )}

        {selected && (
          <div className="w-full max-w-3xl mx-auto flex items-center justify-between gap-3 mb-4">
            <p className="text-[13px] text-gray-600">
              Chatting with <span className="font-medium text-gray-800">{selected.name}</span> —{" "}
              {selected.epithet}
            </p>
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 text-[12.5px] text-gray-600 hover:text-[#A72939] transition"
            >
              <FaRedo className="text-[11px]" /> Switch Quip
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto overflow-x-hidden pr-1">
          {selected ? (
            <Thread
              quip={selected}
              userImg={userImg}
              messages={messages}
              busy={busy}
              onSuggestion={handleSuggestion}
            />
          ) : (
            <QuipSelect
              icon={chatIcon}
              iconAlt="PlaidChat"
              heading="💬 PlaidChat™ — no forms, no templates. Just you and a Quip."
              subheading="Pick your host. They'll chat about anything — and quietly steer you somewhere fun."
              onPick={handlePickQuip}
              onLocked={setLockedQuip}
              busyQuipId={startingQuipId}
              showRandom
              loading={accessLoading}
              isLocked={isLocked}
            />
          )}
        </div>
      </div>

      <div className="w-full max-w-2xl mx-auto mt-6 mb-3">
        {selected && messages.length <= 1 && (
          <div className="flex flex-wrap gap-2 mb-3 justify-center">
            {STARTERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => sendMessage(s)}
                disabled={busy}
                className="px-3 py-1.5 rounded-full border border-gray-200 bg-white text-[12.5px] text-gray-700 hover:border-[#A72939] hover:text-[#A72939] transition disabled:opacity-40"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <ChatBar
          placeholder={
            selected ? `Say anything to ${selected.name}…` : "Pick a Quip above to start chatting"
          }
          disabled={!selected}
          busy={busy}
          onSubmit={sendMessage}
        />
      </div>

      <div className="w-full pt-2">
        <FeatureButtons active="chat" exclude={["chat"]} onSelect={handleFeature} />
      </div>
    </div>
  );
};

export default PlaidChat;
