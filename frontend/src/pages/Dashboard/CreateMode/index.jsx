import { useState, useEffect, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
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
  STORY_LENGTHS,
  getQuip,
  pickStyleOptions,
  pickGenreOptions,
  shuffle,
} from "../../../lib/plaidCore";
import { IMAGE_STYLES, IMAGE_INVOCATION } from "../../../lib/playData";
import { useSnackbar } from "../../../context/SnackbarContext";
import { api } from "../../../lib/api";
import createIcon from "../../../assets/create.png";
import profileImg from "../../../assets/profile.jpg";

// ✍️ Create Mode — the two variants from the Create Protocol:
//   • CreateDirect  — a full story straight from Style / Genre / Absurdity.
//   • Storyline     — the same, but built on the user's own premise.
// No blanks, no parts of speech. Setup → teaser → story → remix.
const PHASE = {
  VARIANT: "variant",
  QUIP: "quip",
  PREMISE: "premise",
  STYLE: "style",
  GENRE: "genre",
  ABSURDITY: "absurdity",
  LENGTH: "length",
  TEASER: "teaser",
  STORY: "story",
};

const VARIANTS = [
  {
    id: "direct",
    mode: "create_direct",
    emoji: "🎲",
    title: "Create Direct",
    tagline: "No blanks, just vibes.",
    desc: "Pick your mood, choose your guide, and a full story lands in front of you. Ideal for a quick spin.",
  },
  {
    id: "storyline",
    mode: "create_storyline",
    emoji: "💡",
    title: "From My Idea",
    tagline: "You bring the premise.",
    desc: "Describe the story you're picturing — your Quip reshapes it into the style, genre, and absurdity you choose.",
  },
];

const STORY_ACTIONS = [
  { id: "fluff", label: "Fluff It Up", emoji: "🧸", kind: "remix" },
  { id: "dial", label: "Dial It Up", emoji: "🎚", kind: "remix" },
  { id: "style", label: "Style It Up", emoji: "👗", kind: "restyle" },
  { id: "plaidgerize", label: "Plaidgerize", emoji: "🎨", kind: "remix" },
  { id: "magen", label: "PlaidMagGen-It", emoji: "🖼️", kind: "image" },
  { id: "save", label: "Save to Library", emoji: "📚", kind: "save" },
  { id: "another", label: "Another One", emoji: "✨", kind: "restart" },
];

const newQuipMsg = (text, extra = {}) => ({ role: "quip", text, ...extra });
const newUserMsg = (text) => ({ role: "user", text });

const pickImageStyles = () => shuffle(Object.keys(IMAGE_STYLES)).slice(0, 5);

const VariantSelect = ({ onPick }) => (
  <div className="w-full max-w-3xl mx-auto">
    <div className="flex gap-3 bg-[#F3EFE6] rounded-2xl p-4 mb-8 shadow-sm">
      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center flex-shrink-0">
        <img src={createIcon} alt="Create" className="w-7 h-7 object-contain" />
      </div>
      <div className="flex-1 text-[15px] text-gray-800 leading-relaxed">
        <p className="font-medium">
          🧵 Let's create a story from scratch — no blanks, just vibes.
        </p>
        <p className="mt-1">How do you want to start?</p>
      </div>
    </div>

    <div className="grid sm:grid-cols-2 gap-4">
      {VARIANTS.map((v) => (
        <button
          key={v.id}
          type="button"
          onClick={() => onPick(v)}
          className="flex flex-col text-left bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:border-[#A72939] hover:shadow-md transition group"
        >
          <span className="text-2xl">{v.emoji}</span>
          <h3 className="mt-2 font-[YoungSerif] text-lg text-[#A72939]">{v.title}</h3>
          <p className="text-[13px] font-medium text-gray-700 mt-0.5">{v.tagline}</p>
          <p className="text-[13px] text-gray-600 mt-2 leading-relaxed">{v.desc}</p>
          <span className="inline-block mt-auto pt-4 text-[12.5px] font-medium text-[#A72939] group-hover:underline">
            Choose this →
          </span>
        </button>
      ))}
    </div>
  </div>
);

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

