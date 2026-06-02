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
    })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

export async function markStorySaved(storyId, userId, saved) {
  const { error } = await db()
    .from('stories')
    .update({ saved, saved_at: saved ? new Date().toISOString() : null })
    .eq('id', storyId)
    .eq('user_id', userId);
  if (error) throw error;
}

// ─── images ──────────────────────────────────────────────────────────
export async function createImage(userId, payload) {
  const { data, error } = await db()
    .from('plaidmaggen_images')
    .insert({
      user_id: userId,
      story_id: payload.story_id ?? null,
      prompt: payload.prompt,
      size: payload.size,
      panels: payload.panels ?? 1,
      quality: payload.quality ?? 'low',
      b2_key: payload.b2_key,
      caption: payload.caption ?? null,
      width_px: payload.width_px ?? null,
      height_px: payload.height_px ?? null,
      bytes: payload.bytes ?? null,
    })
    .select('id')
    .single();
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
      'id, email, display_name, plan, stories_used_period, images_used_period, credits_balance, period_start, period_end, cancel_at_period_end, default_age_tier'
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
    user: { id: profile.id, email: profile.email, display_name: profile.display_name },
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
      'id, game_id, title, assembled_html, smoothed_text, word_count, saved, saved_at, parent_story_id, remix_type, created_at, games:game_id(quip_id, style, genre, absurdity, mode), plaidmaggen_images(id, prompt, caption, size, b2_key, created_at)'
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
