// Exercises the Create + PlaidChat AI paths against the real OpenAI models,
// using the exact prompt builders and parsers the routes use.
// Run: node scripts/test-new-modes.mjs
import 'dotenv/config';
import { openai } from '../src/openai.js';
import { getQuip } from '../src/quips.js';
import {
  buildPlaidChatTask,
  normalizePlaidChatReply,
  buildStoryPrompts,
  inferModes,
  CHAT_MODES,
} from '../src/routes/ai.js';

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log(`  ✅ ${name}`); }
  else { fail++; console.log(`  ❌ ${name}${detail ? ` — ${detail}` : ''}`); }
};

const callQuip = async (quip, task, maxTokens = 900) => {
  const c = await openai().chat.completions.create({
    model: quip.model,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: quip.system },
      { role: 'user', content: JSON.stringify(task) },
    ],
    max_tokens: maxTokens,
  });
  const raw = c.choices[0].message.content;
  try { return JSON.parse(raw); } catch { return { raw }; }
};

// ── 1. PlaidChat: plain chat turn ────────────────────────────────────
console.log('\n💬 PlaidChat — open conversation (MacQuip)');
{
  const quip = getQuip('MacQuip');
  const task = buildPlaidChatTask({
    quip,
    message: "I don't know what any of these do",
    history: [{ role: 'quip', text: 'Oh hello. Another brilliant human who doesn\'t know what they want.' }],
  });
  ok('task carries conversation history', task.conversation.length === 1 && task.conversation[0].speaker === 'you');
  const parsed = await callQuip(quip, task);
  const { text, suggestions } = normalizePlaidChatReply(parsed, { userMessage: task.message });
  console.log(`     reply: ${text.slice(0, 160)}${text.length > 160 ? '…' : ''}`);
  console.log(`     suggestions: ${JSON.stringify(suggestions)}`);
  ok('reply is non-empty prose', typeof text === 'string' && text.length > 20, `got ${JSON.stringify(text).slice(0, 80)}`);
  ok('reply is not the fallback', text !== 'Mm. Say more.');
  ok('suggestions are valid mode keys', suggestions.every((s) => CHAT_MODES[s.mode]), JSON.stringify(suggestions));
}

// ── 2. PlaidChat: intent that should steer to a mode ────────────────
console.log('\n💬 PlaidChat — steering intent (DonQuip)');
{
  const quip = getQuip('DonQuip');
  const STEER_MSG = 'I want to make a story about my cat starting a cult, and I want to fill in the blanks myself';
  const parsed = await callQuip(
    quip,
    buildPlaidChatTask({
      quip,
      message: STEER_MSG,
      history: [],
    })
  );
  const { text, suggestions } = normalizePlaidChatReply(parsed, { userMessage: STEER_MSG });
  console.log(`     reply: ${text.slice(0, 160)}${text.length > 160 ? '…' : ''}`);
  console.log(`     suggestions: ${JSON.stringify(suggestions)}`);
  ok('reply is non-empty prose', text.length > 20);
  ok('suggested at least one mode (model or inferred)', suggestions.length >= 1, 'no suggestion produced');
  ok('steered to Lib-Ate for "fill in the blanks"', suggestions.some((s) => s.mode === 'libate'),
    JSON.stringify(suggestions));
  ok('suggestions are valid mode keys', suggestions.every((s) => CHAT_MODES[s.mode]));
}

// ── 3. Parser robustness against the shapes fine-tunes actually emit ─
console.log('\n🔧 normalizePlaidChatReply — shape tolerance');
{
  ok('accepts {text}', normalizePlaidChatReply({ text: 'hi' }).text === 'hi');
  ok('accepts {response}', normalizePlaidChatReply({ response: 'hi' }).text === 'hi');
  ok('maps "Lib-Ate™" → libate',
    normalizePlaidChatReply({ reply: 'x', suggested_modes: ['Lib-Ate™'] }).suggestions[0]?.mode === 'libate');
  ok('maps "Mad Libs" → libate',
    normalizePlaidChatReply({ reply: 'x', suggested_modes: ['Mad Libs'] }).suggestions[0]?.mode === 'libate');
  ok('accepts singular suggested_mode',
    normalizePlaidChatReply({ reply: 'x', suggested_mode: 'PlaidMaGen™' }).suggestions[0]?.mode === 'plaidmagen');
  ok('drops unknown modes',
    normalizePlaidChatReply({ reply: 'x', suggested_modes: ['nonsense'] }).suggestions.length === 0);
  ok('dedupes repeats',
    normalizePlaidChatReply({ reply: 'x', suggested_modes: ['libate', 'Lib-Ate'] }).suggestions.length === 1);
  ok('caps at 2',
    normalizePlaidChatReply({ reply: 'x', suggested_modes: ['libate', 'create', 'plaidmagen'] }).suggestions.length === 2);
  ok('carries suggestion_label onto first chip',
    normalizePlaidChatReply({ reply: 'x', suggested_modes: ['libate'], suggestion_label: 'Mad Lib it up' })
      .suggestions[0].label === 'Mad Lib it up');
}

