import { useState, useEffect, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { FaDice } from "react-icons/fa";
import ChatBar from "../../../components/Dashboard/ChatBar";
import FeatureButtons from "../../../components/Dashboard/FeatureButtons";
import OptionChips from "../../../components/Quip/OptionChips";
import QuipSelect from "../../../components/Quip/QuipSelect";
import UpgradeBanner from "../../../components/Quip/UpgradeBanner";
import useQuipAccess from "../../../hooks/useQuipAccess";
import { QuipBubble, UserBubble, TypingDots, ThreadRail } from "../../../components/Quip/Bubbles";
import {
  STYLES,
  GENRES_ALL,
  ABSURDITY,
  getQuip,
  pickStyleOptions,
  pickGenreOptions,
  sizeOptionsFor,
  shuffle,
  surpriseFallback,
} from "../../../lib/plaidCore";
import { useSnackbar } from "../../../context/SnackbarContext";
import { api } from "../../../lib/api";
import libateIcon from "../../../assets/libate.png";
import { avatarSrc } from "../../../lib/avatar";

const PHASE = {
  QUIP: "quip",
  STYLE: "style",
  GENRE: "genre",
  ABSURDITY: "absurdity",
  SIZE: "size",
  BLANKS: "blanks",
  STORY: "story",
};

const newQuipMsg = (text, extra = {}) => ({ role: "quip", text, ...extra });
const newUserMsg = (text) => ({ role: "user", text });

const STORY_ACTIONS = [
  { id: "fluff", label: "Fluff It Up", emoji: "☁️", kind: "remix" },
  { id: "dial", label: "Dial It Up", emoji: "🎚️", kind: "remix" },
  { id: "plaidgerize", label: "Plaidgerize", emoji: "🎲", kind: "remix" },
  { id: "continue", label: "Continue Story", emoji: "📖", kind: "continue" },
  { id: "save", label: "Save to Library", emoji: "📚", kind: "save" },
  { id: "new", label: "New Story", emoji: "✨", kind: "restart" },
];

const StoryActions = ({ savedId, busy, onAction }) => (
  <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-gray-100">
    {STORY_ACTIONS.map((a) => {
      const isSaveAndSaved = a.id === "save" && savedId;
      return (
        <button
          key={a.id}
          onClick={() => onAction(a)}
          disabled={busy || isSaveAndSaved}
          className={`px-3 py-1.5 rounded-full border text-[12.5px] font-medium transition disabled:opacity-50 disabled:cursor-not-allowed ${
            isSaveAndSaved
              ? "bg-green-50 border-green-300 text-green-700"
              : "bg-white border-[#A72939]/30 text-gray-800 hover:bg-[#A72939] hover:text-white hover:border-[#A72939]"
          }`}
        >
          <span className="mr-1">{a.emoji}</span>
          {isSaveAndSaved ? "Saved" : a.label}
        </button>
      );
    })}
  </div>
);

const Thread = ({ quip, userImg, messages, busy, onChipPick, onWildCard, onReshuffle, onStoryAction }) => {
  const endRef = useRef(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  return (
    <div className="flex gap-6 w-full max-w-3xl mx-auto">
      <div className="flex-1 space-y-5">
        {messages.map((m, i) => {
          if (m.role === "quip") {
            return (
              <QuipBubble key={i} quip={quip}>
                <p className="whitespace-pre-wrap">{m.text}</p>
                {m.locked && m.lockedLabel && (
                  <p className="mt-1.5 text-[#A72939] font-semibold text-[13px]">
                    ✅ {m.lockedLabel}
                  </p>
                )}
                {m.options && !m.optionsLocked && (
                  <OptionChips
                    options={m.options}
                    disabled={busy}
                    onPick={(opt) => onChipPick(m.optionKind, opt)}
                    onWildCard={m.allowWildCard ? () => onWildCard(m.optionKind) : null}
                    onReshuffle={m.allowReshuffle ? () => onReshuffle(m.optionKind) : null}
                  />
                )}
                {m.story && (
                  <div className="mt-3 bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                    {m.story.title && (
                      <h3 className="font-[YoungSerif] text-lg text-[#A72939] mb-2">
                        {m.story.title}
                      </h3>
                    )}
                    <p className="whitespace-pre-wrap text-[14px] text-gray-800 leading-relaxed">
                      {m.story.text}
                    </p>
                    {m.story.meta && (
                      <p className="mt-3 text-[11px] text-gray-500 italic">{m.story.meta}</p>
                    )}
                    <StoryActions
                      savedId={m.story.savedId}
                      busy={busy}
                      onAction={(a) => onStoryAction(a, m.story, i)}
                    />
                  </div>
                )}
              </QuipBubble>
            );
          }
          return (
            <UserBubble key={i} userImg={userImg}>
              {m.text}
            </UserBubble>
          );
        })}
        {busy && <TypingDots quip={quip} />}
        <div ref={endRef} />
      </div>

      <ThreadRail icon={libateIcon} iconAlt="Lib-Ate" quip={quip} />
    </div>
  );
};

