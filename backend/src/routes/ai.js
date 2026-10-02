import { Router } from 'express';
import { openai } from '../openai.js';
import { hasOpenAI } from '../env.js';
import { getQuip } from '../quips.js';
import { requireUser, optionalUser } from '../middleware/auth.js';
import { moderate, collectUserText } from '../lib/moderation.js';
import {
  checkPlanQuota,
  appendBlanks,
  recordBlankResponse,
  createStory,
  recordUsageAndCharge,
  recordModerationFlag,
  recordUtterance,
  getGame,
  updateGame,
  isQuipFree,
} from '../lib/persist.js';

const router = Router();

router.use((_req, res, next) => {
  if (!hasOpenAI()) return res.status(503).json({ error: 'OpenAI not configured on server' });
  next();
});

// Coarse-grained token estimator — used for usage_events cost math when the SDK doesn't return it.
const estimateTokens = (s) => (typeof s === 'string' ? Math.ceil(s.length / 4) : 0);

// Normalize whatever shape the model emits for a "story" field into a single string.
// Models sometimes return arrays of paragraph objects like
//   [{ "panel": 1, "text": "..."}, { "title": "...", "body": "..." }]
// or plain string arrays. Always flatten to a string.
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
            (item.title ? `${item.title}\n` : '') ||
            JSON.stringify(item)
          );
        }
        return String(item);
      })
      .filter(Boolean)
      .join('\n\n');
  }
  if (val && typeof val === 'object') {
    return val.text || val.body || val.content || val.story || JSON.stringify(val);
  }
  return val == null ? '' : String(val);
};

// Fine-tuned Quips return blanks in inconsistent shapes — normalize before persisting.
const normalizeBlank = (raw, idx) => {
  if (!raw || typeof raw !== 'object') return { prompt: `blank ${idx + 1}`, hint: '' };
  let prompt =
    raw.prompt || raw.part_of_speech || raw.pos || raw.name || raw.label || raw.type || raw.word_type;
  let hint = raw.hint || raw.description || raw.example || '';
  if (!prompt) {
    const keys = Object.keys(raw).filter((k) => k !== 'id' && k !== 'hint' && k !== 'position');
    if (keys.length === 1) {
      prompt = keys[0];
      if (!hint && typeof raw[keys[0]] === 'string') hint = raw[keys[0]];
    }
  }
  return { prompt: prompt || `blank ${idx + 1}`, hint: hint || '' };
};

