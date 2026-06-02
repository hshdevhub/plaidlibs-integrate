import { supabaseAdmin } from '../supabase.js';
import { periodKey } from './period.js';

const FREE_PLAN_SLUG = 'free';

const CREDIT_COST = { story: 1, image: 3, remix: 1 };

const ensureFreeSub = async (db, userId) => {
  const { data: free } = await db.from('plans').select('id').eq('slug', FREE_PLAN_SLUG).maybeSingle();
  if (!free) return null;
  const { data: sub } = await db
    .from('subscriptions')
    .upsert(
      {
        user_id: userId,
        plan_id: free.id,
        status: 'active',
        current_period_start: new Date().toISOString(),
        current_period_end: new Date(Date.now() + 7 * 86400_000).toISOString(),
      },
      { onConflict: 'user_id', ignoreDuplicates: true }
    )
    .select('*, plan:plans(*)')
    .single();
  return sub;
};

export const getUserPlan = async (userId) => {
  const db = supabaseAdmin();
  if (!db) throw new Error('Supabase not configured');

  let { data: sub } = await db
    .from('subscriptions')
    .select('*, plan:plans(*)')
    .eq('user_id', userId)
    .maybeSingle();

  if (!sub) sub = await ensureFreeSub(db, userId);
  if (!sub) throw new Error('Could not load plan');

  return sub;
};

export const countUsage = async (userId, kind, period) => {
  const db = supabaseAdmin();
  const key = periodKey(period);
  const { count, error } = await db
    .from('usage_events')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('kind', kind)
    .eq('period_key', key);
  if (error) throw new Error(error.message);
  return { count: count || 0, period_key: key };
};

export const recordUsage = async ({ userId, kind, costCredits = 0, metadata = {} }) => {
  const db = supabaseAdmin();
  const plan = await getUserPlan(userId);
  const period = plan?.plan?.limits?.period || 'month';
  await db.from('usage_events').insert({
    user_id: userId,
    kind,
    cost_credits: costCredits,
    period_key: periodKey(period),
    metadata,
  });
  if (costCredits > 0) {
    await db
      .from('subscriptions')
      .update({ credits: Math.max(0, (plan.credits || 0) - costCredits) })
      .eq('user_id', userId);
  }
};

// Returns { allowed, reason, remaining, plan }
export const checkQuota = async ({ userId, kind }) => {
  const sub = await getUserPlan(userId);
  const limits = sub?.plan?.limits || {};
  const period = limits.period || 'month';

  const limitKey = kind === 'image' ? 'images_per_period' : 'stories_per_period';
  const limit = Number.isFinite(limits[limitKey]) ? Number(limits[limitKey]) : 0;
  const { count } = await countUsage(userId, kind, period);

  const credits = sub.credits || 0;
  const creditCost = CREDIT_COST[kind] || 1;
  const withinPlan = count < limit;
  const canUseCredits = credits >= creditCost;

  if (withinPlan) {
    return {
      allowed: true,
      via: 'plan',
      remaining: limit - count - 1,
      used: count + 1,
      limit,
      period,
      plan: sub,
    };
  }
  if (canUseCredits) {
    return {
      allowed: true,
      via: 'credits',
      remaining: credits - creditCost,
      used: count,
      limit,
      period,
      plan: sub,
      creditCost,
    };
  }
  return {
    allowed: false,
    reason: `Plan limit reached (${count}/${limit} ${kind}s this ${period}). Upgrade or buy a credit pack to continue.`,
    used: count,
    limit,
    period,
    plan: sub,
    upgrade: true,
  };
};

export const isQuipAllowed = (plan, quipId) => {
  const whitelist = plan?.plan?.quip_whitelist || ['*'];
  if (whitelist.includes('*')) return true;
  return whitelist.includes(quipId);
};

export { CREDIT_COST };
