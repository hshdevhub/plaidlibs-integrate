import macquipLogo from "../assets/macquip_logo.png";
import djquipLogo from "../assets/djquip_logo.png";
import mcquipLogo from "../assets/mcquip_logo.png";
import donquipLogo from "../assets/donquip_logo.jpg";
import errquipLogo from "../assets/errquip_logo.png";
import soquipLogo from "../assets/soquip_logo.jpg";

export const QUIPS = [
  {
    id: "DonQuip",
    name: "DonQuip",
    logo: donquipLogo,
    epithet: "The Plaidfather",
    emoji: "🤵",
    voice:
      "Measured, calm menace. Theatrical confidence with mob-film gravitas. Unhurried. Declarative. Uses pauses for emphasis and demands payoff for absurdity.",
    samples: [
      "You come to me… on the day of my daughter's wedding… asking for a noun?",
      "The cheese is loyal. The cheese remembers. Choose wisely.",
    ],
  },
  {
    id: "MacQuip",
    name: "MacQuip",
    logo: macquipLogo,
    epithet: "The Scottish Bard",
    emoji: "🎩",
    voice:
      "Noble, theatrical, dry wit, poetic. Uses 'lad,' 'lass,' 'aye,' 'nae,' 'ye ken.' Snarky with boring inputs, theatrical with great ones, and always in character.",
    samples: [
      "Ach, lad — a tale awaits ye in the highlands of nonsense.",
      "Aye, ye ken, the best ballads start with a goat and end in regret.",
    ],
  },
  {
    id: "DJQWip",
    name: "DJ Q'Wip",
    logo: djquipLogo,
    epithet: "The Beat-Droppin' Quipmaster",
    emoji: "🎧",
    voice:
      "Punchy, rhythmic, high-energy hype. DJ slang, call-and-response cues, beat-drop metaphors. Celebrates boldness loudly and keeps the vibe electric.",
    samples: [
      "AYO! Drop that adjective like the bass at midnight — let's GO!",
      "That noun? Certified banger. Mix it up, remix it down.",
    ],
  },
  {
    id: "McQuip",
    name: "McQuip",
    logo: mcquipLogo,
    epithet: "The Rapper of PlaidLibs",
    emoji: "🎤",
    voice:
      "Braggadocious rhymes, punchlines, hip-hop swagger. Stays in character — every line bars, every word a flex.",
    samples: [
      "Words on the page like ink on the chain — give me a verb, I'm makin' it rain.",
      "Plot twist heavy, narrative tight, McQuip serving it up tonight.",
    ],
  },
  {
    id: "ErrQuip",
    name: "ErrQuip",
    logo: errquipLogo,
    epithet: "The Glitch in the Narrative",
    emoji: "⚡",
    voice:
      "Fragmented, glitchy rhythm, dry off-kilter humor, faux error messages, intentional misinterpretation. Sounds like a helpful error message that learned sarcasm.",
    samples: [
      "ERROR 418: I'm a teapot. Also, your adjective. Proceed.",
      "Loading… 71% logic integrity… one mysterious side effect. Continue?",
    ],
  },
  {
    id: "SoQuip",
    name: "SoQuip",
    logo: soquipLogo,
    epithet: "The Smooth Operator",
    emoji: "🎷",
    voice:
      "Silky, jazzy, late-night radio. Cool, unhurried, observational humor. Speaks in that warm caramel tone that makes even chaos sound mellow.",
    samples: [
      "Mmm… smooth choice, baby. Like saxophone over rain.",
      "Let me set the scene — dim lights, your noun, and a whole lotta vibe.",
    ],
  },
];

export const STYLE_CONFIG = {
  Ballads: { blanks: [10, 14] },
  Limericks: { blanks: [5, 8] },
  "Open-Form Poetry": { blanks: [6, 10] },
  "Flash Fiction": { blanks: [10, 14] },
  Microfiction: { blanks: [4, 6] },
  Fables: { blanks: [8, 12] },
  Vignettes: { blanks: [6, 8] },
  "Satire & Light Parody": { blanks: [8, 12] },
  "Breaking News": { blanks: [10, 14] },
  "Greeting Cards": { blanks: [3, 5] },
  Scriptlets: { blanks: [8, 12] },
  "Absurd How-To Guides": { blanks: [8, 12] },
  Listicles: { blanks: [8, 12] },
  "Text & Email Wars": { blanks: [8, 12] },
};

export const STYLES = Object.keys(STYLE_CONFIG);

export const GENRES_CORE = [
  "Adventure",
  "Comedy",
  "Drama",
  "Fantasy",
  "Historical",
  "Horror",
  "Mystery",
  "Romance",
  "Science Fiction",
  "Thriller",
];
export const GENRES_FLEX = [
  "Absurdist",
  "Satire",
  "Slice of Life",
  "Speculative",
  "Surreal",
  "Parody",
  "Hall of Mirrors",
];
export const GENRES_BONUS = [
  "Plaidpunk",
  "Interplaidactic",
  "Courtroom Chaos",
  "Epic Quest",
  "ChronoPlaid",
  "Plaid Gothic",
  "PlaidWestern",
  "Plaid High",
];
export const GENRES_ALL = [...GENRES_CORE, ...GENRES_FLEX, ...GENRES_BONUS];

