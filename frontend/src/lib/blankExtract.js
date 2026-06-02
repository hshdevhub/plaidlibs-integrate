// Ports the code-based blank extraction from pl-integrate.html.
// Given a finished story text + target blank count, return an array of:
//   { pos, prompt, hint, original_word }
import { MAD_LIBS_SEQUENCE, POS_HINTS, shuffle } from './playData';

const COMMON = new Set([
  'that', 'this', 'with', 'from', 'they', 'their', 'them', 'were', 'been', 'have',
  'will', 'would', 'could', 'should', 'about', 'which', 'there', 'these', 'those',
  'other', 'after', 'before', 'being', 'first', 'where', 'then', 'than', 'when',
  'just', 'into', 'over', 'also', 'back', 'some', 'what', 'very', 'much', 'most',
  'each', 'make', 'like', 'does', 'made', 'more', 'only', 'such', 'came', 'come',
  'said', 'upon', 'went', 'took', 'gave', 'told', 'knew', 'felt', 'seen', 'done',
  'left', 'well', 'down', 'even', 'still',
]);

export function extractBlanks(fullStory, targetCount) {
  const clean = String(fullStory || '').replace(/\*\*/g, '').replace(/\\n/g, ' ').replace(/\n/g, ' ');
  const candidates = [];
  const seen = new Set();

  // Proper nouns
  const properNouns = clean.match(/(?<=\s)[A-Z][a-z]{2,}(?:\s[A-Z][a-z]+)*/g) || [];
  for (const w of properNouns) {
    if (!seen.has(w.toLowerCase()) && w.length > 2) {
      seen.add(w.toLowerCase());
      candidates.push({ word: w, pos: 'character_name', hint: 'a name — the more unexpected the better' });
    }
  }

  // Quoted speech
  const quotes = clean.match(/"[^"]{5,40}"|'[^']{5,40}'/g) || [];
  for (const q of quotes) {
    const w = q.replace(/['"]/g, '');
    if (!seen.has(w.toLowerCase())) {
      seen.add(w.toLowerCase());
      candidates.push({ word: w, pos: 'exclamation', hint: 'something someone would shout or say' });
    }
  }

  // Unique interesting individual words
  const words = (clean.match(/\b[a-z]{4,15}\b/gi) || []).filter((w) => !COMMON.has(w.toLowerCase()));
  const freq = {};
  for (const w of words) {
    const lw = w.toLowerCase();
    freq[lw] = (freq[lw] || 0) + 1;
  }
  const unique = Object.keys(freq).filter((w) => freq[w] === 1 && w.length >= 4);
  for (const w of unique) {
    if (seen.has(w) || candidates.length >= targetCount * 2) continue;
    seen.add(w);
    let pos = 'noun';
    if (/ly$/.test(w)) pos = 'adverb';
    else if (/ing$/.test(w)) pos = 'verb_ing';
    else if (/ed$/.test(w)) pos = 'verb';
    else if (/ous$|ful$|ive$|ish$/.test(w)) pos = 'adjective';
    candidates.push({ word: w, pos, hint: POS_HINTS[pos] || 'make it weird' });
  }

  // Pick target count, then OVERRIDE pos with the Mad Libs sequence so we get classic variety.
  const picked = shuffle(candidates).slice(0, targetCount);
  const blanks = picked.map((c, i) => {
    const pos = MAD_LIBS_SEQUENCE[i % MAD_LIBS_SEQUENCE.length];
    return {
      position: i,
      pos,
      part_of_speech: pos,
      prompt: 'Give me a ' + pos.replace(/_/g, ' '),
      hint: POS_HINTS[pos] || 'make it weird',
      original_word: c.word,
    };
  });

  // Pad if short.
  if (blanks.length < targetCount) {
    const remaining = (words || []).filter((w) => !seen.has(w.toLowerCase()) && w.length >= 4);
    const extras = shuffle([...new Set(remaining)]).slice(0, targetCount - blanks.length);
    for (const w of extras) {
      const pos = MAD_LIBS_SEQUENCE[blanks.length % MAD_LIBS_SEQUENCE.length];
      blanks.push({
        position: blanks.length,
        pos,
        part_of_speech: pos,
        prompt: 'Give me a ' + pos.replace(/_/g, ' '),
        hint: POS_HINTS[pos] || 'make it weird',
        original_word: w,
      });
    }
  }
  return blanks;
}

// Assemble the final story by replacing original_word occurrences with the user's bold value.
export function assembleStory(originalStory, filled) {
  let out = String(originalStory || '');
  for (const f of filled) {
    if (!f.original_word || !f.value) continue;
    // Replace first case-insensitive occurrence of the original word.
    const re = new RegExp('\\b' + escapeRegex(f.original_word) + '\\b', 'i');
    out = out.replace(re, `**${f.value}**`);
  }
  return out;
}

function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
