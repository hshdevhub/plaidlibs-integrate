import { Router } from 'express';
import { requireUser } from '../middleware/auth.js';
import { supabaseAdmin } from '../supabase.js';
import { env, hasStripe } from '../env.js';
import { stripeClient, priceIdFor } from '../stripe.js';

const router = Router();

// Tier metadata lives in code (single source) since plan caps are also baked into the schema view.
const PLANS = [
  {
    slug: 'free',
    name: 'Free',
    price_cents: 0,
    interval: 'month',
    features: ['5 stories / week', '1 image / week', 'MacQuip + SoQuip', 'Watermarked exports'],
    sort: 0,
  },
  {
    slug: 'plaidwright',
    name: 'Plaidwright',
    price_cents: 699,
    interval: 'month',
    features: ['100 stories / month', '20 images / month', 'All 6 Quips', 'No watermark', 'All remixes'],
    sort: 1,
  },
  {
    slug: 'plaidmaster',
    name: 'Plaidmaster',
    price_cents: 1499,
    interval: 'month',
    features: ['500 stories / month', '100 images / month', 'All 6 Quips', 'Priority queue', 'PDF / share exports'],
    sort: 2,
  },
  {
    slug: 'credit_pack_100',
    name: '100 Credit Pack',
    price_cents: 499,
    interval: 'one_time',
    features: ['100 credits', '1 credit = 1 story', '3 credits = 1 image'],
    sort: 3,
  },
];

router.get('/plans', (_req, res) => {
  res.json({ data: PLANS });
});

router.get('/me', requireUser, async (req, res) => {
  const db = supabaseAdmin();
  if (!db) return res.status(503).json({ error: 'Supabase not configured' });
  const { data: profile, error } = await db
    .from('profiles')
    .select('plan, stripe_customer_id, stripe_subscription_id, period_end, cancel_at_period_end, credits_balance')
    .eq('id', req.user.id)
    .maybeSingle();
  if (error) return res.status(500).json({ error: error.message });
  const plan = PLANS.find((p) => p.slug === (profile?.plan || 'free'));
  res.json({ data: { ...profile, plan } });
});

