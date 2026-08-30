import Stripe from 'stripe';
import { env, hasStripe } from './env.js';

const isWorkers =
  typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers';

let _client = null;
export const stripeClient = () => {
  if (!hasStripe()) return null;
  if (!_client) {
    _client = new Stripe(env.STRIPE_SECRET_KEY, {
      apiVersion: '2024-09-30.acacia',
      // Workers has no node:https agent; route Stripe's calls through fetch.
      // The crypto provider is left to stripe-node's own runtime detection —
      // pinning SubtleCryptoProvider here made constructEventAsync never settle.
      ...(isWorkers && { httpClient: Stripe.createFetchHttpClient() }),
    });
  }
  return _client;
};

export const priceIdFor = (slug) => {
  switch (slug) {
    case 'plaidwright': return env.STRIPE_PRICE_PLAIDWRIGHT;
    case 'plaidmaster': return env.STRIPE_PRICE_PLAIDMASTER;
    case 'credit_pack_100': return env.STRIPE_PRICE_CREDIT_PACK_100;
    default: return '';
  }
};