// ── 3b. inferModes — the deterministic safety net ───────────────────
console.log('\n🧭 inferModes — intent fallback when the model gives none');
{
  ok('"fill in the blanks" → libate', inferModes('let me fill in the blanks').includes('libate'));
  ok('"make me a comic" → plaidmagen', inferModes('make me a comic').includes('plaidmagen'));
  ok('"upload my photo" → plaidpic', inferModes('can I upload my photo').includes('plaidpic'));
  ok('"game with friends" → plaidplay', inferModes('a game with friends').includes('plaidplay'));
  ok('"write me a story" → create', inferModes('write me a story').includes('create'));
  ok('small talk → nothing', inferModes('hello how are you today').length === 0);
  ok('caps at 2', inferModes('a comic story with blanks for my friends to upload').length === 2);
  ok('model output still wins over inference',
    normalizePlaidChatReply({ reply: 'x', suggested_modes: ['plaidmagen'] },
      { userMessage: 'fill in the blanks' }).suggestions[0].mode === 'plaidmagen');
}

// ── 4. Create: the teaser task ───────────────────────────────────────
console.log('\n🧶 Create — opening teaser (DJ Q\'Wip)');
{
  const quip = getQuip('DJQWip');
  const parsed = await callQuip(quip, {
    task: 'teaser',
    quip: quip.jsonName,
    age_tier: 'teen',
    style: 'Flash Fiction',
    genre: 'Plaidpunk',
    absurdity: 'Plaidcore',
    instruction:
      'Write a 1-2 sentence cinematic teaser for the story about to be told. Set the tone, hint at the theme, spoil nothing.',
  }, 400);
  const teaser = parsed?.teaser || parsed?.text || parsed?.reaction || null;
  console.log(`     teaser: ${teaser}`);
  ok('teaser resolves from one of the keys the page reads', !!teaser && teaser.length > 15,
    `keys: ${Object.keys(parsed).join(',')}`);
}

// ── 5. Create Direct: story with no premise ─────────────────────────
console.log('\n✍️  Create Direct — story generation');
{
  const narrator = getQuip('MacQuip');
  const { systemPrompt, userPrompt } = buildStoryPrompts({
    style: 'Breaking News', genre: 'Courtroom Chaos', absurdity: 'Plaidcore',
    story_size: 'short', narrator,
  });
  ok('system prompt names the narrator', systemPrompt.includes('MacQuip'));
  ok('system prompt omits premise clause', !systemPrompt.includes('supplied their own story idea'));
  const c = await openai().chat.completions.create({
    model: 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
    max_tokens: 2000,
  });
  const parsed = JSON.parse(c.choices[0].message.content);
  const words = (String(parsed.story || '').match(/\S+/g) || []).length;
  console.log(`     title: ${parsed.story_title}`);
  console.log(`     words: ${words}`);
  ok('returns story_title', !!parsed.story_title);
  ok('returns a real story', words > 80, `${words} words`);
  ok('no blank placeholders leaked', !/\b(noun|adjective|character_1)\b/i.test(String(parsed.story).slice(0, 400)));
}

// ── 6. Create Storyline: story built on the user's premise ──────────
console.log('\n💡 Create Storyline — premise is honoured');
{
  const premise = 'A retired lighthouse keeper named Marguerite adopts a seagull who turns out to be a tax auditor.';
  const { systemPrompt, userPrompt } = buildStoryPrompts({
    style: 'Flash Fiction', genre: 'Absurdist', absurdity: 'Plaidemonium',
    story_size: 'short', premise, narrator: getQuip('DJQWip'),
  });
  ok('system prompt includes the premise clause', systemPrompt.includes('supplied their own story idea'));
  ok('user prompt carries the premise verbatim', userPrompt.includes(premise));
  const c = await openai().chat.completions.create({
    model: 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
    max_tokens: 2000,
  });
  const parsed = JSON.parse(c.choices[0].message.content);
  const story = String(parsed.story || '');
  console.log(`     title: ${parsed.story_title}`);
  console.log(`     opening: ${story.slice(0, 180)}…`);
  ok('story is non-trivial', (story.match(/\S+/g) || []).length > 80);
  ok('story keeps the premise\'s subject', /marguerite|lighthouse|seagull|auditor/i.test(story),
    'premise elements absent from the story');
}

// ── 7. Style It Up — the remix path Create adds ─────────────────────
console.log('\n👗 Style It Up — restyle remix');
{
  const seed = 'The cheese council convened at dawn. Brie presided. Nobody trusted the gouda.';
  const c = await openai().chat.completions.create({
    model: 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content:
          'You are a creative storytelling AI. Respond ONLY in valid JSON with fields: story_title, story, quip_outro. ' +
          'Rewrite this story in the Limericks literary form. Same characters, same core events, completely different structure and format.',
      },
      { role: 'user', content: `Remix this story (style) in Limericks style, Comedy genre, Plaidcore absurdity:\n\n${seed}` },
    ],
    max_tokens: 1500,
  });
  const parsed = JSON.parse(c.choices[0].message.content);
  console.log(`     title: ${parsed.story_title}`);
  console.log(`     body: ${String(parsed.story).slice(0, 140)}…`);
  ok('restyle returns a story', String(parsed.story || '').length > 60);
  ok('restyle keeps the cast', /cheese|brie|gouda/i.test(String(parsed.story)));
}

console.log(`\n${'─'.repeat(52)}`);
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