const initialState = () => ({
  selected: null,
  gameId: null,
  messages: [],
  phase: PHASE.QUIP,
  choices: { style: null, genre: null, absurdity: null, size: null, targetBlanks: null },
  blanks: [],
  blankIdx: 0,
});

const LibAte = () => {
  const { user } = useSelector((state) => state.auth);
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const location = useLocation();
  const userImg = avatarSrc(user);

  const [state, setState] = useState(initialState);
  const [startingQuipId, setStartingQuipId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [quotaBlocked, setQuotaBlocked] = useState(null);
  const [lockedQuip, setLockedQuip] = useState(null);
  const { loading: accessLoading, isLocked } = useQuipAccess();

  const { selected, gameId, messages, phase, choices, blanks, blankIdx } = state;

  const pushMsg = useCallback((m) => {
    setState((s) => ({ ...s, messages: [...s.messages, m] }));
  }, []);

  const lockLastOptionsWith = useCallback((label) => {
    setState((s) => {
      const idx = [...s.messages].reverse().findIndex((m) => m.options && !m.optionsLocked);
      if (idx < 0) return s;
      const realIdx = s.messages.length - 1 - idx;
      const updated = [...s.messages];
      updated[realIdx] = { ...updated[realIdx], optionsLocked: true, locked: true, lockedLabel: label };
      return { ...s, messages: updated };
    });
  }, []);

  const handleRestart = useCallback(() => {
    setState(initialState());
  }, []);

  const reactToChoice = useCallback(
    async (quipId, gid, choiceType, choiceValue) => {
      try {
        const r = await api.quip(
          quipId,
          { task: "react_to_setup_choice", choice_type: choiceType, choice_value: choiceValue },
          gid
        );
        return r?.reaction || r?.text || null;
      } catch {
        return null;
      }
    },
    []
  );

  const askGenre = useCallback(() => {
    pushMsg(
      newQuipMsg("Now — what kind of tale?", {
        optionKind: "genre",
        options: pickGenreOptions(),
        allowWildCard: true,
        allowReshuffle: true,
      })
    );
    setState((s) => ({ ...s, phase: PHASE.GENRE }));
  }, [pushMsg]);

  const askAbsurdity = useCallback(() => {
    pushMsg(
      newQuipMsg("Last setup — how wild?", {
        optionKind: "absurdity",
        options: ABSURDITY,
        allowWildCard: true,
      })
    );
    setState((s) => ({ ...s, phase: PHASE.ABSURDITY }));
  }, [pushMsg]);

  const askSize = useCallback(
    (style) => {
      pushMsg(
        newQuipMsg("One more — how long should this tale be?", {
          optionKind: "size",
          options: sizeOptionsFor(style),
          allowWildCard: true,
        })
      );
      setState((s) => ({ ...s, phase: PHASE.SIZE }));
    },
    [pushMsg]
  );

  const handlePickQuip = useCallback(
    async (quip) => {
      if (startingQuipId) return;
      setLockedQuip(null);
      setStartingQuipId(quip.id);
      try {
        const me = await api.me();
        const used = me?.usage?.stories_used ?? 0;
        const cap = me?.usage?.story_cap ?? 0;
        const credits = me?.credits_balance ?? 0;
        if (cap > 0 && used >= cap && credits <= 0) {
          setQuotaBlocked({
            used,
            cap,
            plan: me?.plan || "free",
          });
          return;
        }
        const game = await api.createGame({
          mode: "libate",
          quip_id: quip.id,
          age_tier: "teen",
        });
        const newGameId = game?.game_id;
        if (!newGameId) throw new Error("Could not start game");

        const greeting = await api.quip(quip.id, { task: "greeting" }, newGameId);
        const greetText =
          greeting?.text || greeting?.greeting || greeting?.reply || "Welcome.";

        setState((s) => ({
          ...s,
          selected: quip,
          gameId: newGameId,
          phase: PHASE.STYLE,
          messages: [
            newQuipMsg(greetText),
            newQuipMsg("First — how shall we tell this tale?", {
              optionKind: "style",
              options: pickStyleOptions(),
              allowWildCard: true,
              allowReshuffle: true,
            }),
          ],
        }));
      } catch (err) {
        // Server-side gate (defence in depth — the tile should already be locked).
        if (/upgrade|locked|402/i.test(err.message || "")) setLockedQuip(quip);
        else showSnackbar(err.message || "Could not start Lib-Ate", "error");
      } finally {
        setStartingQuipId(null);
      }
    },
    [startingQuipId, showSnackbar]
  );

  // PlaidChat can hand off here with a Quip already chosen — skip the picker.
  const prefillDone = useRef(false);
  useEffect(() => {
    if (prefillDone.current || selected) return;
    const preset = getQuip(location.state?.quipId);
    if (!preset || accessLoading) return;
    prefillDone.current = true;
    if (isLocked(preset.id)) setLockedQuip(preset);
    else handlePickQuip(preset);
  }, [location.state, selected, handlePickQuip, accessLoading, isLocked]);

  const handleFeature = useCallback(
    (f) => {
      if (f.to) navigate(f.to);
      else showSnackbar(`${f.label} is coming soon`, "info");
    },
    [navigate, showSnackbar]
  );

  const fetchBlanks = useCallback(
    async (finalChoices) => {
      if (!selected || !gameId) return;
      setBusy(true);
      try {
        const data = await api.quip(
          selected.id,
          {
            task: "request_blanks",
            target_blanks: finalChoices.targetBlanks,
            style: finalChoices.style,
            genre: finalChoices.genre,
            absurdity: finalChoices.absurdity,
            story_size: finalChoices.size,
          },
          gameId
        );
        const list = Array.isArray(data?.blanks) ? data.blanks : [];
        if (!list.length) throw new Error("Quip sent no prompts. Try again?");
        const intro =
          data?.intro || data?.text || `Alright — give me ${list.length} words and I'll spin the tale.`;
        const first = list[0];

        setState((s) => ({
          ...s,
          blanks: list,
          blankIdx: 0,
          phase: PHASE.BLANKS,
          messages: [
            ...s.messages,
            newQuipMsg(intro),
            newQuipMsg(
              `Blank 1 of ${list.length}: ${first.prompt}${first.hint ? ` — ${first.hint}` : ""}`
            ),
          ],
        }));
      } catch (err) {
        showSnackbar(err.message || "Could not fetch prompts", "error");
      } finally {
        setBusy(false);
      }
    },
    [selected, gameId, showSnackbar]
  );

  const generateStory = useCallback(
    async (finalChoices, filledBlanks = []) => {
      if (!gameId) return;
      setBusy(true);
      try {
        const data = await api.baseStory({
          game_id: gameId,
          style: finalChoices.style,
          genre: finalChoices.genre,
          absurdity: finalChoices.absurdity,
          story_size: finalChoices.size || "medium",
          // The whole point of Lib-Ate: without these the story is written from
          // scratch and none of the user's words appear in it.
          words: filledBlanks
            .filter((b) => b.value)
            .map((b) => ({ prompt: b.prompt, value: b.value })),
        });
        const text = data?.story || "";
        const title = data?.story_title || "Your Tale";
        if (!text) throw new Error("Story came back empty");

        const meta = `Lib-Ate · ${finalChoices.style} · ${finalChoices.genre} · ${finalChoices.absurdity} · ${selected?.name || ""}`;

        setState((s) => ({
          ...s,
          phase: PHASE.STORY,
          messages: [
            ...s.messages,
            newQuipMsg(data?.quip_intro || "Behold — your tale.", {
              story: {
                title,
                text,
                meta,
                story_id: data?.story_id || null,
              },
            }),
          ],
        }));
      } catch (err) {
        showSnackbar(err.message || "Story generation failed", "error");
      } finally {
        setBusy(false);
      }
    },
    [gameId, selected, showSnackbar]
  );

  const handleStoryAction = useCallback(
    async (action, story, messageIdx) => {
      if (busy) return;
      if (action.kind === "restart") {
        handleRestart();
        return;
      }
      if (action.kind === "save") {
        if (!story.story_id) {
          showSnackbar("Story not yet persisted — try again in a moment", "info");
          return;
        }
        setBusy(true);
        try {
          await api.saveStory(story.story_id);
          setState((s) => {
            const updated = [...s.messages];
            const m = updated[messageIdx];
            if (m?.story) {
              updated[messageIdx] = {
                ...m,
                story: { ...m.story, savedId: story.story_id },
              };
            }
            return { ...s, messages: updated };
          });
          showSnackbar("Saved to library", "success");
        } catch (err) {
          showSnackbar(err.message || "Save failed", "error");
        } finally {
          setBusy(false);
        }
        return;
      }
      const isContinue = action.kind === "continue";
      const isRemix = action.kind === "remix";
      if (!isContinue && !isRemix) return;

      const me = await api.me().catch(() => null);
      const used = me?.usage?.stories_used ?? 0;
      const cap = me?.usage?.story_cap ?? 0;
      const credits = me?.credits_balance ?? 0;
      if (cap > 0 && used >= cap && credits <= 0) {
        setQuotaBlocked({ used, cap, plan: me?.plan || "free" });
        return;
      }

      setBusy(true);
      pushMsg(newUserMsg(`${action.emoji} ${action.label}`));
      try {
        const payload = {
          story: story.text,
          style: choices.style,
          genre: choices.genre,
          absurdity: choices.absurdity,
          game_id: gameId,
          parent_story_id: story.story_id || null,
        };
        let data;
        if (isContinue) {
          data = await api.continueStory(payload);
        } else {
          data = await api.remixStory({ ...payload, type: action.id });
        }
        const text = data?.story || data?.continuation || "";
        const title = data?.story_title || (isContinue ? "Continued" : `${action.label}`);
        if (!text) throw new Error("Story came back empty");
        const meta = `${isContinue ? "Continued" : "Remix · " + action.label} · ${selected?.name || ""}`;
        pushMsg(
          newQuipMsg(data?.quip_intro || data?.quip_outro || (isContinue ? "And then..." : "Plaidified."), {
            story: { title, text, meta, story_id: data?.story_id || null },
          })
        );
      } catch (err) {
        showSnackbar(err.message || `${action.label} failed`, "error");
        setState((s) => ({ ...s, messages: s.messages.slice(0, -1) }));
      } finally {
        setBusy(false);
      }
    },
    [busy, gameId, choices, selected, pushMsg, handleRestart, showSnackbar]
  );

  const advanceAfterChoice = useCallback(
    (kind, nextChoices) => {
      if (kind === "style") setTimeout(askGenre, 250);
      else if (kind === "genre") setTimeout(askAbsurdity, 250);
      else if (kind === "absurdity") setTimeout(() => askSize(nextChoices.style), 250);
      else if (kind === "size") setTimeout(() => fetchBlanks(nextChoices), 250);
    },
    [askGenre, askAbsurdity, askSize, fetchBlanks]
  );

  const recordChoice = useCallback(
    async (kind, opt, wasWild = false) => {
      const label = typeof opt === "string" ? opt : opt.label || opt.value;
      const value =
        typeof opt === "string"
          ? opt
          : opt.value ?? opt.id ?? opt.label;
      lockLastOptionsWith(`${kind[0].toUpperCase()}${kind.slice(1)}: ${value}`);
      pushMsg(newUserMsg(wasWild ? `🃏 Wild Card → ${label}` : label));

      const nextChoices = {
        ...choices,
        [kind]: value,
        ...(kind === "size" && typeof opt === "object" && opt.blanks
          ? { targetBlanks: opt.blanks }
          : {}),
      };
      setState((s) => ({ ...s, choices: nextChoices }));

      const reaction = await reactToChoice(selected.id, gameId, kind, value);
      if (reaction) pushMsg(newQuipMsg(reaction));

      advanceAfterChoice(kind, nextChoices);
    },
    [choices, selected, gameId, lockLastOptionsWith, pushMsg, reactToChoice, advanceAfterChoice]
  );

  const handleChipPick = useCallback(
    (kind, opt) => recordChoice(kind, opt, false),
    [recordChoice]
  );

  const handleWildCard = useCallback(
    (kind) => {
      let opt;
      if (kind === "style") opt = shuffle(STYLES)[0];
      else if (kind === "genre") opt = shuffle(GENRES_ALL)[0];
      else if (kind === "absurdity") opt = ABSURDITY[Math.floor(Math.random() * ABSURDITY.length)];
      else if (kind === "size") opt = shuffle(sizeOptionsFor(choices.style))[0];
      if (opt) recordChoice(kind, opt, true);
    },
    [choices.style, recordChoice]
  );

  const handleReshuffle = useCallback(
    (kind) => {
      setState((s) => {
        const idx = [...s.messages].reverse().findIndex(
          (m) => m.optionKind === kind && !m.optionsLocked
        );
        if (idx < 0) return s;
        const realIdx = s.messages.length - 1 - idx;
        const updated = [...s.messages];
        const next = kind === "style" ? pickStyleOptions() : pickGenreOptions();
        updated[realIdx] = { ...updated[realIdx], options: next };
        return { ...s, messages: updated };
      });
    },
    []
  );

  const submitBlankValue = useCallback(
    async (rawValue, wasSurprise = false) => {
      if (!selected || !gameId || phase !== PHASE.BLANKS) return false;
      const current = blanks[blankIdx];
      if (!current) return false;
      const value = String(rawValue || "").trim();
      if (!value) return false;
      pushMsg(newUserMsg(wasSurprise ? `🎲 Surprise → ${value}` : value));
      const filled = blanks.map((b, i) => (i === blankIdx ? { ...b, value } : b));
      setBusy(true);
      try {
        if (current.id) {
          await api.quip(
            selected.id,
            { task: "submit_blank", blank_id: current.id, value },
            gameId
          );
        }
        let reaction = null;
        try {
          const r = await api.quip(
            selected.id,
            {
              task: "react_to_blank",
              blank_id: current.id,
              prompt: current.prompt,
              user_input: value,
            },
            gameId
          );
          reaction = r?.reaction || r?.text || null;
        } catch {
          // reactions optional
        }
        if (reaction) pushMsg(newQuipMsg(reaction));

        const nextIdx = blankIdx + 1;
        if (nextIdx < blanks.length) {
          const next = blanks[nextIdx];
          pushMsg(
            newQuipMsg(
              `Blank ${nextIdx + 1} of ${blanks.length}: ${next.prompt}${next.hint ? ` — ${next.hint}` : ""}`
            )
          );
          setState((s) => ({ ...s, blanks: filled, blankIdx: nextIdx }));
        } else {
          pushMsg(newQuipMsg("Words received. Weaving your tale now…"));
          setState((s) => ({ ...s, blanks: filled, blankIdx: nextIdx }));
          await generateStory(choices, filled);
        }
        return true;
      } catch (err) {
        showSnackbar(err.message || "Word submission failed", "error");
        setState((s) => ({ ...s, messages: s.messages.slice(0, -1) }));
        return false;
      } finally {
        setBusy(false);
      }
    },
    [selected, gameId, phase, blanks, blankIdx, choices, pushMsg, generateStory, showSnackbar]
  );

  const handleSurpriseBlank = useCallback(async () => {
    if (phase !== PHASE.BLANKS || busy) return;
    const current = blanks[blankIdx];
    if (!current) return;
    const pos = current.part_of_speech || current.prompt;
    setBusy(true);
    let pick = null;
    try {
      const r = await api.quip(
        selected.id,
        {
          task: "suggest_for_me",
          blank_id: current.id,
          part_of_speech: pos,
          prompt: current.prompt,
          absurdity: choices.absurdity,
        },
        gameId
      );
      const list = r?.suggestions || r?.options || [];
      if (Array.isArray(list) && list.length) {
        const s = list[Math.floor(Math.random() * list.length)];
        pick = typeof s === "string" ? s : s.value || s.text || s.word || s.suggestion;
      }
    } catch {
      // fall through to local fallback
    } finally {
      setBusy(false);
    }
    if (!pick) pick = surpriseFallback(pos);
    await submitBlankValue(pick, true);
  }, [phase, busy, blanks, blankIdx, selected, gameId, choices.absurdity, submitBlankValue]);

  const chatBarPlaceholder = (() => {
    if (phase === PHASE.QUIP)
      return "If you would like to learn more about any Quip, click on '?' next to their name";
    if (phase === PHASE.BLANKS) {
      const c = blanks[blankIdx];
      return c ? `Type your ${c.prompt}` : "Type Here";
    }
    if (phase === PHASE.STORY) return "Pick a feature to start something new";
    return "Pick an option above";
  })();

  return (
    <div className="flex flex-col h-full px-4 pt-6 pb-6 overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden min-h-0">
        {lockedQuip && (
          <UpgradeBanner
            title={`${lockedQuip.name} is a Premium Quip`}
            message={`${lockedQuip.epithet} isn't available on the Free plan. Upgrade to unlock every storyteller — or carry on with an unlocked one.`}
            onUpgrade={() => navigate("/dashboard/subscription")}
            onDismiss={() => setLockedQuip(null)}
          />
        )}

        {quotaBlocked && (
          <UpgradeBanner
            title="Plan limit reached"
            message={`You've used ${quotaBlocked.used}/${quotaBlocked.cap} stories on the ${quotaBlocked.plan} plan. Upgrade to continue.`}
            onUpgrade={() => navigate("/dashboard/subscription")}
          />
        )}
        <div className="flex-1 overflow-y-auto overflow-x-hidden pr-1">
          {selected ? (
            <Thread
              quip={selected}
              userImg={userImg}
              messages={messages}
              busy={busy}
              onChipPick={handleChipPick}
              onWildCard={handleWildCard}
              onReshuffle={handleReshuffle}
              onStoryAction={handleStoryAction}
            />
          ) : (
            <QuipSelect
              icon={libateIcon}
              iconAlt="Lib-Ate"
              heading="Great Selection almighty Sultan, you can choose to Lib-Ate, now who do you choose as your Story Teller?"
              subheading="Choose from the below....Choose Wisely!"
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
        {/* Surprise Me sits above the input, away from Send. It used to be a large
            crimson button right beside Send, and people hit it while entering a word. */}
        {phase === PHASE.BLANKS && (
          <div className="flex justify-start mb-2">
            <button
              type="button"
              onClick={handleSurpriseBlank}
              disabled={busy}
              title="Let the Quip pick this word"
              className="px-3 py-1 rounded-full border border-[#A72939]/40 bg-white text-[#A72939] text-[12px] font-medium flex items-center gap-1.5 hover:bg-[#A72939]/5 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FaDice /> Surprise me
            </button>
          </div>
        )}
        <ChatBar
          placeholder={chatBarPlaceholder}
          disabled={phase !== PHASE.BLANKS}
          busy={busy}
          onSubmit={(v) => submitBlankValue(v, false)}
        />
      </div>

      <div className="w-full pt-2">
        <FeatureButtons active="lib-ate" exclude={["lib-ate"]} onSelect={handleFeature} />
      </div>
    </div>
  );
};

export default LibAte;