// ────────────────────────────────────────────────────────────────────
// POST /api/ai/quip
//   Body: { quipId, game_id?, task: { task, ... } }
//   Tasks:
//     - 'request_blanks'  → also writes blanks rows; returns blanks WITH db ids
//     - 'submit_blank'    → records the user's response for a specific blank_id
//     - 'generate_story'  → moderates, quota-gates, persists story, records usage
//     - everything else   → free chat task (greeting, chat, etc.)
// ────────────────────────────────────────────────────────────────────
router.post('/quip', optionalUser, async (req, res) => {
  const { quipId, task, game_id } = req.body || {};
  const quip = getQuip(quipId);
  if (!quip) return res.status(400).json({ error: 'Unknown quipId' });
  if (!task || typeof task !== 'object') return res.status(400).json({ error: 'task object required' });

  const isStory = task.task === 'generate_story';
  const isBlanks = task.task === 'request_blanks';
  const isSubmit = task.task === 'submit_blank';
  const isBlankReact = task.task === 'react_to_blank';

  // Story / submit_blank always require auth and a game.
  if ((isStory || isSubmit) && !req.user) {
    return res.status(401).json({ error: 'Sign in to play this mode.' });
  }

  // Free-tier Quip lock (defense in depth — game creation also checks).
  if (req.user) {
    const { plan } = await checkPlanQuota(req.user.id, 'story');
    if (plan === 'free' && !(await isQuipFree(quipId))) {
      return res.status(402).json({
        error: `${quip.name} is locked on your Free plan.`,
        upgrade: true,
        quip_id: quipId,
      });
    }
  }

  // Moderate user content first.
  const userText = collectUserText(task);
  if (userText) {
    const mod = await moderate(userText);
    if (mod.flagged) {
      if (req.user) {
        await recordModerationFlag({
          userId: req.user.id,
          gameId: game_id || null,
          field: isSubmit ? 'blank' : 'task',
          input_text: userText,
          categories: mod.categories,
          blocked: true,
        }).catch(() => {});
      }
      return res.json({
        data: {
          quip_outro: 'I cannae craft from that — try another angle.',
          safety_redirect: true,
          categories: mod.categories,
        },
      });
    }
  }

  // ─── submit_blank short-circuits the OpenAI call: just record the response.
  if (isSubmit) {
    const { blank_id, value } = task;
    if (!blank_id || typeof value !== 'string') {
      return res.status(400).json({ error: 'blank_id + value required for submit_blank' });
    }
    try {
      await recordBlankResponse(blank_id, { user_value: value, verdict: 'approve' });
      return res.json({ data: { ok: true } });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  // ─── Quota check (only for story tasks).
  let quota = null;
  if (isStory && req.user) {
    quota = await checkPlanQuota(req.user.id, 'story');
    if (!quota.allowed) {
      return res.status(429).json({ error: quota.reason, upgrade: quota.upgrade, quota });
    }
  }

  // ─── OpenAI call.
  task.quip = quip.jsonName;
  if (!task.age_tier) task.age_tier = 'teen';
  const t0 = Date.now();
  let completion;
  try {
    completion = await openai().chat.completions.create({
      model: quip.model,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: quip.system },
        { role: 'user', content: JSON.stringify(task) },
      ],
      max_tokens: isStory ? 4096 : 2000,
    });
  } catch (err) {
    if (req.user) {
      await recordUsageAndCharge({
        userId: req.user.id,
        gameId: game_id || null,
        kind: 'failed',
        model: quip.model,
        latency_ms: Date.now() - t0,
        error_message: err.message,
      }).catch(() => {});
    }
    return res.status(500).json({ error: err.message || 'OpenAI call failed' });
  }
  const latency = Date.now() - t0;
  const raw = completion.choices[0].message.content;
  let parsed;
  try { parsed = JSON.parse(raw); } catch { parsed = { raw }; }

  // Normalize chat-style replies so the client gets a single `text` field regardless of
  // which key the fine-tuned model used (reply / response / message / answer / text / quip_outro / raw).
  if (!isStory && !isBlanks && !isSubmit) {
    const replyText =
      parsed.text ||
      parsed.reply ||
      parsed.response ||
      parsed.message ||
      parsed.answer ||
      parsed.content ||
      parsed.greeting ||
      parsed.quip_outro ||
      (typeof parsed.raw === 'string' ? parsed.raw : null);
    if (replyText) parsed.text = replyText;
  }

  // ─── request_blanks: normalize, persist, and echo back DB IDs so the frontend can attach responses.
  if (isBlanks && req.user && game_id) {
    const rawList = Array.isArray(parsed.blanks) ? parsed.blanks : parsed.blanks?.fields || [];
    const normalized = rawList.map((b, i) => normalizeBlank(b, i));
    if (normalized.length) {
      try {
        const inserted = await appendBlanks(
          game_id,
          normalized.map((b, i) => ({
            position: i,
            part_of_speech: b.prompt,
            prompt: b.prompt,
            hint: b.hint || null,
          }))
        );
        parsed.blanks = normalized.map((b, i) => ({ ...b, id: inserted[i]?.id }));
      } catch (err) {
        console.warn('[ai/quip] appendBlanks failed:', err.message);
        parsed.blanks = normalized;
      }
    } else {
      console.warn('[ai/quip] request_blanks returned no usable blanks:', JSON.stringify(parsed).slice(0, 200));
    }
  }

  // ─── generate_story: persist story + usage_events (charged_against decides counter).
  if (isStory && req.user) {
    const storyText = coerceStoryText(parsed.story || parsed.raw || '');
    parsed.story = storyText; // make the response shape consistent for clients
    const wordCount = (storyText.match(/\S+/g) || []).length;
    let storyId = null;
    try {
      storyId = await createStory(req.user.id, game_id, {
        title: parsed.story_title || 'Your Tale',
        assembled_html: storyText,
        original_text: storyText,
        smoothed_text: parsed.smoothed || null,
        word_count: wordCount,
        remix_type: 'original',
      });
    } catch (err) {
      console.warn('[ai/quip] createStory failed:', err.message);
    }

    const tokensIn = estimateTokens(JSON.stringify(task));
    const tokensOut = estimateTokens(storyText);

    await recordUsageAndCharge({
      userId: req.user.id,
      gameId: game_id || null,
      storyId,
      kind: 'story_gen',
      model: quip.model,
      tokens_in: tokensIn,
      tokens_out: tokensOut,
      cost_usd_micros: Math.round(((tokensIn * 0.3) + (tokensOut * 1.2)) / 1000),
      charged_against:
        quota?.via === 'credits' ? 'credits' : quota?.plan === 'free' ? 'free' : 'subscription',
      credits_spent: quota?.via === 'credits' ? 1 : 0,
      latency_ms: latency,
      decrement_kind: 'story',
    }).catch((err) => console.warn('[ai/quip] recordUsage failed:', err.message));

    return res.json({ data: { ...parsed, story_id: storyId, quota } });
  }

  // ─── react_to_blank: persist the user's response + the Quip's reaction/verdict.
  if (isBlankReact && req.user && task.blank_id) {
    const verdictMap = { exceptional: 'approve', great: 'approve', good: 'approve', okay: 'approve', boring: 'tease', bad: 'tease', inappropriate: 'redirect' };
    const verdict = verdictMap[(parsed.verdict || '').toLowerCase()] || null;
    await recordBlankResponse(task.blank_id, {
      user_value: task.user_input || '',
      quip_reaction: parsed.reaction || parsed.text || null,
      verdict,
    }).catch((err) => console.warn('[ai/quip] recordBlankResponse failed:', err.message));
  }

  // ─── greeting / chat / safety_redirect — record utterance (cheap and useful)
  if (req.user && game_id && (parsed.greeting || parsed.reply || parsed.quip_outro)) {
    await recordUtterance({
      userId: req.user.id,
      gameId: game_id,
      quipId,
      utter_kind: parsed.safety_redirect ? 'safety_redirect' : (task.task === 'greeting' ? 'intro' : 'plaidchat'),
      text: parsed.greeting || parsed.reply || parsed.quip_outro,
      context: { task: task.task },
    }).catch(() => {});
  }

  return res.json({ data: parsed });
});

