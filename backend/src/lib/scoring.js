/**
 * scoring.js — weekly "best picks" pipeline.
 *
 *   final_score (0–100) = ai_quality (0–70)
 *                       + engagement (0–20)   ← likes (weighted) + views
 *                       + freshness  (0–10)   ← decays across the window
 *
 * Flow: fetch public stories in window → cheap heuristic prefilter to N
 * candidates → AI-judge those (batched, cost-guarded) → composite score →
 * persist per-story score → top LIMIT → rewrite top_picks table → cache in Redis.
 *
 * Everything fails soft: no OpenAI → heuristic-only quality; no Redis → DB only.
 */
import { env, hasOpenAI } from '../env.js';
import { openai } from '../openai.js';
import { supabaseAdmin } from '../supabase.js';
import { hasB2 } from '../env.js';
import { publicUrlFor } from '../b2.js';
import { listPublicStories, saveStoryScore } from './persist.js';
import { redisSetJSON } from './redis.js';

const WINDOW_KEY = 'last_30d';
export const TOP_PICKS_CACHE_KEY = `plaidlibs:top_picks:${WINDOW_KEY}`;
const CACHE_TTL_SECONDS = 8 * 24 * 3600; // longer than the weekly cadence

const stripHtml = (html = '') =>
  html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const storyText = (s) => (s.smoothed_text?.trim() || stripHtml(s.assembled_html)).trim();
const excerptOf = (s, n = 220) => {
  const t = storyText(s);
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};
const authorName = (s) => s.profiles?.display_name || s.profiles?.email?.split('@')[0] || 'Anonymous';
const coverKey = (s) => {
  const imgs = s.plaidmaggen_images || [];
  return imgs.length ? imgs[imgs.length - 1].b2_key : null;
};

// ─── heuristic prefilter (cheap, no API) ─────────────────────────────
function heuristicScore(s, now) {
  const words = s.word_count ?? storyText(s).split(/\s+/).length;
  const lengthScore = Math.min(1, words / 400); // sweet spot ~400 words
  const hasImage = (s.plaidmaggen_images || []).length ? 1 : 0;
  const ageDays = (now - new Date(s.created_at).getTime()) / 86400000;
  const freshness = Math.max(0, 1 - ageDays / env.TOPPICKS_WINDOW_DAYS);
  const eng = (s.like_count ?? 0) * 3 + (s.view_count ?? 0);
  return lengthScore * 0.5 + hasImage * 0.2 + freshness * 0.2 + Math.min(1, eng / 50) * 0.1;
}

// ─── AI quality judging (batched) ────────────────────────────────────
// Returns Map<storyId, {score0to70, reason}>. Batches to limit token cost.
async function aiJudge(candidates) {
  const result = new Map();
  if (!hasOpenAI() || !candidates.length) return result;

  const BATCH = 8;
  for (let i = 0; i < candidates.length; i += BATCH) {
    const batch = candidates.slice(i, i + BATCH);
    const payload = batch.map((s) => ({
      id: s.id,
      title: s.title,
      text: storyText(s).slice(0, 1200),
    }));
    try {
      const completion = await openai().chat.completions.create({
        model: 'gpt-4o-mini',
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You are a literary judge for a playful mad-libs story app. Rate each story 0-70 on ' +
              'creativity, humor, coherence, and overall fun. Return STRICT JSON: ' +
              '{"scores":[{"id":"<id>","score":<0-70>,"reason":"<short>"}]}. No prose outside JSON.',
          },
          { role: 'user', content: JSON.stringify({ stories: payload }) },
        ],
      });
      const parsed = JSON.parse(completion.choices[0]?.message?.content || '{}');
      for (const row of parsed.scores || []) {
        const score = Math.max(0, Math.min(70, Number(row.score) || 0));
        result.set(row.id, { score, reason: row.reason || '' });
      }
    } catch (err) {
      console.warn('[scoring] aiJudge batch failed:', err.message);
      // Leave these candidates without an AI score; composite will use fallback.
    }
  }
  return result;
}

