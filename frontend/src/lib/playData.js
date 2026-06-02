export const STYLE_CONFIG = {
  'Ballads': { blanks: [10, 14], format: 'Write as a ballad with stanzas, rhythm, and dramatic narrative flow. Each stanza should have 4 lines with a consistent rhyme pattern.' },
  'Limericks': { blanks: [5, 8], format: 'Write as a series of limericks in AABBA rhyme scheme. 3-5 limericks that tell a connected story.' },
  'Open-Form Poetry': { blanks: [6, 10], format: 'Write as free verse poetry with line breaks, imagery, and poetic structure. No strict rhyme required but rhythm matters.' },
  'Flash Fiction': { blanks: [10, 14], format: 'Write as flash fiction — a complete short story with beginning, middle, and end in 300-500 words.' },
  'Microfiction': { blanks: [4, 6], format: 'Write as microfiction — an extremely short story in under 150 words. Every word must count.' },
  'Fables': { blanks: [8, 12], format: 'Write as a fable with animal characters, a clear moral lesson (absurd or not), and end with "The moral of the story is..."' },
  'Vignettes': { blanks: [6, 8], format: 'Write as a vignette — a short, evocative scene or moment. Focus on atmosphere and feeling over plot.' },
  'Satire & Light Parody': { blanks: [8, 12], format: 'Write as satirical commentary or light parody. Use irony, exaggeration, and wit to mock conventions.' },
  'Breaking News': { blanks: [10, 14], format: 'Write as a breaking news report with headline, dateline, quotes from witnesses, and escalating absurdity. Use journalistic format.' },
  'Greeting Cards': { blanks: [3, 5], format: 'Write as a greeting card — a short, punchy verse with an inside/outside structure. Keep it SHORT.' },
  'Scriptlets': { blanks: [8, 12], format: 'Write as a short script/screenplay with character names, stage directions in brackets, and dialogue.' },
  'Absurd How-To Guides': { blanks: [8, 12], format: 'Write as a step-by-step how-to guide with numbered steps. Each step should be more absurd than the last.' },
  'Listicles': { blanks: [8, 12], format: 'Write as a numbered listicle with a catchy title. Each item gets a bold heading and a 1-2 sentence description.' },
  'Text & Email Wars': { blanks: [8, 12], format: 'Write as a series of text messages or emails between 2-3 characters. Include escalating miscommunication.' },
};

export const STYLES = Object.keys(STYLE_CONFIG);

export const GENRES_CORE = ['Adventure', 'Comedy', 'Drama', 'Fantasy', 'Historical', 'Horror', 'Mystery', 'Romance', 'Science Fiction', 'Thriller'];
export const GENRES_FLEX = ['Absurdist', 'Satire', 'Slice of Life', 'Speculative', 'Surreal', 'Parody', 'Hall of Mirrors'];
export const GENRES_BONUS = ['Plaidpunk', 'Interplaidactic', 'Courtroom Chaos', 'Epic Quest', 'ChronoPlaid', 'Plaid Gothic', 'PlaidWestern', 'Plaid High'];

export const ABSURDITY_LEVELS = [
  { name: 'Plaidlite', emoji: '🟢', desc: 'Just a sprinkle of silly' },
  { name: 'Plaidcore', emoji: '🟡', desc: 'Comfortably ridiculous' },
  { name: 'Plaidemonium', emoji: '🔴', desc: 'Laws of logic need not apply' },
];

export const SIZE_LABELS = [
  { name: 'Short', emoji: '📄', key: 'short' },
  { name: 'Medium', emoji: '📑', key: 'medium' },
  { name: 'Long', emoji: '📚', key: 'long' },
];