router.post('/checkout', requireUser, async (req, res) => {
  if (!hasStripe()) return res.status(503).json({ error: 'Stripe not configured. Set STRIPE_SECRET_KEY.' });
  const { plan_slug } = req.body || {};
  const planMeta = PLANS.find((p) => p.slug === plan_slug);
  if (!planMeta || planMeta.slug === 'free') return res.status(400).json({ error: 'invalid plan_slug' });

  const priceId = priceIdFor(plan_slug);
  if (!priceId) {
    return res.status(503).json({
      error: `No Stripe price ID configured for "${plan_slug}". Set STRIPE_PRICE_${plan_slug.toUpperCase()}.`,
    });
  }

  const stripe = stripeClient();
  const db = supabaseAdmin();
  const { data: existing } = await db
    .from('profiles')
    .select('stripe_customer_id')
    .eq('id', req.user.id)
    .maybeSingle();

  let customerId = existing?.stripe_customer_id;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: req.user.email,
      metadata: { supabase_user_id: req.user.id },
    });
    customerId = customer.id;
    await db.from('profiles').update({ stripe_customer_id: customerId }).eq('id', req.user.id);
  }

  try {
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: planMeta.interval === 'one_time' ? 'payment' : 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: env.STRIPE_SUCCESS_URL,
      cancel_url: env.STRIPE_CANCEL_URL,
      metadata: { plan_slug, user_id: req.user.id },
      ...(planMeta.interval !== 'one_time' && {
        subscription_data: { metadata: { plan_slug, user_id: req.user.id } },
      }),
    });
    res.json({ data: { url: session.url, id: session.id } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/portal', requireUser, async (req, res) => {
  if (!hasStripe()) return res.status(503).json({ error: 'Stripe not configured' });
  const db = supabaseAdmin();
  const { data: profile } = await db
    .from('profiles')
    .select('stripe_customer_id')
    .eq('id', req.user.id)
    .maybeSingle();
  if (!profile?.stripe_customer_id) return res.status(400).json({ error: 'No Stripe customer.' });
  try {
    const portal = await stripeClient().billingPortal.sessions.create({
      customer: profile.stripe_customer_id,
      return_url: env.STRIPE_SUCCESS_URL.replace(/\?.*$/, ''),
    });
    res.json({ data: { url: portal.url } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Webhook handler — mounted with raw body in server.js. Stripe events logged for idempotency.
export const webhookHandler = async (req, res) => {
  if (!hasStripe()) return res.status(503).json({ error: 'Stripe not configured' });
  const sig = req.headers['stripe-signature'];
  const stripe = stripeClient();
  let event;
  try {
    // Async variant is required on Workers (WebCrypto is async-only) and works
    // identically under Node, so it's used unconditionally.
    event = await stripe.webhooks.constructEventAsync(req.body, sig, env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  const db = supabaseAdmin();

  // Idempotency log — skip if already processed.
  const { data: existing } = await db.from('stripe_events').select('id, processed_at').eq('id', event.id).maybeSingle();
  if (existing?.processed_at) return res.json({ received: true, dedup: true });
  if (!existing) {
    await db.from('stripe_events').insert({ id: event.id, type: event.type, payload: event });
  }

  // Stripe moved `current_period_end` off the Subscription object (API 2025-03-31+); it now
  // lives on each subscription item. Read the item first, fall back for older event versions.
  const periodEndOf = (sub) =>
    sub?.items?.data?.[0]?.current_period_end ?? sub?.current_period_end ?? null;

  const applyPlan = async (planSlug, userId, stripeSubId, customerId, periodEnd, opts = {}) => {
    const { cancelAtPeriodEnd = false } = opts;
    const periodEndIso = periodEnd ? new Date(periodEnd * 1000).toISOString() : null;

    // Only zero the usage counters when the billing period actually rolls over — otherwise any
    // subscription.updated (e.g. toggling cancel in the portal) would hand out a fresh quota.
    const { data: prev } = await db
      .from('profiles')
      .select('period_end')
      .eq('id', userId)
      .maybeSingle();
    // Compare as epoch ms — Postgres returns "+00:00" where toISOString() gives ".000Z".
    const newPeriod =
      !prev?.period_end ||
      !periodEndIso ||
      new Date(prev.period_end).getTime() !== new Date(periodEndIso).getTime();

    await db
      .from('profiles')
      .update({
        plan: planSlug,
        stripe_customer_id: customerId,
        stripe_subscription_id: stripeSubId || null,
        ...(newPeriod && {
          period_start: new Date().toISOString(),
          stories_used_period: 0,
          images_used_period: 0,
        }),
        ...(periodEndIso && { period_end: periodEndIso }),
        cancel_at_period_end: cancelAtPeriodEnd,
      })
      .eq('id', userId);
  };

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const s = event.data.object;
        const meta = s.metadata || {};
        if (meta.plan_slug === 'credit_pack_100' && meta.user_id) {
          const { data: prof } = await db.from('profiles').select('credits_balance').eq('id', meta.user_id).maybeSingle();
          const newBalance = (prof?.credits_balance ?? 0) + 100;
          await db.from('profiles').update({ credits_balance: newBalance }).eq('id', meta.user_id);
          await db.from('credit_ledger').insert({
            user_id: meta.user_id,
            delta: 100,
            reason: 'purchase_credit_pack_100',
            ref_type: 'stripe_session',
            ref_id: s.id,
            balance_after: newBalance,
          });
        } else if (meta.user_id && meta.plan_slug) {
          await applyPlan(meta.plan_slug, meta.user_id, s.subscription, s.customer, null);
        }
        break;
      }
      case 'customer.subscription.updated':
      case 'customer.subscription.created': {
        const sub = event.data.object;
        const meta = sub.metadata || {};
        if (meta.plan_slug && meta.user_id) {
          await applyPlan(meta.plan_slug, meta.user_id, sub.id, sub.customer, periodEndOf(sub), {
            cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
          });
        }
        break;
      }
      case 'customer.subscription.deleted': {
        const sub = event.data.object;
        await db
          .from('profiles')
          .update({ plan: 'free', stripe_subscription_id: null, cancel_at_period_end: false })
          .eq('stripe_customer_id', sub.customer);
        break;
      }
      default:
        break;
    }
    await db.from('stripe_events').update({ processed_at: new Date().toISOString() }).eq('id', event.id);
    res.json({ received: true });
  } catch (err) {
    await db.from('stripe_events').update({ error: err.message }).eq('id', event.id);
    res.status(500).json({ error: err.message });
  }
};

export default router;