// ─── main rebuild ────────────────────────────────────────────────────
export async function rebuildTopPicks() {
  const sb = supabaseAdmin();
  if (!sb) throw new Error('Supabase not configured');

  const now = Date.now();
  const sinceIso = new Date(now - env.TOPPICKS_WINDOW_DAYS * 86400000).toISOString();

  // 1) candidate pool (public, in window)
  const pool = await listPublicStories({ sinceIso, limit: 400 });
  if (!pool.length) {
    await redisSetJSON(TOP_PICKS_CACHE_KEY, { picks: [], built_at: new Date(now).toISOString() }, CACHE_TTL_SECONDS);
    return { candidates: 0, judged: 0, picks: 0 };
  }

  // 2) prefilter to the AI budget
  const candidates = [...pool]
    .sort((a, b) => heuristicScore(b, now) - heuristicScore(a, now))
    .slice(0, env.TOPPICKS_AI_CANDIDATES);

  // 3) AI quality
  const judged = await aiJudge(candidates);

  // 4) engagement normalization across candidates
  const maxEng = Math.max(1, ...candidates.map((s) => (s.like_count ?? 0) * 3 + (s.view_count ?? 0)));

  const scored = candidates.map((s) => {
    const ai = judged.get(s.id)?.score ?? heuristicScore(s, now) * 70; // fallback when no AI
    const rawEng = (s.like_count ?? 0) * 3 + (s.view_count ?? 0);
    const engagement = 20 * (rawEng / maxEng);
    const ageDays = (now - new Date(s.created_at).getTime()) / 86400000;
    const freshness = 10 * Math.max(0, 1 - ageDays / env.TOPPICKS_WINDOW_DAYS);
    const final = Math.round((ai + engagement + freshness) * 100) / 100;
    const breakdown = {
      ai: Math.round(ai * 100) / 100,
      engagement: Math.round(engagement * 100) / 100,
      freshness: Math.round(freshness * 100) / 100,
      likes: s.like_count ?? 0,
      views: s.view_count ?? 0,
      ai_reason: judged.get(s.id)?.reason ?? null,
    };
    return { story: s, final, breakdown };
  });

  // 5) persist every candidate's score (so leaderboard/contribution reflect it)
  await Promise.all(scored.map((r) => saveStoryScore(r.story.id, r.final, r.breakdown).catch(() => {})));

  // 6) top N → denormalized rows
  const top = scored.sort((a, b) => b.final - a.final).slice(0, env.TOPPICKS_LIMIT);
  const rows = top.map((r, idx) => {
    const s = r.story;
    const ck = coverKey(s);
    return {
      story_id: s.id,
      rank: idx + 1,
      window_key: WINDOW_KEY,
      score: r.final,
      score_breakdown: r.breakdown,
      title: s.title,
      excerpt: excerptOf(s),
      author_id: s.user_id,
      author_name: authorName(s),
      cover_b2_key: ck,
      like_count: s.like_count ?? 0,
      view_count: s.view_count ?? 0,
    };
  });

  // 7) rewrite top_picks for this window
  await sb.from('top_picks').delete().eq('window_key', WINDOW_KEY);
  if (rows.length) {
    const { error } = await sb.from('top_picks').insert(rows);
    if (error) throw error;
  }

  // 8) cache the public payload (with resolvable cover URLs)
  const payload = {
    window: WINDOW_KEY,
    built_at: new Date(now).toISOString(),
    picks: rows.map((r) => ({
      story_id: r.story_id,
      rank: r.rank,
      title: r.title,
      excerpt: r.excerpt,
      author_name: r.author_name,
      score: r.score,
      like_count: r.like_count,
      view_count: r.view_count,
      cover_url: r.cover_b2_key && hasB2() ? publicUrlFor(r.cover_b2_key) : null,
    })),
  };
  await redisSetJSON(TOP_PICKS_CACHE_KEY, payload, CACHE_TTL_SECONDS);

  return { candidates: pool.length, judged: judged.size, picks: rows.length };
}