// PlaidMagGen visual styles (port of pl-integrate IMAGE_STYLES).
export const IMAGE_STYLES = {
  'Plaid Comic™': { emoji: '💬', prompt: 'Plaid Comic™ style on a pure white background — retro comic linework, saturated colors, expressive faces, bold speech bubbles, and plaid-themed fashion.' },
  'Whimsical / Storybook': { emoji: '🎨', prompt: 'Bright playful storybook illustration on a pure white background — soft rounded shapes, cheerful pastel colors, gentle outlines.' },
  'Plaid Noir': { emoji: '🕶', prompt: 'Plaid Noir on a pure white background — sharp noir lighting, crisp shadows, dramatic angles, muted plaid textures.' },
  'Sci-Fi / Cyberpunk': { emoji: '🤖', prompt: 'Sleek cyberpunk sci-fi on a pure white background — neon accents, reflective surfaces, holographic UI elements.' },
  'Fantasy Realism': { emoji: '🐉', prompt: 'Rich detailed fantasy realism on a pure white background — dramatic lighting, textured materials, mythic energy.' },
  'Vintage / 1920s Cartoon': { emoji: '🕹', prompt: 'Vintage 1920s rubber-hose cartoon on a pure white background — noodle limbs, exaggerated expressions, bold black outlines.' },
  'Gothic / Horror': { emoji: '🕯', prompt: 'Atmospheric gothic horror on a pure white background — dramatic shadows, eerie silhouettes, elongated forms.' },
  'Surrealist / Absurdist': { emoji: '🎭', prompt: 'Surreal Dalí-esque scene on a pure white background — symbolic objects, unusual scale shifts, dream-logic imagery.' },
  'Plaid Crayon Chaos™': { emoji: '🖍', prompt: 'Plaid Crayon Chaos™ on a pure white background — energetic crayon strokes, chaotic overlaps, plaid patterns drawn by hand.' },
  'Plaid Craft Kawaii™': { emoji: '🧶', prompt: 'Plaid Craft Kawaii™ on a pure white background — voxel-like cube-headed characters, pixel outlines, kawaii-style eyes, plaid outfits.' },
  'Renaissance': { emoji: '🖼', prompt: 'Classical Renaissance painting on a pure white background — realistic anatomy, soft oil-like blending, rich fabrics, controlled chiaroscuro.' },
  'Plaid Patchwork': { emoji: '🪡', prompt: 'Plaid Patchwork on a pure white background — quilted fabric layers, stitching, textile seams, interwoven tartan patterns.' },
  'Paper Cutout': { emoji: '✂️', prompt: 'Layered theatrical paper cutout art on a pure white background — stacked paper layers, crisp scissor edges, subtle cast shadows.' },
  'Plaid Sketch': { emoji: '✏️', prompt: 'Plaid Sketch on a pure white background — monochrome graphite, hand-drawn linework, cross-hatching, sketched plaid elements.' },
  'Plaid Glitch': { emoji: '💥', prompt: 'Plaid Glitch on a pure white background — digital distortion, RGB offsets, pixel tears, glitch-fragment plaid forms.' },
};

export const IMAGE_INVOCATION =
  'Create a single image composition on a pure white background. The visual style, rendering logic, lighting rules, and texture language must remain consistent throughout. ';

// Mad Libs–style POS sequence + hints, copied from pl-integrate reference.
export const MAD_LIBS_SEQUENCE = [
  'adjective', 'noun', 'verb', 'place', 'adjective', 'noun', 'verb_ing', 'exclamation',
  'animal', 'adjective', 'noun', 'adverb', 'food', 'character_name', 'verb',
  'emotion', 'noun', 'sound', 'adjective', 'number', 'clothing', 'profession',
  'noun', 'verb', 'place', 'adjective', 'object', 'liquid', 'body_part', 'color',
];

export const POS_HINTS = {
  adjective: 'describe it like a poet having a bad day',
  noun: 'something that would confuse a time traveler',
  verb: 'an action that would alarm a librarian',
  verb_ing: 'what chaos is happening right now?',
  adverb: 'how would a dramatic squirrel do it?',
  place: 'somewhere this should never happen',
  animal: 'one with opinions and a backstory',
  food: 'something that implies questionable taste',
  exclamation: "what you yell when plans go sideways",
  character_name: 'someone with a memorable entrance',
  emotion: 'a feeling that needs its own therapist',
  sound: 'a noise that changes the mood',
  number: 'oddly specific is best',
  clothing: 'an outfit that makes a statement',
  profession: "someone who shouldn't be in charge",
  object: "something that shouldn't be here",
  liquid: "something you shouldn't drink from a goblet",
  body_part: 'not the obvious ones',
  color: 'a color that sets the tone',
};

export const shuffle = (arr) => {
  const r = [...arr];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};
