import { openai } from '../openai.js';

// Pre-call moderation. Returns { flagged, categories } or { flagged: false } if disabled.
export const moderate = async (text) => {
  const client = openai();
  if (!client) return { flagged: false, skipped: 'no-openai' };
  if (!text || !text.trim()) return { flagged: false };
  try {
    const result = await client.moderations.create({
      model: 'omni-moderation-latest',
      input: text,
    });
    const r = result.results?.[0];
    if (r?.flagged) {
      const cats = Object.entries(r.categories || {})
        .filter(([, v]) => v)
        .map(([k]) => k);
      return { flagged: true, categories: cats };
    }
    return { flagged: false };
  } catch (err) {
    // Never block on moderation outage — log + allow.
    console.warn('[moderation] error', err.message);
    return { flagged: false, skipped: 'error' };
  }
};

export const collectUserText = (task) => {
  if (!task) return '';
  const parts = [];
  if (task.message) parts.push(task.message);
  if (Array.isArray(task.blanks)) {
    for (const b of task.blanks) if (b?.value) parts.push(b.value);
  }
  if (task.additional_prompt) parts.push(task.additional_prompt);
  if (task.story) parts.push(task.story);
  return parts.join('\n');
};
