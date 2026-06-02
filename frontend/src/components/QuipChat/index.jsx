import { useState, useRef, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import useMe from '../../hooks/useMe';
import {
  STYLE_CONFIG,
  STYLES,
  GENRES_CORE,
  GENRES_FLEX,
  GENRES_BONUS,
  ABSURDITY_LEVELS,
  SIZE_LABELS,
  IMAGE_STYLES,
  IMAGE_INVOCATION,
  shuffle,
} from '../../lib/playData';
import { extractBlanks, assembleStory } from '../../lib/blankExtract';
import './quipchat.css';

const QUIP_LABELS = {
  MacQuip: 'MacQuip™',
  DJQWip: "DJ Q'Wip™",
  DonQuip: 'DonQuip™',
  ErrQuip: 'ErrQuip™',
  McQuip: 'McQuip™',
  SoQuip: 'SoQuip™',
};
const FREE_QUIPS = new Set(['MacQuip', 'SoQuip']);

const renderInline = (text) => {
  if (typeof text !== 'string') text = String(text || '');
  return text.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
    p.startsWith('**') && p.endsWith('**')
      ? <strong key={i}>{p.slice(2, -2)}</strong>
      : <span key={i}>{p}</span>
  );
};

// Defensively coerce any "story" shape — string, array of strings, array of objects, single object —
// into a flat string so we never render "[object Object]" if the model emits a structured payload.
const coerceStoryText = (val) => {
  if (typeof val === 'string') return val;
  if (Array.isArray(val)) {
    return val
      .map((item) => {
        if (item == null) return '';
        if (typeof item === 'string') return item;
        if (typeof item === 'object') {
          return (
            item.text || item.body || item.content || item.story || item.paragraph ||
            item.line || item.caption || item.description || item.value ||
            (item.title ? `${item.title}\n` : '') || ''
          );
        }
        return String(item);
      })
      .filter(Boolean)
      .join('\n\n');
  }
  if (val && typeof val === 'object') {
    return val.text || val.body || val.content || val.story || '';
  }
  return val == null ? '' : String(val);
};

const renderStoryBody = (text) => {
  text = coerceStoryText(text);
  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return paragraphs.map((p, pi) => {
    const lines = p.split(/\n/);
    return (
      <p key={pi}>
        {lines.map((line, li) => (
          <span key={li}>
            {renderInline(line)}
            {li < lines.length - 1 && <br />}
          </span>
        ))}
      </p>
    );
  });
};

// Convert any image url (data: or http) to a same-origin blob URL.
const toBlobUrl = async (url) => {
  const r = await fetch(url, { mode: 'cors' });
  const blob = await r.blob();
  return URL.createObjectURL(blob);
};

const downloadImage = async (url, filename = 'plaidmaggen.png') => {
  try {
    const obj = await toBlobUrl(url);
    const a = document.createElement('a');
    a.href = obj;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(obj), 4000);
  } catch (_err) {
    window.open(url, '_blank');
  }
};

// Browsers block top-level navigation to data: URLs — convert to a blob URL first.
const openFullSize = async (url) => {
  try {
    const obj = await toBlobUrl(url);
    window.open(obj, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(obj), 60000);
  } catch (_err) {
    window.open(url, '_blank');
  }
};

const extractText = (r) =>
  r?.text || r?.reply || r?.response || r?.message || r?.answer || r?.content ||
  r?.greeting || r?.quip_outro || (typeof r?.raw === 'string' ? r.raw : null);