// ────────────────────────────────────────────────────────────────────
// POST /api/ai/story  — base-model (gpt-4o-mini) full story for LibAte + Create.
//   Body: { game_id, style, genre, absurdity, story_size, premise?, quip_id?, words? }
//   `premise` powers Create (Storyline): the user's own idea, adapted into the
//   chosen style/genre/absurdity. `words` powers Lib-Ate: the blanks the user
//   filled in, as [{ prompt, value }], every one of which must appear verbatim. `quip_id` tints the narration with that
//   Quip's voice (Create Direct / Storyline are narrated in character).
//   Returns: { story_title, story, story_id }
// ────────────────────────────────────────────────────────────────────
const SIZE_WORDS = { short: '150-300 words', medium: '400-700 words', long: '800-1200 words' };

// Lib-Ate's filled-in blanks, from the request body. Bounded so a crafted
// request can't stuff the prompt.
export function cleanWords(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 40)
    .map((w) => ({
      prompt: String(w?.prompt || '').trim().slice(0, 80),
      value: String(w?.value || '').trim().slice(0, 60),
    }))
    .filter((w) => w.value);
}

// Case-insensitive check for which of the user's words the story actually used.
export const missingWords = (story, words) => {
  const text = String(story || '').toLowerCase();
  return words.filter((w) => !text.includes(w.value.toLowerCase()));
};

export function buildStoryPrompts({
  style, genre, absurdity, story_size = 'medium',
  format_instructions = '', premise = '', narrator = null, words = [],
}) {
  const sizeLabel = SIZE_WORDS[story_size] || SIZE_WORDS.medium;
  const systemPrompt =
    `You are a creative storytelling AI writing in the style of ${style} for the genre ${genre} at absurdity level ${absurdity}. ` +
    (narrator ? `Narrate in the voice of ${narrator.name} — ${narrator.epithet}. ` : '') +
    (premise
      ? `The user supplied their own story idea. Build the story ON that idea — keep its characters, setting, and intent recognizable while reshaping it into the chosen style, genre, and absurdity. `
      : '') +
    (words.length
      ? `This is a fill-in-the-blanks game: the user supplied the words listed in the request. ` +
        `You MUST use EVERY one of them, verbatim and spelled exactly as given, each in the role its label describes. ` +
        `They are the heart of the story — build the plot around them, the sillier the better. Never swap one for a synonym. `
      : '') +
    `${format_instructions || ''} Write a COMPLETE piece with real characters, real dialogue, real settings, and a real plot. ` +
    `IMPORTANT LENGTH REQUIREMENT: The story MUST be ${sizeLabel}. This is a hard requirement — do not write less. ` +
    `Use specific, vivid, interesting nouns, adjectives, verbs, and character names throughout. ` +
    `Do NOT use placeholders, templates, blank markers, underscores, or generic labels like "character_1" or "noun" — write actual words for everything${words.length ? ', using the user\'s words wherever they fit' : ''}. ` +
    `Do NOT include structural markers like STRUCTURED STORY BEGIN, Character 1, Setting, etc. ` +
    `Respond ONLY in valid JSON with fields: story_title, story, quip_intro.`;

  const base = premise
    ? `Write the story now, built on the user's idea.\nUser's idea: ${premise}\nStyle: ${style}, Genre: ${genre}, Absurdity: ${absurdity}`
    : `Write the story now. Style: ${style}, Genre: ${genre}, Absurdity: ${absurdity}`;
  const userPrompt = words.length
    ? `${base}\nThe user's words (use ALL of them, verbatim):\n` +
      words.map((w, i) => `${i + 1}. ${w.prompt ? `${w.prompt}: ` : ''}"${w.value}"`).join('\n')
    : base;

  return { systemPrompt, userPrompt };
}

