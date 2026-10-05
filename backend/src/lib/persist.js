/**
 * persist.js — single source of truth for DB writes that affect user history.
 * Mirrors the PlaidLibs reference (backend/src/persist.ts) invariants:
 *
 *   • Every story is persisted before the user sees it.
 *   • Every image is persisted before the user sees it.
 *   • Every billable OpenAI call writes a usage_events row alongside the counter bump.
 *
 * Order writes so a partial failure never charges the user (charge AFTER artifact stored).
 */
import { supabaseAdmin } from '../supabase.js';
import { avatarUrlFor } from './avatar.js';

const db = () => {
  const c = supabaseAdmin();
  if (!c) throw new Error('Supabase not configured');
  return c;
};

// ─── games ───────────────────────────────────────────────────────────
export async function createGame(userId, body) {
  const { data, error } = await db()
    .from('games')
    .insert({
      user_id: userId,
      mode: body.mode,
      quip_id: body.quip_id,
      age_tier: body.age_tier || 'teen',
      style: body.style ?? null,
      genre: body.genre ?? null,
      absurdity: body.absurdity ?? null,
      story_size: body.story_size ?? null,
      target_blanks: body.target_blanks ?? null,
      premise: body.premise ?? null,
      source_image_b2_key: body.source_image_b2_key ?? null,
      current_phase: 'setup',
    })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

export async function updateGame(gameId, userId, patch) {
  const { error } = await db()
    .from('games')
    .update(patch)
    .eq('id', gameId)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function getGame(gameId, userId) {
  const { data, error } = await db()
    .from('games')
    .select('*')
    .eq('id', gameId)
    .eq('user_id', userId)
    .single();
  if (error) throw error;
  return data;
}

// ─── blanks ──────────────────────────────────────────────────────────
export async function appendBlanks(gameId, blanks) {
  if (!blanks?.length) return [];
  const rows = blanks.map((b, i) => ({
    game_id: gameId,
    position: b.position ?? i,
    part_of_speech: b.part_of_speech ?? b.prompt ?? null,
    prompt: b.prompt,
    hint: b.hint ?? null,
    original_word: b.original_word ?? null,
  }));
  const { data, error } = await db().from('blanks').insert(rows).select('id, position, prompt');
  if (error) throw error;
  return data;
}

export async function recordBlankResponse(blankId, payload) {
  const { error } = await db()
    .from('blank_responses')
    .insert({
      blank_id: blankId,
      user_value: payload.user_value,
      quip_reaction: payload.quip_reaction ?? null,
      verdict: payload.verdict ?? null,
      was_moderated: payload.was_moderated ?? false,
    });
  if (error) throw error;
}

// ─── stories ─────────────────────────────────────────────────────────
export async function createStory(userId, gameId, payload) {
  const { data, error } = await db()
    .from('stories')
    .insert({
      user_id: userId,
      game_id: gameId,
      title: payload.title,
      assembled_html: payload.assembled_html,
      parent_story_id: payload.parent_story_id ?? null,
      remix_type: payload.remix_type ?? 'original',
      original_text: payload.original_text ?? null,
      smoothed_text: payload.smoothed_text ?? null,
      word_count: payload.word_count ?? null,
      saved: false,
      // Stories are public by default; users can flip a specific one to private.
      is_public: payload.is_public ?? true,
    })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

// ─── visibility (public / private) ───────────────────────────────────
export async function setStoryVisibility(storyId, userId, isPublic) {
  const { data, error } = await db()
    .from('stories')
    .update({
      is_public: isPublic,
      made_private_at: isPublic ? null : new Date().toISOString(),
    })
    .eq('id', storyId)
    .eq('user_id', userId)
    .select('id, is_public')
    .single();
  if (error) throw error;
  return data;
}

// ─── likes ───────────────────────────────────────────────────────────
// Returns { liked, like_count }. Idempotent. Triggers keep like_count in sync.
export async function likeStory(storyId, userId) {
  const sb = db();
  const { error } = await sb
    .from('story_likes')
    .upsert({ story_id: storyId, user_id: userId }, { onConflict: 'story_id,user_id', ignoreDuplicates: true });
  if (error) throw error;
  return { liked: true, ...(await getStoryLikeMeta(sb, storyId, userId)) };
}

export async function unlikeStory(storyId, userId) {
  const sb = db();
  const { error } = await sb
    .from('story_likes')
    .delete()
    .eq('story_id', storyId)
    .eq('user_id', userId);
  if (error) throw error;
  return { liked: false, ...(await getStoryLikeMeta(sb, storyId, userId)) };
}

async function getStoryLikeMeta(sb, storyId) {
  const { data } = await sb.from('stories').select('like_count').eq('id', storyId).single();
  return { like_count: data?.like_count ?? 0 };
}

// Which of the given story IDs has this user liked? → Set of ids.
export async function likedStoryIds(userId, storyIds) {
  if (!userId || !storyIds?.length) return new Set();
  const { data, error } = await db()
    .from('story_likes')
    .select('story_id')
    .eq('user_id', userId)
    .in('story_id', storyIds);
  if (error) throw error;
  return new Set((data || []).map((r) => r.story_id));
}

// ─── views ───────────────────────────────────────────────────────────
// Counts a view at most once per (story, viewerKey) within windowHours, so
// reloads / repeat visits from the same person don't inflate the count.
// Public stories only. Fails soft if the story_views table isn't present yet.
export async function incrementStoryView(storyId, viewerKey, windowHours = 2) {
  const sb = db();
  const { data, error } = await sb
    .from('stories')
    .select('view_count, is_public')
    .eq('id', storyId)
    .single();
  if (error) throw error;
  if (!data?.is_public) return { view_count: data?.view_count ?? 0, counted: false };

  if (viewerKey) {
    try {
      const sinceIso = new Date(Date.now() - windowHours * 3600 * 1000).toISOString();
      const { data: recent } = await sb
        .from('story_views')
        .select('id')
        .eq('story_id', storyId)
        .eq('viewer_key', viewerKey)
        .gte('created_at', sinceIso)
        .limit(1);
      if (recent && recent.length) {
        return { view_count: data.view_count ?? 0, counted: false }; // already counted recently
      }
      await sb.from('story_views').insert({ story_id: storyId, viewer_key: viewerKey });
    } catch (err) {
      // Table missing or transient error → fall through and count (no dedup).
      console.warn('[views] dedup skipped:', err.message);
    }
  }

  const next = (data.view_count ?? 0) + 1;
  const { error: uErr } = await sb.from('stories').update({ view_count: next }).eq('id', storyId);
  if (uErr) throw uErr;
  return { view_count: next, counted: true };
}

// ─── public listings + contribution ──────────────────────────────────
export async function listPublicStories({ sinceIso, limit = 200 } = {}) {
  let q = db()
    .from('stories')
    .select(
      'id, user_id, title, smoothed_text, assembled_html, word_count, like_count, view_count, created_at, ' +
        'profiles:user_id(display_name, email), ' +
        'plaidmaggen_images(b2_key, created_at)'
    )
    .eq('is_public', true)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (sinceIso) q = q.gte('created_at', sinceIso);
  const { data, error } = await q;
  if (error) throw error;
  return data || [];
}

// Full public story for the marketing "Read More" view (public only).
export async function getPublicStory(storyId) {
  const { data, error } = await db()
    .from('stories')
    .select(
      'id, title, smoothed_text, assembled_html, word_count, like_count, view_count, created_at, is_public, ' +
        'profiles:user_id(display_name, email), ' +
        'plaidmaggen_images(b2_key, created_at)'
    )
    .eq('id', storyId)
    .eq('is_public', true)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// Public images for the "Top-Rated Images Gallery" (best score, then recent).
export async function listPublicImages({ limit = 12 } = {}) {
  const { data, error } = await db()
    .from('plaidmaggen_images')
    .select('id, prompt, caption, size, b2_key, like_count, view_count, score, created_at')
    .eq('is_public', true)
    .order('score', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

// Persist a computed score onto a story.
export async function saveStoryScore(storyId, score, breakdown) {
  const { error } = await db()
    .from('stories')
    .update({ score, score_breakdown: breakdown, scored_at: new Date().toISOString() })
    .eq('id', storyId);
  if (error) throw error;
}

export async function getContributionLeaderboard(limit = 20) {
  const { data, error } = await db()
    .from('contribution_scores')
    .select('*')
    .order('contribution_score', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

export async function markStorySaved(storyId, userId, saved) {
  const { error } = await db()
    .from('stories')
    .update({ saved, saved_at: saved ? new Date().toISOString() : null })
    .eq('id', storyId)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function markImageSaved(imageId, userId, saved) {
  const { error } = await db()
    .from('plaidmaggen_images')
    .update({ saved, saved_at: saved ? new Date().toISOString() : null })
    .eq('id', imageId)
    .eq('user_id', userId);
  if (error) throw error;
}

// ─── images ──────────────────────────────────────────────────────────
export async function createImage(userId, payload) {
  const row = {
    user_id: userId,
    story_id: payload.story_id ?? null,
    prompt: payload.prompt,
    size: payload.size,
    panels: payload.panels ?? 1,
    quality: payload.quality ?? 'low',
    b2_key: payload.b2_key,
    thumb_b2_key: payload.thumb_b2_key ?? null,
    caption: payload.caption ?? null,
    width_px: payload.width_px ?? null,
    height_px: payload.height_px ?? null,
    bytes: payload.bytes ?? null,
  };
  let { data, error } = await db().from('plaidmaggen_images').insert(row).select('id').single();
  // Resilience: if the thumbnail migration (0007) hasn't been applied yet, the
  // thumb_b2_key column won't exist. Don't let an optional feature break image
  // saving — drop the column and retry so the image still lands in the gallery.
  if (error && /thumb_b2_key/.test(error.message || '')) {
    console.warn('[createImage] thumb_b2_key column missing — saving without thumbnail. Apply migration 0007_image_thumbnails.sql.');
    const { thumb_b2_key, ...rest } = row;
    ({ data, error } = await db().from('plaidmaggen_images').insert(rest).select('id').single());
  }
  if (error) throw error;
  return data.id;
}

// ─── usage events + quota charge ─────────────────────────────────────
const STORY_CAP = { free: 5, plaidwright: 100, plaidmaster: 500 };
const IMAGE_CAP = { free: 1, plaidwright: 20, plaidmaster: 100 };

export async function recordUsageAndCharge(payload) {
  const sb = db();
  // 1) Insert usage_events first — never under-count actual OpenAI calls.
  const { error: usageErr } = await sb.from('usage_events').insert({
    user_id: payload.userId,
    game_id: payload.gameId ?? null,
    story_id: payload.storyId ?? null,
    kind: payload.kind,
    model: payload.model,
    tokens_in: payload.tokens_in ?? null,
    tokens_out: payload.tokens_out ?? null,
    image_count: payload.image_count ?? null,
    cost_usd_micros:
      payload.cost_usd_micros !== undefined ? Number(payload.cost_usd_micros) : null,
    charged_against: payload.charged_against ?? 'none',
    credits_spent: payload.credits_spent ?? 0,
    latency_ms: payload.latency_ms ?? null,
    error_message: payload.error_message ?? null,
  });
  if (usageErr) throw usageErr;

  if (payload.kind === 'failed' || payload.kind === 'moderate' || !payload.decrement_kind) return;

  if (payload.charged_against === 'credits') {
    const credits = payload.credits_spent ?? 0;
    if (credits <= 0) return;
    const { data: prof, error: pErr } = await sb
      .from('profiles')
      .select('credits_balance')
      .eq('id', payload.userId)
      .single();
    if (pErr) throw pErr;
    const newBalance = Math.max(0, (prof.credits_balance ?? 0) - credits);
    const { error: updErr } = await sb
      .from('profiles')
      .update({ credits_balance: newBalance })
      .eq('id', payload.userId);
    if (updErr) throw updErr;
    const { error: ledErr } = await sb.from('credit_ledger').insert({
      user_id: payload.userId,
      delta: -credits,
      reason: `spend_${payload.kind}`,
      ref_type: 'usage_event',
      balance_after: newBalance,
    });
    if (ledErr) throw ledErr;
  } else if (payload.charged_against === 'subscription') {
    const col = payload.decrement_kind === 'story' ? 'stories_used_period' : 'images_used_period';
    const { data: prof, error: pErr } = await sb
      .from('profiles')
      .select(col)
      .eq('id', payload.userId)
      .single();
    if (pErr) throw pErr;
    const cur = prof?.[col] ?? 0;
    const { error: updErr } = await sb
      .from('profiles')
      .update({ [col]: cur + 1 })
      .eq('id', payload.userId);
    if (updErr) throw updErr;
  }
  // 'free' / 'none' don't decrement (free window is counted dynamically).
}

// ─── moderation flag ─────────────────────────────────────────────────
export async function recordModerationFlag(payload) {
  const { error } = await db()
    .from('moderation_flags')
    .insert({
      user_id: payload.userId,
      game_id: payload.gameId ?? null,
      field: payload.field,
      input_text: payload.input_text,
      categories: payload.categories,
      blocked: payload.blocked,
    });
  if (error) throw error;
}

// ─── quip utterances ─────────────────────────────────────────────────
export async function recordUtterance(payload) {
  const { error } = await db()
    .from('quip_utterances')
    .insert({
      user_id: payload.userId,
      game_id: payload.gameId ?? null,
      quip_id: payload.quipId,
      utter_kind: payload.utter_kind,
      text: payload.text,
      context: payload.context ?? null,
    });
  if (error) throw error;
}

// ─── /api/me ─────────────────────────────────────────────────────────
export async function getMyUsage(userId) {
  const sb = db();
  const { data: profile, error } = await sb
    .from('profiles')
    .select(
      'id, email, display_name, avatar_b2_key, plan, stories_used_period, images_used_period, credits_balance, period_start, period_end, cancel_at_period_end, default_age_tier'
    )
    .eq('id', userId)
    .single();
  if (error) throw error;

  const plan = profile.plan || 'free';
  let storiesUsed = profile.stories_used_period ?? 0;
  let imagesUsed = profile.images_used_period ?? 0;

  if (plan === 'free') {
    const since = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();
    const [{ count: sc }, { count: ic }] = await Promise.all([
      sb.from('usage_events').select('id', { count: 'exact', head: true })
        .eq('user_id', userId).in('kind', ['story_gen', 'remix']).gte('created_at', since),
      sb.from('usage_events').select('id', { count: 'exact', head: true })
        .eq('user_id', userId).eq('kind', 'image').gte('created_at', since),
    ]);
    storiesUsed = sc ?? 0;
    imagesUsed = ic ?? 0;
  }

  return {
    user: {
      id: profile.id,
      email: profile.email,
      display_name: profile.display_name,
      avatar_url: avatarUrlFor(profile.id, profile.avatar_b2_key),
    },
    plan,
    period_end: profile.period_end,
    cancel_at_period_end: profile.cancel_at_period_end ?? false,
    default_age_tier: profile.default_age_tier ?? 'teen',
    usage: {
      stories_used: storiesUsed,
      story_cap: STORY_CAP[plan] ?? 0,
      images_used: imagesUsed,
      image_cap: IMAGE_CAP[plan] ?? 0,
    },
    credits_balance: profile.credits_balance ?? 0,
  };
}

// ─── library ─────────────────────────────────────────────────────────
export async function listStories(userId, { saved_only = false, limit = 50, cursor } = {}) {
  const sb = db();
  let q = sb
    .from('stories')
    .select(
      'id, game_id, title, assembled_html, smoothed_text, word_count, saved, saved_at, is_public, like_count, view_count, score, parent_story_id, remix_type, created_at, games:game_id(quip_id, style, genre, absurdity, mode), plaidmaggen_images(id, prompt, caption, size, b2_key, created_at)'
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (saved_only) q = q.eq('saved', true);
  if (cursor) q = q.lt('created_at', cursor);
  const { data, error } = await q;
  if (error) throw error;
  return data || [];
}

export async function listImages(userId, { limit = 50 } = {}) {
  const sb = db();
  const { data, error } = await sb
    .from('plaidmaggen_images')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

// ─── plan / quip access ──────────────────────────────────────────────
export async function getQuipFromDb(quipId) {
  const { data, error } = await db()
    .from('quips')
    .select('*')
    .eq('id', quipId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function isQuipFree(quipId) {
  const q = await getQuipFromDb(quipId);
  return !!q?.is_free_tier;
}

// Returns { plan, allowed, used, cap, remaining, reason, upgrade }
export async function checkPlanQuota(userId, kind) {
  const me = await getMyUsage(userId);
  const used = kind === 'image' ? me.usage.images_used : me.usage.stories_used;
  const cap  = kind === 'image' ? me.usage.image_cap  : me.usage.story_cap;
  if (used < cap) {
    return { allowed: true, via: 'subscription', plan: me.plan, used, cap, remaining: cap - used - 1 };
  }
  const creditCost = kind === 'image' ? 3 : 1;
  if ((me.credits_balance || 0) >= creditCost) {
    return {
      allowed: true,
      via: 'credits',
      plan: me.plan,
      used, cap,
      credits_spent: creditCost,
      remaining_credits: me.credits_balance - creditCost,
    };
  }
  return {
    allowed: false,
    plan: me.plan,
    used, cap,
    reason: `Plan limit reached (${used}/${cap} ${kind}s this period). Upgrade or buy a credit pack to continue.`,
    upgrade: true,
  };
}

export { STORY_CAP, IMAGE_CAP };