export default function QuipChat({ quipId }) {
  const isLoggedIn = useSelector((s) => Boolean(s.auth.user && s.auth.accessToken));
  const { me, refresh: refreshMe } = useMe();
  const quipName = QUIP_LABELS[quipId] || quipId;
  const plan = me?.plan || 'free';
  const quipAllowedByPlan = plan !== 'free' || FREE_QUIPS.has(quipId);
  const planLabel = plan ? plan.charAt(0).toUpperCase() + plan.slice(1) : 'Free';
  const storyLimit = me?.usage?.story_cap ?? 0;
  const storyUsed = me?.usage?.stories_used ?? 0;
  const credits = me?.credits_balance ?? 0;
  const periodLabel = plan === 'free' ? 'week' : 'month';

  const [mode, setMode] = useState(null);
  const [gameId, setGameId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [state, setState] = useState(emptyState());

  function emptyState() {
    return {
      phase: null,
      style: null, genre: null, absurdity: null,
      storySize: null, targetBlanks: null,
      originalStory: null, storyTitle: null, storyId: null,
      teaser: null,
      blanks: [], filled: [], idx: 0,
      finalStory: null,
      // PlaidMagGen mini-flow:
      magVisualStyle: null, magPanels: null, magLayout: null,
    };
  }

  const logRef = useRef(null);
  const rootRef = useRef(null);
  const didScrollIntoView = useRef(false);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  useEffect(() => {
    if (mode && !didScrollIntoView.current && rootRef.current) {
      rootRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      didScrollIntoView.current = true;
    }
    if (!mode) didScrollIntoView.current = false;
  }, [mode]);

  const addMsg = (kind, content, extra) =>
    setMessages((m) => [...m, { id: Date.now() + Math.random(), kind, content, ...extra }]);

  const callQuip = useCallback(
    async (task, opts = {}) => {
      try {
        return await api.quip(quipId, task, opts.gameId ?? gameId);
      } catch (err) {
        return { error: err.message };
      }
    },
    [quipId, gameId]
  );

  const reset = () => {
    setMessages([]);
    setInput('');
    setGameId(null);
    setProgress(0);
    setState(emptyState());
  };

  const ensureGame = async (modeName) => {
    if (!isLoggedIn) return null;
    try {
      const { game_id } = await api.createGame({ quip_id: quipId, mode: modeName });
      setGameId(game_id);
      return game_id;
    } catch (err) {
      addMsg('quip', err.message || 'Could not start a game.');
      return null;
    }
  };

  // ───────── PlaidChat ─────────
  const startChat = async () => {
    setMode('chat');
    reset();
    const g = await ensureGame('plaidchat');
    setBusy(true);
    const r = await callQuip({ task: 'greeting', context: 'plaidchat' }, { gameId: g });
    setBusy(false);
    addMsg('quip', extractText(r) || `Hello — I am ${quipName}.`);
  };

  const sendChat = async () => {
    if (!input.trim()) return;
    const v = input.trim();
    setInput('');
    addMsg('user', v);
    setBusy(true);
    const r = await callQuip({ task: 'plaidchat', user_input: v });
    setBusy(false);
    addMsg('quip', extractText(r) || (r.error ? `Error: ${r.error}` : '(no reply)'));
  };

  // ───────── LibAte: setup phase ─────────
  const startLibAte = async () => {
    setMode('libate');
    reset();
    const g = await ensureGame('libate');
    if (isLoggedIn && !g) return;
    setProgress(5);
    setState((s) => ({ ...s, phase: 'style' }));
    askStyle();
  };

  const askStyle = () => {
    const picks = shuffle(STYLES).slice(0, 5);
    addMsg('quip', 'First — **how shall we tell this tale?**');
    addMsg('chips', picks, { phase: 'style', supportsReshuffle: true });
  };

  const askGenre = () => {
    const picks = [...shuffle(GENRES_CORE).slice(0, 3), ...shuffle([...GENRES_FLEX, ...GENRES_BONUS]).slice(0, 2)];
    addMsg('quip', 'Now — **what kind of tale?**');
    addMsg('chips', shuffle(picks), { phase: 'genre', supportsReshuffle: true });
    setProgress(15);
  };

  const askAbsurdity = () => {
    addMsg('quip', 'Last — **how wild?**');
    addMsg('chips', ABSURDITY_LEVELS.map((l) => `${l.emoji} ${l.name}`), {
      phase: 'absurdity',
      hints: ABSURDITY_LEVELS.map((l) => l.desc),
    });
    setProgress(25);
  };

  const askSize = (currentStyle) => {
    const cfg = STYLE_CONFIG[currentStyle] || { blanks: [8, 12] };
    const counts = {
      Short: cfg.blanks[0],
      Medium: Math.round((cfg.blanks[0] + cfg.blanks[1]) / 2),
      Long: cfg.blanks[1],
    };
    addMsg('quip', 'One more — **how long should this tale be?**');
    addMsg('chips', SIZE_LABELS.map((s) => `${s.emoji} ${s.name}`), {
      phase: 'size',
      hints: SIZE_LABELS.map((s) => `${counts[s.name]} blanks — ${
        s.name === 'Short' ? 'quick and punchy' : s.name === 'Medium' ? 'the sweet spot' : 'the full experience'
      }`),
      sizeCounts: counts,
    });
    setProgress(28);
  };

  const reactToChoice = async (choiceType, choiceValue) => {
    setBusy(true);
    const r = await callQuip({
      task: 'react_to_setup_choice',
      choice_type: choiceType,
      choice_value: choiceValue,
    });
    setBusy(false);
    const reaction = r.reaction || extractText(r);
    if (reaction) addMsg('quip', reaction);
    addMsg('locked', { type: choiceType, value: choiceValue });
  };

  const reshuffle = (phase) => {
    if (phase === 'style') askStyle();
    else if (phase === 'genre') askGenre();
  };

  const onChip = async (value, meta = {}) => {
    const phase = meta.phase || state.phase;

    // Post-story "Style It Up" picker — value is the new style.
    if (phase === 'restyle') {
      addMsg('user', value);
      await doRemix('style', { new_style: value });
      return;
    }

    // PlaidMagGen mini-flow
    if (phase === 'mag-style') {
      if (value === 'reshuffle') return startPlaidMagGen();
      if (value === 'wild') {
        const pick = shuffle(meta.allStyles || Object.keys(IMAGE_STYLES))[0];
        addMsg('user', `Wild Card! → ${pick}`);
        setState((s) => ({ ...s, magVisualStyle: pick }));
        askMagPanels(pick);
        return;
      }
      const cleaned = value.replace(/^[^\w]+/u, '').trim(); // strip leading emoji
      addMsg('user', value);
      setState((s) => ({ ...s, magVisualStyle: cleaned }));
      askMagPanels(cleaned);
      return;
    }
    if (phase === 'mag-panels') {
      addMsg('user', value);
      const isSingle = /single/i.test(value);
      setState((s) => ({ ...s, magPanels: isSingle ? 1 : 3, magLayout: isSingle ? 'single' : null }));
      if (isSingle) {
        // Fire generation on next tick so state has settled.
        setTimeout(() => generateMagImage(), 0);
      } else {
        askMagLayout();
      }
      return;
    }
    if (phase === 'mag-layout') {
      addMsg('user', value);
      const layout = /horizontal/i.test(value) ? 'horizontal' : 'vertical';
      setState((s) => ({ ...s, magLayout: layout }));
      setTimeout(() => generateMagImage(), 0);
      return;
    }

    if (phase === 'style' && value === 'wild') {
      const pick = shuffle(STYLES)[0];
      addMsg('user', `Wild Card! → ${pick}`);
      await applyPick('style', pick);
      return;
    }
    if (phase === 'style' && value === 'reshuffle') return reshuffle('style');
    if (phase === 'genre' && value === 'wild') {
      const pick = shuffle([...GENRES_CORE, ...GENRES_FLEX, ...GENRES_BONUS])[0];
      addMsg('user', `Wild Card! → ${pick}`);
      await applyPick('genre', pick);
      return;
    }
    if (phase === 'genre' && value === 'reshuffle') return reshuffle('genre');
    if (phase === 'absurdity' && value === 'wild') {
      const pick = shuffle(ABSURDITY_LEVELS)[0].name;
      addMsg('user', `Wild Card! → ${pick}`);
      await applyPick('absurdity', pick);
      return;
    }
    if (phase === 'size' && value === 'wild') {
      const names = ['Short', 'Medium', 'Long'];
      const pickName = shuffle(names)[0];
      const count = meta.sizeCounts?.[pickName] ?? 8;
      addMsg('user', `Wild Card! → ${pickName}`);
      await applyPick('size', pickName, { count });
      return;
    }

    addMsg('user', value);
    if (phase === 'absurdity') {
      const clean = value.replace(/^[🟢🟡🔴\s]+/u, '').trim();
      await applyPick('absurdity', clean);
    } else if (phase === 'size') {
      const clean = value.replace(/^[📄📑📚\s]+/u, '').trim();
      const count = meta.sizeCounts?.[clean] ?? 8;
      await applyPick('size', clean, { count });
    } else {
      await applyPick(phase, value);
    }
  };

  const applyPick = async (phase, value, extras = {}) => {
    if (phase === 'style') {
      setState((s) => ({ ...s, style: value, phase: 'genre' }));
      await reactToChoice('style', value);
      askGenre();
    } else if (phase === 'genre') {
      setState((s) => ({ ...s, genre: value, phase: 'absurdity' }));
      await reactToChoice('genre', value);
      askAbsurdity();
    } else if (phase === 'absurdity') {
      setState((s) => ({ ...s, absurdity: value, phase: 'size' }));
      await reactToChoice('absurdity', value);
      askSize(state.style);
    } else if (phase === 'size') {
      const sizeKey = value.toLowerCase();
      const count = extras.count;
      setState((s) => ({ ...s, storySize: sizeKey, targetBlanks: count, phase: 'recap' }));
      addMsg('locked', { type: 'size', value: `${value} — ${count} blanks` });
      // Persist setup on the game row.
      if (gameId) {
        api.updateGame(gameId, {
          style: state.style, genre: state.genre, absurdity: state.absurdity,
          story_size: sizeKey, target_blanks: count, current_phase: 'recap',
        }).catch(() => {});
      }
      await runRecapTeaserAndStory(count);
    }
  };

  // ───────── LibAte: recap → teaser → base story → extract blanks ─────────
  const runRecapTeaserAndStory = async (blankCount) => {
    setProgress(30);
    // 1. Setup recap card
    addMsg('recap', {
      style: state.style,
      genre: state.genre,
      absurdity: state.absurdity,
      size: state.storySize || 'medium',
      host: quipName,
    });

    // 2. Teaser — call generate_teaser; show only if we got something usable.
    setBusy(true);
    const tr = await callQuip({
      task: 'generate_teaser',
      style: state.style,
      genre: state.genre,
      absurdity: state.absurdity,
    });
    setBusy(false);
    const teaser = tr.teaser || tr.text || tr.preview || tr.intro || extractText(tr);
    if (teaser && !tr.error) {
      setState((s) => ({ ...s, teaser }));
      addMsg('teaser', teaser);
    }
    setProgress(40);

    // 3. Base-model story (gpt-4o-mini)
    addMsg('system', '✨ Writing the full tale behind the scenes…');
    setBusy(true);
    let storyData;
    try {
      storyData = await api.baseStory({
        game_id: gameId,
        style: state.style,
        genre: state.genre,
        absurdity: state.absurdity,
        story_size: state.storySize || 'medium',
        format_instructions: STYLE_CONFIG[state.style]?.format || '',
      });
    } catch (err) {
      setBusy(false);
      addMsg('quip', 'Story generation failed: ' + err.message);
      return;
    }
    setBusy(false);
    const fullStory = storyData.story || '';
    const storyTitle = storyData.story_title || 'Your Tale';
    if (!fullStory) {
      addMsg('quip', 'Story generation returned empty. Try again.');
      return;
    }
    setState((s) => ({ ...s, originalStory: fullStory, storyTitle, storyId: storyData.story_id }));
    addMsg('quip', `The story is written. Now I need **${blankCount} words** from YOU to remix it. Your words replace key parts of the tale — the weirder, the better.`);
    setProgress(55);

    // 4. Extract blanks from story (client-side regex)
    addMsg('system', 'Identifying key words to blank out…');
    const localBlanks = extractBlanks(fullStory, blankCount);
    if (!localBlanks.length) {
      addMsg('quip', 'Could not pull blanks from the story. Try a different size.');
      return;
    }

    // 5. Persist blanks rows so we get DB ids back.
    let dbBlanks = localBlanks;
    if (gameId) {
      try {
        const res = await api.postBlanks(gameId, localBlanks);
        const rows = res?.blanks || [];
        dbBlanks = localBlanks.map((b, i) => ({ ...b, id: rows[i]?.id }));
      } catch (err) {
        console.warn('[QuipChat] postBlanks failed:', err.message);
      }
    }

    setState((s) => ({ ...s, blanks: dbBlanks, idx: 0, phase: 'blanks' }));
    askNextBlank(dbBlanks, 0);
  };

  const askNextBlank = (blanks, i) => {
    if (i >= blanks.length) return revealStory(blanks);
    setProgress(55 + Math.round((i / blanks.length) * 35));
    const b = blanks[i];
    addMsg('blank-prompt', { index: i, total: blanks.length, pos: b.pos || b.part_of_speech, hint: b.hint });
  };

  // Local fallback bank for offline / failed suggest_for_me calls.
  const SURPRISE_FALLBACK = {
    adjective: ['suspiciously cheerful', 'cosmically smug', 'vengefully optimistic', 'unreasonably moist'],
    noun: ['a sentient pickle', 'chaos itself', 'the concept of Tuesday'],
    verb: ['moonwalk', 'aggressively knit', 'yodel'],
    place: ['inside a volcano gift shop', 'a haunted laundromat', "the moon's gift shop"],
    food: ['gas station sushi', 'enchanted waffles', 'cursed fondue'],
    animal: ['a gecko with trust issues', 'a very opinionated llama', 'a pelican in a necktie'],
    emotion: ['profound betrayal', 'aggressive optimism', 'chaotic serenity'],
    sound: ['SKRONK', 'BWAAAMP', 'wet thunder'],
    character_name: ['Gerald Picklebottom III', 'Barnaby Fudgewick', 'Baron von Pancake'],
    exclamation: ['BEHOLD MY GENIUS', 'NOT THE WAFFLES', 'RELEASE THE GEESE'],
    object: ['a tiny accordion', 'a rubber chicken', 'a cursed umbrella'],
    number: ['437', '742', 'exactly 7.5'],
    color: ['mood ring teal', 'sad-marigold', 'thunderhead violet'],
    clothing: ['a kilt of regret', 'cargo shorts in a tux', 'a haunted scarf'],
    profession: ['the Mayor of Tuesday', 'a freelance bard', 'an unlicensed clown'],
    liquid: ['hot mayonnaise', 'beet juice', 'cold coffee tears'],
    body_part: ['left eyebrow', 'the small of the back', 'a pinky toe'],
    adverb: ['suspiciously', 'dramatically', 'reluctantly'],
    verb_ing: ['interpretive dancing', 'aggressively knitting', 'moonwalking'],
  };

  const surpriseMe = async () => {
    const b = state.blanks[state.idx];
    if (!b) return;
    addMsg('user', '🎲 Surprise Me!');
    setBusy(true);
    const r = await callQuip({
      task: 'suggest_for_me',
      blank_id: b.id,
      part_of_speech: b.part_of_speech || b.pos,
      prompt: b.prompt,
      absurdity: state.absurdity,
    });
    setBusy(false);

    let pick = '';
    const list = Array.isArray(r.suggestions) ? r.suggestions : [];
    if (list.length) {
      const s = list[Math.floor(Math.random() * list.length)];
      pick = typeof s === 'string' ? s : (s.value || s.word || s.text || s.suggestion || '');
    }
    if (!pick) {
      const pool = SURPRISE_FALLBACK[b.part_of_speech || b.pos] || SURPRISE_FALLBACK.noun;
      pick = pool[Math.floor(Math.random() * pool.length)];
    }
    // Quietly submit the picked value as if the user typed it.
    submitBlank(pick);
  };

  const submitBlank = async (forcedValue) => {
    const raw = (forcedValue ?? input).trim();
    if (!raw) return;
    setInput('');
    addMsg('user', raw);
    const b = state.blanks[state.idx];
    const isFinal = state.idx === state.blanks.length - 1;

    setBusy(true);
    const r = await callQuip({
      task: 'react_to_blank',
      blank_id: b?.id,
      part_of_speech: b?.part_of_speech || b?.pos,
      prompt: b?.prompt,
      user_input: raw,
      absurdity: state.absurdity,
      is_final_blank: isFinal,
    });
    setBusy(false);
    const reaction = r.reaction || extractText(r);
    const verdict = (r.verdict || '').toLowerCase();
    const alternatives = Array.isArray(r.alternatives)
      ? r.alternatives.map((a) => (typeof a === 'string' ? a : a?.value || a?.text || a?.suggestion || a?.word || '')).filter(Boolean)
      : [];
    addMsg('blank-react', { reaction, verdict, alternatives, index: state.idx, value: raw, pos: b?.part_of_speech || b?.pos });

    const updated = {
      ...state,
      filled: [...state.filled, { blank_id: b?.id, prompt: b?.prompt, value: raw, original_word: b?.original_word }],
      idx: state.idx + 1,
    };
    setState(updated);
    askNextBlank(updated.blanks, updated.idx);
  };

  const revealStory = async () => {
    setProgress(90);
    let assembled = assembleStory(state.originalStory, state.filled);

    // Server-side grammar smoothing pass (matches reference).
    addMsg('system', '✨ Polishing your story…');
    setBusy(true);
    try {
      const sr = await api.smoothStory({ story: assembled, story_id: state.storyId });
      if (sr?.smoothed) assembled = sr.smoothed;
    } catch (_err) { /* keep unsmoothed on failure */ }
    setBusy(false);
    setProgress(100);

    setState((s) => ({ ...s, finalStory: assembled, phase: 'done' }));
    addMsg('story', {
      title: state.storyTitle || 'Your Tale',
      body: assembled,
      outro: 'The tale is told — reshaped by YOUR words.',
      meta: `LibAte · ${state.style} · ${state.genre} · ${state.absurdity} · ${quipName}`,
    });

    // Chaos report — score the user's inputs.
    setBusy(true);
    try {
      const score = await api.scoreInputs({
        quipId,
        style: state.style, genre: state.genre, absurdity: state.absurdity,
        inputs: state.filled.map((f) => ({ prompt: f.prompt, value: f.value })),
      });
      addMsg('chaos-report', {
        creativity: score?.creativity ?? null,
        chaos: score?.chaos ?? null,
        plaidness: score?.plaidness ?? null,
        verdict: score?.verdict || '',
      });
    } catch (_err) { /* skip on error */ }
    setBusy(false);

    addMsg('remix-bar', null);
  };

  // ───────── Post-story actions ─────────
  const doRemix = async (type, opts = {}) => {
    if (!state.finalStory) return;
    addMsg('system',
      type === 'fluff' ? '☁️ Fluffing it up…' :
      type === 'dial' ? '🎚️ Dialing it up…' :
      type === 'plaidgerize' ? '🎲 Plaidgerizing… logic is not invited…' :
      type === 'style' ? `✏️ Restyling to ${opts.new_style}…` :
      '🪄 Remixing…'
    );
    setBusy(true);
    try {
      const r = await api.remixStory({
        story: state.finalStory,
        type,
        style: state.style,
        genre: state.genre,
        absurdity: state.absurdity,
        new_style: opts.new_style,
        game_id: gameId,
        parent_story_id: state.storyId,
      });
      setBusy(false);
      addMsg('story', {
        title: r.story_title || 'Remixed',
        body: r.story || '',
        outro: r.quip_outro || '',
        meta: `Remix (${type}) · ${r.style || state.style} · ${state.genre} · ${r.absurdity || state.absurdity} · ${quipName}`,
      });
      setState((s) => ({ ...s, finalStory: r.story || s.finalStory, storyId: r.story_id || s.storyId }));
      addMsg('remix-bar', null);
    } catch (err) {
      setBusy(false);
      addMsg('quip', 'Remix failed: ' + err.message);
    }
  };

  const doStyleRemixPicker = () => {
    const opts = shuffle(STYLES.filter((s) => s !== state.style)).slice(0, 5);
    addMsg('quip', 'Same story, new style! Pick a new literary form:');
    addMsg('chips', opts, { phase: 'restyle' });
  };

  const doContinue = async () => {
    if (!state.finalStory) return;
    addMsg('system', '📖 Continuing the tale…');
    setBusy(true);
    try {
      const r = await api.continueStory({
        story: state.finalStory,
        style: state.style,
        genre: state.genre,
        absurdity: state.absurdity,
        game_id: gameId,
        parent_story_id: state.storyId,
      });
      setBusy(false);
      addMsg('story', {
        title: 'Continuation',
        body: r.continuation || '',
        outro: r.quip_outro || '',
        meta: `Continue · ${state.style} · ${state.genre} · ${state.absurdity} · ${quipName}`,
      });
      if (r.story_id) setState((s) => ({ ...s, storyId: r.story_id }));
      addMsg('remix-bar', null);
    } catch (err) {
      setBusy(false);
      addMsg('quip', 'Continue failed: ' + err.message);
    }
  };

  // ───────── PlaidMagGen inline mini-flow ─────────
  const startPlaidMagGen = () => {
    if (!state.finalStory) {
      addMsg('quip', 'I need a story first, lad. Run a LibAte and then I can paint it.');
      return;
    }
    addMsg('quip', '**🎨 PlaidMagGen™** — Let’s turn this tale into a visual!');
    addMsg('quip', 'First — **pick a visual style:**');
    const allStyles = Object.keys(IMAGE_STYLES);
    const picks = shuffle(allStyles).slice(0, 5);
    addMsg('chips', picks.map((s) => `${IMAGE_STYLES[s].emoji} ${s}`), {
      phase: 'mag-style',
      supportsReshuffle: true,
      allStyles,
    });
  };

  const askMagPanels = (visualStyle) => {
    addMsg('quip', `**${visualStyle}** — now, **how many panels?**`);
    addMsg('chips', ['🖼 Single Panel', '📖 Three Panels'], {
      phase: 'mag-panels',
      hints: ['One stunning image capturing the story', 'A visual triptych — beginning, middle, end'],
    });
  };

  const askMagLayout = () => {
    addMsg('quip', '**Panel layout:**');
    addMsg('chips', ['▬ Horizontal Strip', '▮ Vertical Stack'], {
      phase: 'mag-layout',
      hints: ['Classic strip — panels side by side', 'Mobile-friendly — panels top to bottom'],
    });
  };

  const generateMagImage = async () => {
    const styleName = state.magVisualStyle;
    const meta = IMAGE_STYLES[styleName];
    if (!meta) {
      addMsg('quip', 'Visual style missing — try again.');
      return;
    }
    const panels = state.magPanels || 1;
    const layout = state.magLayout || 'single';

    const layoutWord = panels === 1 ? 'one panel' : (layout === 'horizontal' ? 'three horizontal panels' : 'three vertical panels');
    // Hand the backend the visual style and the raw story separately.
    // The server will distill the story into a safe "panel beats" description before
    // sending it to the image model — avoids OpenAI image safety false-positives.
    const stylePrompt = `${IMAGE_INVOCATION}${meta.prompt} Compose as ${layoutWord}.`;
    const storyExcerpt = String(state.finalStory || '').replace(/\*\*/g, '').slice(0, 1500);

    addMsg('system', `🎨 Painting ${styleName}…`);
    setBusy(true);
    try {
      const data = await api.image({
        style_prompt: stylePrompt,
        story_excerpt: storyExcerpt,
        panels,
        size: panels === 1 ? '1024x1024' : (layout === 'horizontal' ? '1536x1024' : '1024x1536'),
        quality: 'medium',
        n: 1,
        game_id: gameId,
      });
      const url = data?.[0]?.url || (data?.[0]?.b64_json ? `data:image/png;base64,${data[0].b64_json}` : null);
      if (!url) {
        addMsg('quip', 'Image generation returned nothing. Try a different style.');
        setBusy(false);
        return;
      }
      // Best-effort upload to B2 + persistence.
      try {
        const isData = url.startsWith('data:');
        await api.saveImage({
          ...(isData ? { image_b64: url } : { image_url: url }),
          prompt,
          story_id: state.storyId,
          size: panels === 1 ? '1024x1024' : (layout === 'horizontal' ? '1536x1024' : '1024x1536'),
          quality: 'medium',
        });
      } catch (_err) { /* keep the image visible even if persistence fails */ }
      setBusy(false);
      addMsg('image', { url, prompt: `${styleName} · ${layoutWord}` });
      addMsg('remix-bar', null);
    } catch (err) {
      setBusy(false);
      addMsg('quip', 'Image gen failed: ' + (err.message || 'unknown error'));
    }
  };

  const saveStory = async () => {
    if (!state.storyId) {
      addMsg('system', 'No story id to save (sign in to save to library).');
      return;
    }
    if (!isLoggedIn) { alert('Sign in to save.'); return; }
    try {
      await api.saveStory(state.storyId);
      addMsg('system', 'Saved to your library.');
      refreshMe();
    } catch (err) {
      addMsg('system', 'Save failed: ' + err.message);
    }
  };

  const inputEnabled =
    (mode === 'chat' && !busy) || (mode === 'libate' && state.phase === 'blanks' && !busy);

  const onSubmitInput = () => {
    if (mode === 'chat') return sendChat();
    if (state.phase === 'blanks') return submitBlank();
  };

  // ───────── render helpers ─────────
  const renderChip = (m) => {
    const sizeCounts = m.sizeCounts;
    const phase = m.phase;
    const showWild = ['style', 'genre', 'absurdity', 'size', 'mag-style'].includes(phase);
    const showReshuffle = m.supportsReshuffle;
    return (
      <div className="chips" key={m.id}>
        {m.content.map((label, i) => (
          <button key={i} className="chip" onClick={() => onChip(label, m)}>
            {label}
            {m.hints?.[i] && <small> · {m.hints[i]}</small>}
            {sizeCounts && phase === 'size' && (
              <small> · {sizeCounts[label.replace(/^[📄📑📚\s]+/u, '').trim()] || ''} blanks</small>
            )}
          </button>
        ))}
        {showWild && (
          <button className="chip chip--special" onClick={() => onChip('wild', m)}>🃏 Wild Card</button>
        )}
        {showReshuffle && (
          <button className="chip chip--special" onClick={() => onChip('reshuffle', m)}>🔁 Reshuffle</button>
        )}
      </div>
    );
  };

  return (
    <div className="quipchat" id="quipchat" ref={rootRef}>
      <div className="quipchat__header">
        <h2>Play with {quipName}</h2>
        <p>Pick a mode — story-craft (LibAte) or open chat (PlaidChat).</p>
        {isLoggedIn && me && (
          <div className="quipchat__usage">
            <span className="quipchat__pill">{planLabel} plan</span>
            <span>{storyUsed}/{storyLimit} stories this {periodLabel}</span>
            {credits > 0 && <span>+{credits} credits</span>}
            <Link to="/dashboard/subscription" className="quipchat__upgrade-link">Manage</Link>
          </div>
        )}
        {isLoggedIn && me && !quipAllowedByPlan && (
          <div className="quipchat__lock">
            <strong>{quipName}</strong> is locked on your <strong>{planLabel}</strong> plan.{' '}
            <Link to="/dashboard/subscription">Upgrade to play with all 6 Quips →</Link>
          </div>
        )}
        {!isLoggedIn && (
          <div className="quipchat__lock">
            <Link to="/login">Sign in</Link> to play, save stories, and track usage.
          </div>
        )}
      </div>

      {!mode && (
        <div className="quipchat__modes">
          <button className="quipchat__mode" onClick={startLibAte} disabled={!quipAllowedByPlan}>
            <span className="ico">📝</span>
            <strong>LibAte</strong>
            <em>Pick style, genre, absurdity, and size — then fill the blanks.</em>
          </button>
          <button className="quipchat__mode" onClick={startChat} disabled={!quipAllowedByPlan}>
            <span className="ico">💬</span>
            <strong>PlaidChat</strong>
            <em>Talk freely with {quipName}.</em>
          </button>
        </div>
      )}

      {mode && (
        <div className="quipchat__board">
          <div className="quipchat__toolbar">
            <span className="tag">Mode: <strong>{mode === 'libate' ? 'LibAte' : 'PlaidChat'}</strong></span>
            {state.style && <span className="tag">{state.style}</span>}
            {state.genre && <span className="tag">{state.genre}</span>}
            {state.absurdity && <span className="tag">{state.absurdity}</span>}
            {state.storySize && <span className="tag">{state.storySize}</span>}
            <button className="quipchat__reset" onClick={() => { setMode(null); reset(); }}>← Back</button>
          </div>

          {mode === 'libate' && (
            <div className="quipchat__progress"><div className="quipchat__progress-fill" style={{ width: `${progress}%` }} /></div>
          )}

          <div className="quipchat__log" ref={logRef}>
            {messages.map((m) => {
              if (m.kind === 'quip')
                return (
                  <div key={m.id} className="msg msg--quip">
                    <div className="msg__label">{quipName}</div>
                    <div className="msg__content">{renderInline(m.content)}</div>
                  </div>
                );
              if (m.kind === 'user')
                return <div key={m.id} className="msg msg--user">{m.content}</div>;
              if (m.kind === 'system')
                return <div key={m.id} className="msg msg--system">{m.content}</div>;
              if (m.kind === 'locked')
                return (
                  <div key={m.id} className="locked-pill">
                    <span className="locked-pill__check">✅</span>
                    <span className="locked-pill__label">
                      {m.content.type.charAt(0).toUpperCase() + m.content.type.slice(1)}:
                    </span>
                    <strong>{m.content.value}</strong>
                  </div>
                );
              if (m.kind === 'chips') return renderChip(m);
              if (m.kind === 'recap')
                return (
                  <div key={m.id} className="msg msg--quip">
                    <div className="msg__label">{quipName}</div>
                    <div className="msg__content">
                      <strong>📋 Setup:</strong>
                      <ul style={{ margin: '0.5em 0 0', paddingLeft: '1em' }}>
                        <li>Style: <strong>{m.content.style}</strong></li>
                        <li>Genre: <strong>{m.content.genre}</strong></li>
                        <li>Absurdity: <strong>{m.content.absurdity}</strong></li>
                        <li>Size: <strong>{m.content.size}</strong></li>
                        <li>Host: <strong>{m.content.host}</strong></li>
                      </ul>
                    </div>
                  </div>
                );
              if (m.kind === 'teaser')
                return (
                  <div key={m.id} className="msg msg--quip">
                    <div className="msg__label">{quipName}</div>
                    <div className="msg__content">
                      <strong>🎬 TEASER:</strong><br />
                      <em>"{m.content}"</em>
                    </div>
                  </div>
                );
              if (m.kind === 'blank-prompt')
                return (
                  <div key={m.id} className="msg msg--quip">
                    <div className="msg__label">{quipName}</div>
                    <div className="msg__content">
                      <strong>Blank {m.content.index + 1} of {m.content.total}: Give me a {(m.content.pos || 'word').replace(/_/g, ' ')}</strong>
                      {m.content.hint && <em style={{ color: '#888', marginLeft: 6 }}>({m.content.hint})</em>}
                    </div>
                  </div>
                );
              if (m.kind === 'blank-react') {
                const v = m.content.verdict;
                const tag =
                  v === 'great' || v === 'exceptional' ? '🌟' :
                  v === 'boring' ? '⚠️' :
                  v === 'inappropriate' ? '🚫' : null;
                return (
                  <div key={m.id} className="msg msg--quip">
                    <div className="msg__label">{quipName}</div>
                    <div className="msg__content">
                      {m.content.reaction && <div>{renderInline(m.content.reaction)} {tag}</div>}
                      <div className="locked-pill" style={{ marginTop: 6 }}>
                        <span className="locked-pill__check">✅</span>
                        <span className="locked-pill__label">Blank {m.content.index + 1}:</span>
                        <strong>{m.content.value}</strong>
                      </div>
                      {m.content.alternatives?.length > 0 && (
                        <div style={{ marginTop: 6, fontSize: '0.8rem', color: '#888' }}>
                          Alt: {m.content.alternatives.join(' · ')}
                        </div>
                      )}
                    </div>
                  </div>
                );
              }
              if (m.kind === 'story')
                return (
                  <div key={m.id} className="story-card">
                    <h3>{m.content.title}</h3>
                    <div className="story-card__body">{renderStoryBody(m.content.body)}</div>
                    {m.content.meta && (
                      <div className="story-card__outro" style={{ marginTop: '0.5rem' }}>{m.content.meta}</div>
                    )}
                    {m.content.outro && <div className="story-card__outro"><em>— {m.content.outro}</em></div>}
                  </div>
                );
              if (m.kind === 'chaos-report')
                return (
                  <div key={m.id} className="chaos-report">
                    <div className="chaos-report__title">⚡ CHAOS REPORT ⚡</div>
                    {m.content.verdict && (
                      <div className="chaos-report__verdict">"{m.content.verdict}"</div>
                    )}
                    <div className="chaos-report__grid">
                      <div className="chaos-report__cell">
                        <div className="chaos-report__label">CREATIVITY</div>
                        <div className="chaos-report__score">{m.content.creativity ?? '—'}</div>
                      </div>
                      <div className="chaos-report__cell">
                        <div className="chaos-report__label">CHAOS</div>
                        <div className="chaos-report__score">{m.content.chaos ?? '—'}</div>
                      </div>
                      <div className="chaos-report__cell">
                        <div className="chaos-report__label">PLAIDNESS</div>
                        <div className="chaos-report__score">{m.content.plaidness ?? '—'}</div>
                      </div>
                    </div>
                  </div>
                );
              if (m.kind === 'remix-bar')
                return (
                  <div key={m.id} className="remix-bar">
                    <button onClick={() => doRemix('fluff')}>☁️ Fluff It Up</button>
                    <button onClick={doStyleRemixPicker}>✏️ Style It Up</button>
                    <button onClick={() => doRemix('dial')}>🎚️ Dial It Up</button>
                    <button onClick={() => doRemix('plaidgerize')}>🎲 Plaidgerize</button>
                    <button onClick={startPlaidMagGen}>🎨 PlaidMagGen-It</button>
                    <button onClick={doContinue}>📖 Continue Story</button>
                    <button onClick={saveStory} disabled={!isLoggedIn || !state.storyId}>💾 Save to Library</button>
                    <button onClick={() => { reset(); startLibAte(); }}>✨ New Story</button>
                    <button onClick={() => { setMode(null); reset(); }}>🏠 Back</button>
                  </div>
                );
              if (m.kind === 'image')
                return (
                  <div key={m.id} className="story-card">
                    <h3>PlaidPic</h3>
                    <div className="plaidpic">
                      <img
                        src={m.content.url}
                        alt={m.content.prompt}
                        className="plaidpic__img"
                      />
                      <div className="plaidpic__actions">
                        <button
                          className="plaidpic__btn"
                          onClick={() => downloadImage(m.content.url, `plaidmaggen-${Date.now()}.png`)}
                        >⬇ Download</button>
                        <button
                          className="plaidpic__btn"
                          onClick={() => openFullSize(m.content.url)}
                        >↗ Open full size</button>
                      </div>
                    </div>
                    <div className="story-card__outro">{m.content.prompt}</div>
                  </div>
                );
              return null;
            })}
            {busy && (
              <div className="msg msg--quip msg--typing">
                <div className="msg__label">{quipName}</div>
                <div className="typing"><span /><span /><span /></div>
              </div>
            )}
          </div>

          <div className="quipchat__input">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && inputEnabled && onSubmitInput()}
              placeholder={
                mode === 'chat'
                  ? `Chat with ${quipName}…`
                  : state.phase === 'blanks'
                  ? `Blank ${state.idx + 1}: ${(state.blanks[state.idx]?.pos || 'word').replace(/_/g, ' ')}…`
                  : 'Pick an option above'
              }
              disabled={!inputEnabled}
            />
            {mode === 'libate' && state.phase === 'blanks' && (
              <button onClick={surpriseMe} disabled={busy} className="quipchat__surprise">🎲 Surprise Me</button>
            )}
            <button onClick={onSubmitInput} disabled={!inputEnabled || !input.trim()}>Send</button>
          </div>
        </div>
      )}
    </div>
  );
}