router.post('/story', requireUser, async (req, res) => {
  const {
    game_id, style, genre, absurdity, story_size = 'medium',
    format_instructions = '', premise = '', quip_id, words: rawWords,
  } = req.body || {};
  if (!style || !genre || !absurdity) {
    return res.status(400).json({ error: 'style + genre + absurdity required' });
  }

  const quota = await checkPlanQuota(req.user.id, 'story');
  if (!quota.allowed) {
    return res.status(429).json({ error: quota.reason, upgrade: quota.upgrade, quota });
  }

  const narrator = quip_id ? getQuip(quip_id) : null;
  const cleanPremise = String(premise || '').trim().slice(0, 1200);
  const words = cleanWords(rawWords);

  // Each word was moderated on submit, but the client carries on past a
  // rejection, so check them again here before they reach the story.
  if (words.length) {
    const joined = words.map((w) => w.value).join(', ');
    const mod = await moderate(joined);
    if (mod.flagged) {
      await recordModerationFlag({
        userId: req.user.id,
        gameId: game_id || null,
        field: 'blank',
        input_text: joined,
        categories: mod.categories,
        blocked: true,
      }).catch(() => {});
      return res.status(400).json({ error: 'One of your words trips our content rules — start a new Lib-Ate and try different ones.' });
    }
  }

  if (cleanPremise) {
    const mod = await moderate(cleanPremise);
    if (mod.flagged) {
      await recordModerationFlag({
        userId: req.user.id,
        gameId: game_id || null,
        field: 'premise',
        input_text: cleanPremise,
        categories: mod.categories,
        blocked: true,
      }).catch(() => {});
      return res.status(400).json({ error: 'That idea trips our content rules — try another angle.' });
    }
  }

  const { systemPrompt, userPrompt } = buildStoryPrompts({
    style, genre, absurdity, story_size, format_instructions,
    premise: cleanPremise, narrator, words,
  });

  const t0 = Date.now();
  try {
    const completion = await openai().chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 4096,
    });
    const latency = Date.now() - t0;
    let parsed = {};
    try { parsed = JSON.parse(completion.choices[0].message.content); } catch { /* */ }
    const storyText = coerceStoryText(parsed.story || parsed.content || '');
    const title = parsed.story_title || parsed.title || 'Untitled';

    let storyId = null;
    if (game_id) {
      try {
        storyId = await createStory(req.user.id, game_id, {
          title,
          assembled_html: storyText,
          original_text: storyText,
          word_count: (storyText.match(/\S+/g) || []).length,
          remix_type: 'original',
        });
        await updateGame(game_id, req.user.id, {
          story_size,
          current_phase: 'story_written',
          ...(cleanPremise ? { premise: cleanPremise } : {}),
        });
      } catch (err) {
        console.warn('[ai/story] createStory failed:', err.message);
      }
    }

    const tokensIn = estimateTokens(systemPrompt);
    const tokensOut = estimateTokens(storyText);
    await recordUsageAndCharge({
      userId: req.user.id,
      gameId: game_id || null,
      storyId,
      kind: 'story_gen',
      model: 'gpt-4o-mini',
      tokens_in: tokensIn,
      tokens_out: tokensOut,
      cost_usd_micros: Math.round(((tokensIn * 0.15) + (tokensOut * 0.6)) / 1000),
      charged_against:
        quota.via === 'credits' ? 'credits' : quota.plan === 'free' ? 'free' : 'subscription',
      credits_spent: quota.via === 'credits' ? 1 : 0,
      latency_ms: latency,
      decrement_kind: 'story',
    }).catch((err) => console.warn('[ai/story] recordUsage failed:', err.message));

    res.json({ data: { story_title: title, story: storyText, story_id: storyId, quip_intro: parsed.quip_intro } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ────────────────────────────────────────────────────────────────────
// POST /api/ai/smooth — grammar pass over assembled story.
//   Body: { story, story_id? } — returns { smoothed }
// ────────────────────────────────────────────────────────────────────
router.post('/smooth', requireUser, async (req, res) => {
  const { story, story_id } = req.body || {};
  if (!story) return res.status(400).json({ error: 'story required' });
  const system =
    `You are a copy editor. You will receive a story where certain words have been replaced (marked with **bold**). ` +
    `Your job is to fix ONLY the grammar, articles, verb tenses, and sentence flow around the bolded words so the sentences read naturally. ` +
    `Rules: 1) NEVER change the bolded words themselves. 2) Keep all **bold** markers exactly as they are. ` +
    `3) Fix articles (a/an/the) to match the new words. 4) Fix verb agreement and tenses. ` +
    `5) Fix plural/singular agreement. 6) Keep the same story, same structure, same length. ` +
    `7) Remove any structural markers like STRUCTURED STORY BEGIN, Character 1, Setting, etc. ` +
    `8) Return ONLY the corrected story text, nothing else.`;
  const t0 = Date.now();
  try {
    const completion = await openai().chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: system }, { role: 'user', content: story }],
      max_tokens: 4096,
    });
    const smoothed = completion.choices[0].message.content;

    if (story_id) {
      const sb = (await import('../supabase.js')).supabaseAdmin();
      await sb.from('stories').update({ smoothed_text: smoothed }).eq('id', story_id).eq('user_id', req.user.id);
    }

    await recordUsageAndCharge({
      userId: req.user.id,
      kind: 'smooth',
      model: 'gpt-4o-mini',
      storyId: story_id || null,
      tokens_in: estimateTokens(story),
      tokens_out: estimateTokens(smoothed),
      latency_ms: Date.now() - t0,
      charged_against: 'none',
    }).catch(() => {});

    res.json({ data: { smoothed } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ────────────────────────────────────────────────────────────────────
// POST /api/ai/remix — fluff / dial / plaidgerize / style
//   Body: { story, type, style, genre, absurdity, new_style?, game_id?, parent_story_id? }
// ────────────────────────────────────────────────────────────────────
router.post('/remix', requireUser, async (req, res) => {
  const { story, type, style, genre, absurdity, new_style, game_id, parent_story_id } = req.body || {};
  if (!story) return res.status(400).json({ error: 'story required' });

  let remixAbsurdity = absurdity;
  let remixStyle = style;
  let instructions = '';
  if (type === 'fluff') {
    instructions = 'Rewrite this story with more whimsy, softness, poetic language, and dreamlike flourishes. Expand descriptions. Add metaphors. Make it feel like a bedtime story told by a poet.';
  } else if (type === 'dial') {
    const levels = ['Plaidlite', 'Plaidcore', 'Plaidemonium'];
    const idx = levels.indexOf(absurdity);
    remixAbsurdity = idx < 2 ? levels[idx + 1] : 'Plaidemonium';
    instructions = `Rewrite this story at a HIGHER absurdity level (${remixAbsurdity}). Make it weirder, more chaotic, more impossible. If it was quirky, make it unhinged. If it was unhinged, break reality.`;
  } else if (type === 'plaidgerize') {
    remixAbsurdity = 'Plaidemonium';
    instructions = 'PLAIDGERIZE this story. Maximum chaos. Every sentence should defy logic. Add plaid references. Add impossible events. The cheese should probably win something. Reality is no longer invited.';
  } else if (type === 'style') {
    if (!new_style) return res.status(400).json({ error: 'new_style required for style remix' });
    remixStyle = new_style;
    instructions = `Rewrite this story in the ${new_style} literary form. Same characters, same core events, completely different structure and format.`;
  } else {
    return res.status(400).json({ error: 'invalid remix type' });
  }

  const quota = await checkPlanQuota(req.user.id, 'story');
  if (!quota.allowed) return res.status(429).json({ error: quota.reason, upgrade: true, quota });

  const t0 = Date.now();
  try {
    const completion = await openai().chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are a creative storytelling AI. Respond ONLY in valid JSON with fields: story_title, story, quip_outro. ${instructions}`,
        },
        {
          role: 'user',
          content: `Remix this story (${type}) in ${remixStyle} style, ${genre} genre, ${remixAbsurdity} absurdity:\n\n${String(story).slice(0, 3000)}`,
        },
      ],
      max_tokens: 4096,
    });
    let parsed = {};
    try { parsed = JSON.parse(completion.choices[0].message.content); } catch { /* */ }
    const newStory = coerceStoryText(parsed.story || parsed.content || '');
    const title = parsed.story_title || parsed.title || `Remixed (${type})`;

    let storyId = null;
    if (game_id) {
      try {
        storyId = await createStory(req.user.id, game_id, {
          title,
          assembled_html: newStory,
          original_text: newStory,
          word_count: (newStory.match(/\S+/g) || []).length,
          parent_story_id: parent_story_id || null,
          remix_type: type,
        });
      } catch (err) {
        console.warn('[ai/remix] createStory failed:', err.message);
      }
    }

    const tokensIn = estimateTokens(story);
    const tokensOut = estimateTokens(newStory);
    await recordUsageAndCharge({
      userId: req.user.id,
      gameId: game_id || null,
      storyId,
      kind: 'remix',
      model: 'gpt-4o-mini',
      tokens_in: tokensIn,
      tokens_out: tokensOut,
      cost_usd_micros: Math.round(((tokensIn * 0.15) + (tokensOut * 0.6)) / 1000),
      charged_against: quota.via === 'credits' ? 'credits' : quota.plan === 'free' ? 'free' : 'subscription',
      credits_spent: quota.via === 'credits' ? 1 : 0,
      latency_ms: Date.now() - t0,
      decrement_kind: 'story',
    }).catch(() => {});

    res.json({ data: { story: newStory, story_title: title, story_id: storyId, quip_outro: parsed.quip_outro, type, absurdity: remixAbsurdity, style: remixStyle } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ────────────────────────────────────────────────────────────────────
// POST /api/ai/continue — continue the story from where it left off.
// ────────────────────────────────────────────────────────────────────
router.post('/continue', requireUser, async (req, res) => {
  const { story, style, genre, absurdity, game_id, parent_story_id } = req.body || {};
  if (!story) return res.status(400).json({ error: 'story required' });

  const quota = await checkPlanQuota(req.user.id, 'story');
  if (!quota.allowed) return res.status(429).json({ error: quota.reason, upgrade: true, quota });

  const t0 = Date.now();
  try {
    const completion = await openai().chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You are a creative storytelling AI. You will be given a story that ended too soon. Continue it naturally from exactly where it left off. Match the existing tone, style, characters, and narrative voice. Write 300-500 more words. Do NOT repeat any of the existing story — pick up mid-scene or start the next scene. Respond ONLY in valid JSON: {continuation: "the new text", quip_outro: "a short closing remark"}',
        },
        {
          role: 'user',
          content: `Continue this story (style: ${style}, genre: ${genre}, absurdity: ${absurdity}):\n\n${String(story).slice(0, 3000)}`,
        },
      ],
      max_tokens: 4096,
    });
    let parsed = {};
    try { parsed = JSON.parse(completion.choices[0].message.content); } catch { /* */ }
    const continuation = coerceStoryText(parsed.continuation || parsed.content || '');

    let storyId = null;
    if (game_id) {
      try {
        storyId = await createStory(req.user.id, game_id, {
          title: 'Continuation',
          assembled_html: continuation,
          original_text: continuation,
          word_count: (continuation.match(/\S+/g) || []).length,
          parent_story_id: parent_story_id || null,
          remix_type: 'continue',
        });
      } catch (err) {
        console.warn('[ai/continue] createStory failed:', err.message);
      }
    }

    await recordUsageAndCharge({
      userId: req.user.id,
      gameId: game_id || null,
      storyId,
      kind: 'remix',
      model: 'gpt-4o-mini',
      tokens_in: estimateTokens(story),
      tokens_out: estimateTokens(continuation),
      latency_ms: Date.now() - t0,
      charged_against: quota.via === 'credits' ? 'credits' : quota.plan === 'free' ? 'free' : 'subscription',
      credits_spent: quota.via === 'credits' ? 1 : 0,
      decrement_kind: 'story',
    }).catch(() => {});

    res.json({ data: { continuation, quip_outro: parsed.quip_outro, story_id: storyId } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ────────────────────────────────────────────────────────────────────
// POST /api/ai/score — score the user's inputs.
//   Body: { quipId, inputs: [{prompt,value}], style, genre, absurdity }
// ────────────────────────────────────────────────────────────────────
router.post('/score', requireUser, async (req, res) => {
  const { quipId, inputs = [], style, genre, absurdity } = req.body || {};
  const quip = getQuip(quipId);
  if (!quip) return res.status(400).json({ error: 'Unknown quipId' });

  const task = {
    task: 'score_inputs',
    quip: quip.jsonName,
    age_tier: 'teen',
    inputs,
    style,
    genre,
    absurdity,
    instruction:
      `Rate the user's filled-in blanks on three 0-100 scores. Respond ONLY with JSON in this exact shape: ` +
      `{"creativity":<0-100>,"chaos":<0-100>,"plaidness":<0-100>,"verdict":"<one-line in your Quip voice>"}. ` +
      `Higher chaos = weirder/more absurd. Higher plaidness = on-theme for PlaidLibs.`,
  };
  try {
    const completion = await openai().chat.completions.create({
      model: quip.model,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: quip.system },
        { role: 'user', content: JSON.stringify(task) },
      ],
      max_tokens: 500,
    });
    let parsed = {};
    try { parsed = JSON.parse(completion.choices[0].message.content); } catch { /* */ }
    res.json({ data: parsed });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ────────────────────────────────────────────────────────────────────
// POST /api/ai/chat — generic chat (moderated)
// ────────────────────────────────────────────────────────────────────
router.post('/chat', requireUser, async (req, res) => {
  const { model = 'gpt-4o-mini', messages, max_tokens = 4096, json = false } = req.body || {};
  if (!Array.isArray(messages)) return res.status(400).json({ error: 'messages[] required' });

  const userText = messages.filter((m) => m.role === 'user').map((m) => m.content).join('\n');
  const mod = await moderate(userText);
  if (mod.flagged) {
    return res.status(400).json({ error: 'Content blocked by moderation', categories: mod.categories });
  }

  try {
    const completion = await openai().chat.completions.create({
      model,
      messages,
      max_tokens,
      ...(json ? { response_format: { type: 'json_object' } } : {}),
    });
    return res.json({ data: completion.choices[0].message.content });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ────────────────────────────────────────────────────────────────────
// POST /api/ai/plaidchat — PlaidChat™ concierge mode.
//   Free-form conversation with a Quip who stays in character and steers the
//   user toward a game mode. Costs nothing against the story/image quota —
//   it's the front door, not the ride.
//   Body: { quipId, game_id?, message, history?: [{role:'quip'|'user', text}] }
//   Returns: { text, suggestions: [{ mode, label }] }
// ────────────────────────────────────────────────────────────────────
export const CHAT_MODES = {
  libate: 'Lib-Ate™ — fill-in-the-blank Mad-Lib storytelling',
  create: 'Create — a full story generated straight from their choices, or from their own idea',
  plaidmagen: 'PlaidMaGen™ — generate a comic, portrait, card, or scene illustration',
  plaidplay: 'PlaidPlay™ — the 4-8 player multiplayer story battle',
  plaidpic: 'PlaidPic™ — upload an image and have it re-imagined as a story',
};

export function buildPlaidChatTask({ quip, message, history = [] }) {
  const conversation = (Array.isArray(history) ? history : [])
    .slice(-12)
    .map((m) => ({
      speaker: m.role === 'user' ? 'user' : 'you',
      text: String(m.text || '').slice(0, 800),
    }))
    .filter((m) => m.text);

  return {
    task: 'plaidchat',
    quip: quip.jsonName,
    age_tier: 'teen',
    conversation,
    message: String(message || '').slice(0, 1500),
    modes: CHAT_MODES,
    instruction:
      'You are hosting PlaidChat™ — the relaxed concierge mode. Chat freely and stay fully in character. ' +
      'Keep the reply to 1-3 short paragraphs. Read what the user actually wants and nudge them toward ' +
      'one of the listed PlaidLibs modes — never list all of them, never lecture, never ask permission. ' +
      'IMPORTANT: whenever the user names or clearly implies something a mode does — wanting a story, wanting to fill in ' +
      'blanks themselves, an image or comic, a game with friends, a picture to turn into a story — you MUST put that ' +
      "mode's key in suggested_modes. Return an empty array ONLY for pure small talk with no creative intent. " +
      'Respond ONLY with JSON in this exact shape: ' +
      '{"reply":"<your in-character reply>","suggested_modes":["<mode key>"],"suggestion_label":"<short button text, or empty>"}. ' +
      `Valid mode keys: ${Object.keys(CHAT_MODES).join(', ')}. Use at most 2, or an empty array.`,
  };
}

// Some Quip fine-tunes steer beautifully in prose but never fill in
// `suggested_modes` — they predate that key. The Protocol says a Quip can offer
// a button at any time, so when the model gives us nothing we infer the mode
// from what the user actually asked for.
const MODE_HINTS = [
  ['libate', /\b(blank|blanks|mad ?lib|lib-?ate|fill (it |them |in)|fill in)\b/i],
  ['plaidmagen', /\b(image|picture|comic|draw|drawing|visual|portrait|illustrat|card|art)\b/i],
  ['plaidpic', /\b(upload|my photo|this photo|my picture|from a photo)\b/i],
  ['plaidplay', /\b(friend|friends|multiplayer|compete|competition|versus|party|players?)\b/i],
  ['create', /\b(story|stories|tale|write|writing|idea|premise|plot|narrat)\b/i],
];

export function inferModes(text) {
  const s = String(text || '');
  return MODE_HINTS.filter(([, re]) => re.test(s)).map(([mode]) => mode).slice(0, 2);
}

// The fine-tuned Quips are loose about which key holds the reply, and about how
// they spell a mode ("Lib-Ate™", "libate", "Mad Libs"). Normalize both.
export function normalizePlaidChatReply(parsed = {}, { userMessage = '' } = {}) {
  const text =
    parsed.reply || parsed.text || parsed.response || parsed.message ||
    parsed.answer || parsed.quip_outro || 'Mm. Say more.';

  const rawModes = Array.isArray(parsed.suggested_modes)
    ? parsed.suggested_modes
    : parsed.suggested_mode
      ? [parsed.suggested_mode]
      : [];

  const seen = new Set();
  let modes = rawModes
    .map((m) => String(m || '').toLowerCase().replace(/[^a-z]/g, ''))
    .map((m) => (m === 'libate' || m === 'madlibs' ? 'libate' : m))
    .filter((m) => CHAT_MODES[m] && !seen.has(m) && seen.add(m))
    .slice(0, 2);

  // Fall back to reading the user's intent, then the Quip's own prose.
  if (!modes.length) modes = inferModes(userMessage);
  if (!modes.length) modes = inferModes(text);

  const suggestions = modes.map((mode, i) => ({
    mode,
    label: i === 0 && parsed.suggestion_label ? String(parsed.suggestion_label).slice(0, 60) : null,
  }));

  return { text, suggestions };
}

router.post('/plaidchat', requireUser, async (req, res) => {
  const { quipId, game_id, message, history = [] } = req.body || {};
  const quip = getQuip(quipId);
  if (!quip) return res.status(400).json({ error: 'Unknown quipId' });
  const text = String(message || '').trim();
  if (!text) return res.status(400).json({ error: 'message required' });

  const mod = await moderate(text);
  if (mod.flagged) {
    await recordModerationFlag({
      userId: req.user.id,
      gameId: game_id || null,
      field: 'plaidchat',
      input_text: text,
      categories: mod.categories,
      blocked: true,
    }).catch(() => {});
    return res.json({
      data: {
        text: "Let's steer away from that one — give me something plaid instead.",
        suggestions: [],
        safety_redirect: true,
      },
    });
  }

  const task = buildPlaidChatTask({ quip, message: text, history });

  const t0 = Date.now();
  try {
    const completion = await openai().chat.completions.create({
      model: quip.model,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            `${quip.system} You are currently in PlaidChat™ concierge mode: a relaxed, open conversation where you ` +
            `charm the user and gently steer them toward the right PlaidLibs™ mode.`,
        },
        { role: 'user', content: JSON.stringify(task) },
      ],
      max_tokens: 900,
    });
    const latency = Date.now() - t0;
    let parsed = {};
    try { parsed = JSON.parse(completion.choices[0].message.content); } catch { /* */ }

    const { text: reply, suggestions } = normalizePlaidChatReply(parsed, { userMessage: text });

    if (game_id) {
      await recordUtterance({
        userId: req.user.id,
        gameId: game_id,
        quipId,
        utter_kind: 'plaidchat',
        text: reply,
        context: { suggested_modes: suggestions.map((s) => s.mode) },
      }).catch(() => {});
    }

    await recordUsageAndCharge({
      userId: req.user.id,
      gameId: game_id || null,
      kind: 'quip_chat',
      model: quip.model,
      tokens_in: estimateTokens(JSON.stringify(task)),
      tokens_out: estimateTokens(reply),
      latency_ms: latency,
      charged_against: 'none',
    }).catch(() => {});

    return res.json({ data: { text: reply, suggestions } });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'PlaidChat failed' });
  }
});

// ────────────────────────────────────────────────────────────────────
// POST /api/ai/vision
// ────────────────────────────────────────────────────────────────────
router.post('/vision', requireUser, async (req, res) => {
  const { image_b64, prompt } = req.body || {};
  if (!image_b64) return res.status(400).json({ error: 'image_b64 required' });
  try {
    const completion = await openai().chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: image_b64 } },
            { type: 'text', text: prompt || 'Describe this image in vivid detail in 2-3 sentences.' },
          ],
        },
      ],
      max_tokens: 500,
    });
    return res.json({ data: completion.choices[0].message.content });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ────────────────────────────────────────────────────────────────────