const Thread = ({ quip, userImg, messages, busy, onChipPick, onWildCard, onReshuffle, onStoryAction, onLetsGo }) => {
  const endRef = useRef(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  return (
    <div className="flex gap-6 w-full max-w-3xl mx-auto">
      <div className="flex-1 space-y-5">
        {messages.map((m, i) => {
          if (m.role === "user") {
            return (
              <UserBubble key={i} userImg={userImg}>
                {m.text}
              </UserBubble>
            );
          }
          return (
            <QuipBubble key={i} quip={quip}>
              <p className="whitespace-pre-wrap">{m.text}</p>

              {m.locked && m.lockedLabel && (
                <p className="mt-1.5 text-[#A72939] font-semibold text-[13px]">✅ {m.lockedLabel}</p>
              )}

              {m.options && !m.optionsLocked && (
                <OptionChips
                  options={m.options}
                  disabled={busy}
                  onPick={(opt) => onChipPick(m.optionKind, opt, m)}
                  onWildCard={m.allowWildCard ? () => onWildCard(m.optionKind, m) : null}
                  onReshuffle={m.allowReshuffle ? () => onReshuffle(m.optionKind) : null}
                />
              )}

              {m.teaser && (
                <div className="mt-3 bg-[#FFF8EE] border border-[#E6D8BE] rounded-xl p-4">
                  <p className="text-[11px] uppercase tracking-wider text-[#A72939] font-semibold mb-1.5">
                    The Opening Tease
                  </p>
                  <p className="text-[14.5px] text-gray-800 italic leading-relaxed whitespace-pre-wrap">
                    {m.teaser}
                  </p>
                  {!m.teaserLocked && (
                    <button
                      onClick={onLetsGo}
                      disabled={busy}
                      className="mt-3 px-4 py-2 rounded-full bg-[#A72939] text-white text-[13px] font-medium hover:bg-[#8d1f2d] transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      ▶ Let's Go
                    </button>
                  )}
                </div>
              )}

              {m.story && (
                <div className="mt-3 bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                  {m.story.title && (
                    <h3 className="font-[YoungSerif] text-lg text-[#A72939] mb-2">{m.story.title}</h3>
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

              {m.image && (
                <div className="mt-3 bg-white rounded-xl p-3 border border-gray-200 shadow-sm inline-block max-w-full">
                  <img
                    src={m.image.url}
                    alt={m.image.caption || "Generated visual"}
                    className="rounded-lg max-w-full w-full sm:w-80 object-cover"
                  />
                  {m.image.caption && (
                    <p className="mt-2 text-[11px] text-gray-500 italic">{m.image.caption}</p>
                  )}
                </div>
              )}
            </QuipBubble>
          );
        })}
        {busy && <TypingDots quip={quip} />}
        <div ref={endRef} />
      </div>

      <ThreadRail icon={createIcon} iconAlt="Create" quip={quip} />
    </div>
  );
};

const initialState = () => ({
  variant: null,
  selected: null,
  gameId: null,
  messages: [],
  phase: PHASE.VARIANT,
  premise: "",
  choices: { style: null, genre: null, absurdity: null, length: null },
});

const CreateMode = () => {
  const { user } = useSelector((state) => state.auth);
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const location = useLocation();
  const userImg = user?.avatar_url || profileImg;

  const [state, setState] = useState(initialState);
  const [startingQuipId, setStartingQuipId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [quotaBlocked, setQuotaBlocked] = useState(null);
  const [lockedQuip, setLockedQuip] = useState(null);
  const { loading: accessLoading, isLocked } = useQuipAccess();

  const { variant, selected, gameId, messages, phase, premise, choices } = state;

  const pushMsg = useCallback((m) => {
    setState((s) => ({ ...s, messages: [...s.messages, m] }));
  }, []);

  const lockLastOptionsWith = useCallback((kind, label) => {
    setState((s) => {
      const idx = [...s.messages]
        .reverse()
        .findIndex((m) => m.optionKind === kind && !m.optionsLocked);
      if (idx < 0) return s;
      const realIdx = s.messages.length - 1 - idx;
      const updated = [...s.messages];
      updated[realIdx] = { ...updated[realIdx], optionsLocked: true, locked: true, lockedLabel: label };
      return { ...s, messages: updated };
    });
  }, []);

  const handleRestart = useCallback(() => setState(initialState()), []);

  const checkQuota = useCallback(async () => {
    const me = await api.me().catch(() => null);
    const used = me?.usage?.stories_used ?? 0;
    const cap = me?.usage?.story_cap ?? 0;
    const credits = me?.credits_balance ?? 0;
    if (cap > 0 && used >= cap && credits <= 0) {
      setQuotaBlocked({ used, cap, plan: me?.plan || "free" });
      return false;
    }
    return true;
  }, []);

  const reactToChoice = useCallback(async (quipId, gid, choiceType, choiceValue) => {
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
  }, []);

  // ─── Setup steps ──────────────────────────────────────────────────
  const askStyle = useCallback(() => {
    pushMsg(
      newQuipMsg("📚 Choose your story's literary style.", {
        optionKind: "style",
        options: pickStyleOptions(),
        allowWildCard: true,
        allowReshuffle: true,
      })
    );
    setState((s) => ({ ...s, phase: PHASE.STYLE }));
  }, [pushMsg]);

  const askGenre = useCallback(() => {
    pushMsg(
      newQuipMsg("🎭 Now the genre — what world are we in?", {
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
      newQuipMsg("🤯 How plaid do you dare to go?", {
        optionKind: "absurdity",
        options: ABSURDITY,
        allowWildCard: true,
      })
    );
    setState((s) => ({ ...s, phase: PHASE.ABSURDITY }));
  }, [pushMsg]);

  const askLength = useCallback(() => {
    pushMsg(
      newQuipMsg("📏 Last one — how long should this run?", {
        optionKind: "length",
        options: STORY_LENGTHS,
        allowWildCard: true,
      })
    );
    setState((s) => ({ ...s, phase: PHASE.LENGTH }));
  }, [pushMsg]);

  // ─── Teaser (STEP 2 of the Create Protocol) ───────────────────────
  const fetchTeaser = useCallback(
    async (finalChoices) => {
      if (!selected) return;
      const quipName = selected.name;
      pushMsg(
        newQuipMsg(
          `🧵 Got it: ${finalChoices.style}, ${finalChoices.genre}, ${finalChoices.absurdity}, with ${quipName} narrating. Let's spin this yarn.`
        )
      );
      setBusy(true);
      let teaser = null;
      try {
        const r = await api.quip(
          selected.id,
          {
            task: "teaser",
            style: finalChoices.style,
            genre: finalChoices.genre,
            absurdity: finalChoices.absurdity,
            premise: premise || undefined,
            instruction:
              "Write a 1-2 sentence cinematic teaser for the story about to be told. Set the tone, hint at the theme, spoil nothing.",
          },
          gameId
        );
        teaser = r?.teaser || r?.text || r?.reaction || null;
      } catch {
        // teaser is flavour, not a gate
      } finally {
        setBusy(false);
      }
      pushMsg(
        newQuipMsg("🧶 Here's a glimpse of the tale ahead…", {
          teaser:
            teaser ||
            `A ${finalChoices.genre.toLowerCase()} tale, told ${finalChoices.style.toLowerCase()}-style, and already going wrong in the most promising way.`,
        })
      );
      setState((s) => ({ ...s, phase: PHASE.TEASER }));
    },
    [selected, gameId, premise, pushMsg]
  );

  // ─── Story generation (STEP 3) ────────────────────────────────────
  const generateStory = useCallback(async () => {
    if (!gameId) return;
    if (!(await checkQuota())) return;
    setState((s) => {
      const updated = s.messages.map((m) => (m.teaser ? { ...m, teaserLocked: true } : m));
      return { ...s, messages: updated };
    });
    setBusy(true);
    try {
      const data = await api.baseStory({
        game_id: gameId,
        style: choices.style,
        genre: choices.genre,
        absurdity: choices.absurdity,
        story_size: choices.length || "medium",
        premise: premise || undefined,
        quip_id: selected?.id,
      });
      const text = data?.story || "";
      if (!text) throw new Error("Story came back empty");
      const meta = `${variant === "storyline" ? "Create · Storyline" : "Create · Direct"} · ${choices.style} · ${choices.genre} · ${choices.absurdity} · ${selected?.name || ""}`;
      setState((s) => ({
        ...s,
        phase: PHASE.STORY,
        messages: [
          ...s.messages,
          newQuipMsg(data?.quip_intro || "Behold — your tale.", {
            story: {
              title: data?.story_title || "Your Tale",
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
  }, [gameId, choices, premise, selected, variant, checkQuota, showSnackbar]);

  // ─── Quip / variant selection ─────────────────────────────────────
  const handlePickVariant = useCallback((v) => {
    setState((s) => ({ ...s, variant: v.id, phase: PHASE.QUIP }));
  }, []);

  const handlePickQuip = useCallback(
    async (quip) => {
      if (startingQuipId) return;
      setLockedQuip(null);
      setStartingQuipId(quip.id);
      try {
        if (!(await checkQuota())) return;
        const mode = VARIANTS.find((v) => v.id === variant)?.mode || "create_direct";
        const game = await api.createGame({ mode, quip_id: quip.id, age_tier: "teen" });
        const newGameId = game?.game_id;
        if (!newGameId) throw new Error("Could not start game");

        const greeting = await api.quip(quip.id, { task: "greeting" }, newGameId);
        const greetText = greeting?.text || greeting?.greeting || greeting?.reply || "Welcome.";

        const isStoryline = variant === "storyline";
        setState((s) => ({
          ...s,
          selected: quip,
          gameId: newGameId,
          phase: isStoryline ? PHASE.PREMISE : PHASE.STYLE,
          messages: isStoryline
            ? [
                newQuipMsg(greetText),
                newQuipMsg(
                  "💡 Describe your story idea — a premise, a character, a scene, a single ridiculous sentence. I'll take it from there."
                ),
              ]
            : [
                newQuipMsg(greetText),
                newQuipMsg("📚 Choose your story's literary style.", {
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
        else showSnackbar(err.message || "Could not start Create", "error");
      } finally {
        setStartingQuipId(null);
      }
    },
    [startingQuipId, variant, checkQuota, showSnackbar]
  );

  // PlaidChat hands off here with a Quip (and sometimes a premise) already chosen.
  const prefillDone = useRef(false);
  useEffect(() => {
    if (prefillDone.current) return;
    const st = location.state || {};
    const preset = getQuip(st.quipId);
    if (!st.variant && !preset && !st.premise) return;
    prefillDone.current = true;
    const v = VARIANTS.find((x) => x.id === st.variant) || (st.premise ? VARIANTS[1] : null);
    if (v) setState((s) => ({ ...s, variant: v.id, phase: PHASE.QUIP }));
    if (st.premise) setState((s) => ({ ...s, premise: String(st.premise) }));
  }, [location.state]);

  useEffect(() => {
    if (!prefillDone.current || selected || !variant || accessLoading) return;
    const preset = getQuip(location.state?.quipId);
    if (!preset) return;
    if (isLocked(preset.id)) setLockedQuip(preset);
    else handlePickQuip(preset);
  }, [variant, selected, location.state, handlePickQuip, accessLoading, isLocked]);

  // ─── Premise submission ───────────────────────────────────────────
  const submitPremise = useCallback(
    async (raw) => {
      const value = String(raw || "").trim();
      if (!value || phase !== PHASE.PREMISE) return false;
      pushMsg(newUserMsg(value));
      setState((s) => ({ ...s, premise: value }));
      setBusy(true);
      let reaction = null;
      try {
        const r = await api.quip(
          selected.id,
          { task: "react_to_setup_choice", choice_type: "premise", choice_value: value },
          gameId
        );
        reaction = r?.reaction || r?.text || null;
      } catch {
        // optional
      } finally {
        setBusy(false);
      }
      if (reaction) pushMsg(newQuipMsg(reaction));
      setTimeout(askStyle, 250);
      return true;
    },
    [phase, selected, gameId, pushMsg, askStyle]
  );

  // ─── Setup choices ────────────────────────────────────────────────
  const advanceAfterChoice = useCallback(
    (kind, nextChoices) => {
      if (kind === "style") setTimeout(askGenre, 250);
      else if (kind === "genre") setTimeout(askAbsurdity, 250);
      else if (kind === "absurdity") setTimeout(askLength, 250);
      else if (kind === "length") setTimeout(() => fetchTeaser(nextChoices), 250);
    },
    [askGenre, askAbsurdity, askLength, fetchTeaser]
  );

  const recordChoice = useCallback(
    async (kind, opt, wasWild = false) => {
      const label = typeof opt === "string" ? opt : opt.label || opt.value;
      const value = typeof opt === "string" ? opt : opt.value ?? opt.id ?? opt.label;
      lockLastOptionsWith(kind, `${kind[0].toUpperCase()}${kind.slice(1)}: ${label}`);
      pushMsg(newUserMsg(wasWild ? `🃏 Wild Card → ${label}` : label));

      const nextChoices = { ...choices, [kind]: value };
      setState((s) => ({ ...s, choices: nextChoices }));

      const reaction = await reactToChoice(selected.id, gameId, kind, value);
      if (reaction) pushMsg(newQuipMsg(reaction));

      advanceAfterChoice(kind, nextChoices);
    },
    [choices, selected, gameId, lockLastOptionsWith, pushMsg, reactToChoice, advanceAfterChoice]
  );

  // ─── Post-story: Style It Up + PlaidMagGen-It ─────────────────────
  const remixToStyle = useCallback(
    async (newStyle, story) => {
      if (!(await checkQuota())) return;
      setBusy(true);
      pushMsg(newUserMsg(`👗 Style It Up → ${newStyle}`));
      try {
        const data = await api.remixStory({
          story: story.text,
          type: "style",
          new_style: newStyle,
          style: choices.style,
          genre: choices.genre,
          absurdity: choices.absurdity,
          game_id: gameId,
          parent_story_id: story.story_id || null,
        });
        const text = data?.story || "";
        if (!text) throw new Error("Restyled story came back empty");
        setState((s) => ({ ...s, choices: { ...s.choices, style: newStyle } }));
        pushMsg(
          newQuipMsg(data?.quip_outro || `Restyled — ${newStyle}, as ordered.`, {
            story: {
              title: data?.story_title || `${newStyle} Edition`,
              text,
              meta: `Restyled · ${newStyle} · ${selected?.name || ""}`,
              story_id: data?.story_id || null,
            },
          })
        );
      } catch (err) {
        showSnackbar(err.message || "Style It Up failed", "error");
        setState((s) => ({ ...s, messages: s.messages.slice(0, -1) }));
      } finally {
        setBusy(false);
      }
    },
    [choices, gameId, selected, pushMsg, checkQuota, showSnackbar]
  );

  const generateVisual = useCallback(
    async (styleName, story) => {
      const meta = IMAGE_STYLES[styleName];
      if (!meta) return;
      setBusy(true);
      pushMsg(newUserMsg(`🖼️ PlaidMagGen-It → ${styleName}`));
      try {
        const data = await api.image({
          style_prompt: `${IMAGE_INVOCATION}${meta.prompt} Compose as one panel.`,
          story_excerpt: String(story.text || "").replace(/\*\*/g, "").slice(0, 1500),
          panels: 1,
          size: "1024x1024",
          quality: "medium",
          n: 1,
          game_id: gameId,
        });
        const url =
          data?.[0]?.url ||
          (data?.[0]?.b64_json ? `data:image/png;base64,${data[0].b64_json}` : null);
        if (!url) throw new Error("Image generation returned nothing");

        // Best-effort persistence — the picture stays on screen either way.
        api
          .saveImage({
            ...(url.startsWith("data:") ? { image_b64: url } : { image_url: url }),
            prompt: `${styleName} — ${story.title || "PlaidLibs story"}`,
            story_id: story.story_id || null,
            size: "1024x1024",
            quality: "medium",
          })
          .catch(() => {});

        pushMsg(
          newQuipMsg("🖼️ Painted. Your tale, framed.", {
            image: { url, caption: `${styleName} · ${story.title || "Your Tale"}` },
          })
        );
      } catch (err) {
        showSnackbar(err.message || "Image generation failed", "error");
        setState((s) => ({ ...s, messages: s.messages.slice(0, -1) }));
      } finally {
        setBusy(false);
      }
    },
    [gameId, pushMsg, showSnackbar]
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
            if (m?.story) updated[messageIdx] = { ...m, story: { ...m.story, savedId: story.story_id } };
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

      if (action.kind === "restyle") {
        pushMsg(
          newQuipMsg("👗 Same tale, new tailoring — pick a literary style.", {
            optionKind: "restyle",
            options: shuffle(STYLES.filter((s) => s !== choices.style)).slice(0, 5),
            allowReshuffle: true,
            storyRef: story,
          })
        );
        return;
      }

      if (action.kind === "image") {
        pushMsg(
          newQuipMsg("🎨 Which look should the visual wear?", {
            optionKind: "imgstyle",
            options: pickImageStyles(),
            allowReshuffle: true,
            storyRef: story,
          })
        );
        return;
      }

      if (action.kind !== "remix") return;
      if (!(await checkQuota())) return;

      setBusy(true);
      pushMsg(newUserMsg(`${action.emoji} ${action.label}`));
      try {
        const data = await api.remixStory({
          story: story.text,
          type: action.id,
          style: choices.style,
          genre: choices.genre,
          absurdity: choices.absurdity,
          game_id: gameId,
          parent_story_id: story.story_id || null,
        });
        const text = data?.story || "";
        if (!text) throw new Error("Story came back empty");
        pushMsg(
          newQuipMsg(data?.quip_outro || "Plaidified.", {
            story: {
              title: data?.story_title || action.label,
              text,
              meta: `Remix · ${action.label} · ${selected?.name || ""}`,
              story_id: data?.story_id || null,
            },
          })
        );
      } catch (err) {
        showSnackbar(err.message || `${action.label} failed`, "error");
        setState((s) => ({ ...s, messages: s.messages.slice(0, -1) }));
      } finally {
        setBusy(false);
      }
    },
    [busy, choices, gameId, selected, pushMsg, handleRestart, checkQuota, showSnackbar]
  );

  // ─── Chip handlers ────────────────────────────────────────────────
  const handleChipPick = useCallback(
    (kind, opt, msg) => {
      if (kind === "restyle") {
        lockLastOptionsWith("restyle", `New style: ${opt}`);
        remixToStyle(opt, msg.storyRef);
        return;
      }
      if (kind === "imgstyle") {
        lockLastOptionsWith("imgstyle", `Visual style: ${opt}`);
        generateVisual(opt, msg.storyRef);
        return;
      }
      recordChoice(kind, opt, false);
    },
    [lockLastOptionsWith, remixToStyle, generateVisual, recordChoice]
  );

  const handleWildCard = useCallback(
    (kind) => {
      let opt;
      if (kind === "style") opt = shuffle(STYLES)[0];
      else if (kind === "genre") opt = shuffle(GENRES_ALL)[0];
      else if (kind === "absurdity") opt = ABSURDITY[Math.floor(Math.random() * ABSURDITY.length)];
      else if (kind === "length") opt = shuffle(STORY_LENGTHS)[0];
      if (opt) recordChoice(kind, opt, true);
    },
    [recordChoice]
  );

  const handleReshuffle = useCallback(
    (kind) => {
      setState((s) => {
        const idx = [...s.messages]
          .reverse()
          .findIndex((m) => m.optionKind === kind && !m.optionsLocked);
        if (idx < 0) return s;
        const realIdx = s.messages.length - 1 - idx;
        const updated = [...s.messages];
        const next =
          kind === "style"
            ? pickStyleOptions()
            : kind === "genre"
              ? pickGenreOptions()
              : kind === "imgstyle"
                ? pickImageStyles()
                : shuffle(STYLES).slice(0, 5);
        updated[realIdx] = { ...updated[realIdx], options: next };
        return { ...s, messages: updated };
      });
    },
    []
  );

  const handleFeature = useCallback(
    (f) => {
      if (f.to) navigate(f.to);
      else showSnackbar(`${f.label} is coming soon`, "info");
    },
    [navigate, showSnackbar]
  );

  const chatBarPlaceholder =
    phase === PHASE.PREMISE
      ? "Type your story idea — a premise, a character, a scene…"
      : phase === PHASE.VARIANT
        ? "Pick how you'd like to start"
        : phase === PHASE.QUIP
          ? "If you would like to learn more about any Quip, click on '?' next to their name"
          : phase === PHASE.STORY
            ? "Use the buttons above to remix, or start something new"
            : "Pick an option above";

  return (
    <div className="flex flex-col h-full px-4 pt-6 pb-6 overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden min-h-0">
        {lockedQuip && (
          <UpgradeBanner
            title={`${lockedQuip.name} is a Premium Quip`}
            message={`${lockedQuip.epithet} isn't available on the Free plan. Upgrade to unlock every narrator — or carry on with an unlocked one.`}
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
              onLetsGo={generateStory}
            />
          ) : phase === PHASE.VARIANT ? (
            <VariantSelect onPick={handlePickVariant} />
          ) : (
            <QuipSelect
              icon={createIcon}
              iconAlt="Create"
              heading="Pick your mood. Choose your guide. Or let fate decide."
              subheading={
                variant === "storyline"
                  ? "Who should retell your idea?"
                  : "Who's narrating this one?"
              }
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
        <ChatBar
          placeholder={chatBarPlaceholder}
          disabled={phase !== PHASE.PREMISE}
          busy={busy}
          onSubmit={submitPremise}
        />
      </div>

      <div className="w-full pt-2">
        <FeatureButtons active="create" exclude={["create"]} onSelect={handleFeature} />
      </div>
    </div>
  );
};

export default CreateMode;