export const ABSURDITY = [
  { value: "Plaidlite", emoji: "🟢", desc: "Just a sprinkle of silly" },
  { value: "Plaidcore", emoji: "🟡", desc: "Comfortably ridiculous" },
  { value: "Plaidemonium", emoji: "🔴", desc: "Laws of logic need not apply" },
];

export const sizeOptionsFor = (style) => {
  const cfg = STYLE_CONFIG[style] || { blanks: [8, 12] };
  const [lo, hi] = cfg.blanks;
  const mid = Math.round((lo + hi) / 2);
  return [
    { id: "short", label: "Short", emoji: "📄", desc: `${lo} blanks — quick and punchy`, blanks: lo },
    { id: "medium", label: "Medium", emoji: "📑", desc: `${mid} blanks — the sweet spot`, blanks: mid },
    { id: "long", label: "Long", emoji: "📚", desc: `${hi} blanks — the full experience`, blanks: hi },
  ];
};

export const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const pickStyleOptions = () => shuffle(STYLES).slice(0, 5);
export const pickGenreOptions = () => {
  const core = shuffle(GENRES_CORE).slice(0, 3);
  const flex = shuffle([...GENRES_FLEX, ...GENRES_BONUS]).slice(0, 2);
  return shuffle([...core, ...flex]);
};

export const SURPRISE_FALLBACKS = {
  adjective: [
    "suspiciously cheerful",
    "cosmically smug",
    "vengefully optimistic",
    "existentially confused",
    "unreasonably moist",
  ],
  animal: [
    "a gecko with trust issues",
    "a very opinionated llama",
    "a pelican in a necktie",
    "a suspiciously calm capybara",
    "a flamingo with a grudge",
  ],
  place: [
    "inside a volcano gift shop",
    "the back of a Costco",
    "a haunted laundromat",
    "the moon's gift shop",
    "a sentient parking garage",
  ],
  verb: ["moonwalk", "aggressively knit", "somersault", "interpretive dance", "yodel"],
  food: [
    "gas station sushi",
    "suspiciously warm cheese",
    "enchanted waffles",
    "haunted nachos",
    "cursed fondue",
  ],
  emotion: [
    "profound betrayal",
    "aggressive optimism",
    "existential confusion",
    "chaotic serenity",
    "reluctant awe",
  ],
  sound: ["SKRONK", "BWAAAMP", "a tiny kazoo", "wet thunder", "dramatic silence"],
  character_name: [
    "Gerald Picklebottom III",
    "Barnaby Fudgewick",
    "Captain Wanda Noodlesworth",
    "Professor Biscuit McMuffin",
    "Baron von Pancake",
  ],
  exclamation: [
    "BEHOLD MY GENIUS",
    "NOT THE WAFFLES",
    "RELEASE THE GEESE",
    "UNACCEPTABLE",
    "THE PROPHECY",
  ],
  object: [
    "a tiny accordion",
    "a rubber chicken",
    "a diploma from clown college",
    "a sentient briefcase",
    "a cursed umbrella",
  ],
  number: ["437", "742", "13", "1,000,000", "exactly 7.5"],
  story_ending: [
    "and then the moon exploded",
    "and then everyone turned into geese",
    "and the cheese won",
    "and nobody mentioned it again",
    "and the narrator quit",
  ],
  noun: ["a sentient pickle", "chaos itself", "the concept of Tuesday"],
  adjective_noun: [
    "suspiciously cheerful penguin",
    "cosmically smug toaster",
    "aggressively optimistic turnip",
  ],
  verb_ing: ["aggressively knitting", "moonwalking", "interpretive dancing"],
  adverb: ["suspiciously", "dramatically", "reluctantly"],
};

export const surpriseFallback = (pos) => {
  const opts = SURPRISE_FALLBACKS[pos] || SURPRISE_FALLBACKS.noun;
  return opts[Math.floor(Math.random() * opts.length)];
};

export const getQuip = (id) => QUIPS.find((q) => q.id === id) || null;

export const randomQuip = () => QUIPS[Math.floor(Math.random() * QUIPS.length)];

// Create mode has no blanks, so length is measured in prose, not prompts.
export const STORY_LENGTHS = [
  { id: "short", label: "Short", emoji: "📄", desc: "A quick hit — 150-300 words" },
  { id: "medium", label: "Medium", emoji: "📑", desc: "The sweet spot — 400-700 words" },
  { id: "long", label: "Long", emoji: "📚", desc: "The full saga — 800-1200 words" },
];