// POST /api/ai/image — moderated + quota-checked + usage logged
// Note: B2 upload is the caller's responsibility via /api/images/save.
// ────────────────────────────────────────────────────────────────────
// Convert a raw story into a safe, visual "panel beats" description that won't trip OpenAI image safety.
async function safePanelBeats(story, panels = 1) {
  if (!story || typeof story !== 'string') return '';
  try {
    const sys =
      'You are a visual director. The user will give you a fictional story. ' +
      'Return ONLY a short, safe, visually-descriptive scene summary suitable for an image-generation model. ' +
      'Focus exclusively on: characters (species/clothing/expression), setting (place/lighting), props, mood. ' +
      "Use light, family-friendly language. NEVER include violence, gore, weapons, drugs, sexual content, real-person names, brand names, or anything dark. " +
      `Respond ONLY in valid JSON: {"scenes": ["scene 1 description", ${panels > 1 ? '"scene 2 description", "scene 3 description"' : ''}]}.`;
    const completion = await openai().chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: sys },
        { role: 'user', content: `Distill into ${panels === 1 ? 'ONE scene' : `${panels} scenes`}: ${story.replace(/\*\*/g, '').slice(0, 1500)}` },
      ],
      max_tokens: 600,
    });
    let parsed = {};
    try { parsed = JSON.parse(completion.choices[0].message.content); } catch { /* */ }
    const scenes = Array.isArray(parsed.scenes) ? parsed.scenes.filter((s) => typeof s === 'string' && s.trim()) : [];
    if (!scenes.length) return '';
    return panels === 1
      ? `Scene: ${scenes[0]}`
      : scenes.map((s, i) => `Panel ${i + 1}: ${s}`).join(' ');
  } catch (err) {
    console.warn('[safePanelBeats] failed:', err.message);
    return '';
  }
}

router.post('/image', requireUser, async (req, res) => {
  const {
    prompt: rawPrompt,
    size = '1024x1024',
    quality: requestedQuality,
    n = 1,
    model = 'gpt-image-1.5',
    game_id,
    style_prompt,    // optional — the visual-style invocation (no story)
    story_excerpt,   // optional — raw story; backend will safe-summarize it
    panels = 1,      // 1 or 3
  } = req.body || {};

  // Build a final prompt internally. If caller passed style_prompt + story_excerpt,
  // distill the story into safe visual beats first.
  let prompt = rawPrompt || '';
  let beats = '';
  if (style_prompt && story_excerpt) {
    beats = await safePanelBeats(story_excerpt, panels);
    prompt = `${style_prompt} ${beats || 'Scene: a whimsical character in an unexpected setting.'}`.trim();
  } else if (style_prompt && !rawPrompt) {
    prompt = style_prompt;
  }
  if (!prompt) return res.status(400).json({ error: 'prompt required' });

  const mod = await moderate(prompt);
  if (mod.flagged) {
    await recordModerationFlag({
      userId: req.user.id,
      gameId: game_id || null,
      field: 'image_prompt',
      input_text: prompt,
      categories: mod.categories,
      blocked: true,
    }).catch(() => {});
    return res.status(400).json({ error: 'Prompt blocked by moderation', categories: mod.categories });
  }

  const quota = await checkPlanQuota(req.user.id, 'image');
  if (!quota.allowed) {
    return res.status(429).json({ error: quota.reason, upgrade: quota.upgrade, quota });
  }

  const maxQuality = quota.plan === 'plaidmaster' ? 'high' : quota.plan === 'plaidwright' ? 'medium' : 'low';
  const order = ['low', 'medium', 'high'];
  const reqIdx = order.indexOf(requestedQuality || 'low');
  const maxIdx = order.indexOf(maxQuality);
  const quality = order[Math.min(Math.max(reqIdx, 0), Math.max(maxIdx, 0))] || 'low';

  const callOpenAI = (p) =>
    openai().images.generate({ model, prompt: p, size, quality, n: Math.min(n, 1) });

  const t0 = Date.now();
  try {
    let result;
    try {
      result = await callOpenAI(prompt);
    } catch (err) {
      // If OpenAI's image safety system rejected the prompt, retry with a sanitized
      // fallback that drops the story content entirely — just keeps the visual style.
      const msg = err.message || '';
      const looksLikeSafety = /safety system|content_policy_violation|moderation_blocked|400/i.test(msg);
      if (!looksLikeSafety || !style_prompt) throw err;
      const safe = `${style_prompt} Scene: a whimsical original character with plaid accents in an unexpected, family-friendly setting.`;
      try {
        result = await callOpenAI(safe);
      } catch (_retryErr) {
        throw err; // surface original safety error
      }
    }
    const latency = Date.now() - t0;

    await recordUsageAndCharge({
      userId: req.user.id,
      gameId: game_id || null,
      kind: 'image',
      model,
      image_count: 1,
      cost_usd_micros: quality === 'high' ? 170_000 : quality === 'medium' ? 40_000 : 11_000,
      charged_against:
        quota.via === 'credits' ? 'credits' : quota.plan === 'free' ? 'free' : 'subscription',
      credits_spent: quota.via === 'credits' ? 3 : 0,
      latency_ms: latency,
      decrement_kind: 'image',
    }).catch((err) => console.warn('[ai/image] recordUsage failed:', err.message));

    return res.json({ data: result.data, quota, prompt_used: prompt });
  } catch (err) {
    await recordUsageAndCharge({
      userId: req.user.id,
      gameId: game_id || null,
      kind: 'failed',
      model,
      latency_ms: Date.now() - t0,
      error_message: err.message,
    }).catch(() => {});
    return res.status(500).json({ error: err.message });
  }
});

export default router;
