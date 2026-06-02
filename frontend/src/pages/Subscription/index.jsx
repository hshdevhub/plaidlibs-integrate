import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api';
import useMe from '../../hooks/useMe';
import UsageMeter from '../../components/UsageMeter';

const formatPrice = (cents, interval) => {
  if (cents === 0) return 'Free';
  const dollars = (cents / 100).toFixed(2);
  if (interval === 'one_time') return `$${dollars}`;
  return `$${dollars} / ${interval}`;
};

export default function Subscription() {
  const { me, isLoggedIn, refresh } = useMe();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null);
  const [params] = useSearchParams();
  const status = params.get('status');

  useEffect(() => {
    (async () => {
      try {
        const p = await api.plans();
        setPlans(p || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (status === 'success') {
      refresh();
    }
  }, [status, refresh]);

  const currentSlug = me?.plan || 'free';

  const onChoose = async (slug) => {
    if (!isLoggedIn) {
      alert('Please sign in to upgrade.');
      return;
    }
    setBusy(slug);
    try {
      const res = await api.startCheckout(slug);
      if (res?.url) {
        window.location.href = res.url;
      } else {
        alert('Checkout could not start.');
      }
    } catch (err) {
      alert(err.message || 'Checkout error');
    } finally {
      setBusy(null);
    }
  };

  const onPortal = async () => {
    try {
      const res = await api.openPortal();
      if (res?.url) window.location.href = res.url;
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-400">Loading subscription…</div>;

  const subscriptionPlans = plans.filter((p) => p.interval !== 'one_time');
  const oneTimePlans = plans.filter((p) => p.interval === 'one_time');

  return (
    <div className="min-h-screen bg-[#F4F1E9] dark:bg-[#1a1a1a] text-[#1f1f1f] dark:text-white px-4 md:px-12 py-10">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold font-[YoungSerif] text-[#A72939] mb-2">
          Subscription
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Choose a plan that matches how often you'll play.
        </p>

        {status === 'success' && (
          <div className="bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800 rounded-lg p-3 mb-6">
            Payment received — your plan should update within seconds.
          </div>
        )}
        {status === 'cancelled' && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3 mb-6">
            Checkout cancelled. No charges were made.
          </div>
        )}
        {error && <div className="text-red-500 mb-4">{error}</div>}

        {isLoggedIn && me && (
          <div className="mb-8 max-w-md">
            <UsageMeter me={me} />
            <button
              onClick={onPortal}
              className="mt-3 text-sm text-[#A72939] dark:text-[#ff6b7d] underline"
            >
              Manage billing on Stripe →
            </button>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-4 mb-10">
          {subscriptionPlans.map((p) => {
            const isCurrent = p.slug === currentSlug;
            const isFree = p.price_cents === 0;
            return (
              <div
                key={p.id}
                className={`bg-white dark:bg-[#2a2a2a] rounded-xl p-6 border-2 ${
                  isCurrent ? 'border-[#A72939]' : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                <div className="flex items-baseline justify-between mb-3">
                  <h2 className="text-2xl font-bold font-[YoungSerif] text-[#A72939]">{p.name}</h2>
                  {isCurrent && <span className="text-xs bg-[#A72939] text-white px-2 py-1 rounded-full">Current</span>}
                </div>
                <div className="text-3xl font-bold mb-4">
                  {formatPrice(p.price_cents, p.interval)}
                </div>
                <ul className="text-sm text-gray-700 dark:text-gray-300 mb-6 space-y-1">
                  {(p.features || []).map((f, i) => (
                    <li key={i}>• {f}</li>
                  ))}
                </ul>
                <button
                  onClick={() => onChoose(p.slug)}
                  disabled={isCurrent || isFree || busy === p.slug}
                  className="w-full bg-[#A72939] hover:bg-[#8a1d2b] disabled:opacity-40 disabled:cursor-not-allowed text-white py-2.5 rounded-lg font-semibold"
                >
                  {busy === p.slug
                    ? 'Redirecting…'
                    : isCurrent
                    ? 'Current plan'
                    : isFree
                    ? 'Default'
                    : 'Upgrade'}
                </button>
              </div>
            );
          })}
        </div>

        {oneTimePlans.length > 0 && (
          <div>
            <h2 className="text-xl font-bold mb-3 font-[YoungSerif]">Out of credits?</h2>
            <div className="grid md:grid-cols-2 gap-4 max-w-2xl">
              {oneTimePlans.map((p) => (
                <div
                  key={p.id}
                  className="bg-white dark:bg-[#2a2a2a] rounded-xl p-5 border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
                >
                  <div>
                    <h3 className="font-semibold text-lg">{p.name}</h3>
                    <p className="text-xs text-gray-500">{(p.features || []).join(' · ')}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xl font-bold">{formatPrice(p.price_cents, p.interval)}</span>
                    <button
                      onClick={() => onChoose(p.slug)}
                      disabled={busy === p.slug}
                      className="bg-[#b88500] hover:bg-[#8a6300] text-white px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-40"
                    >
                      {busy === p.slug ? 'Redirecting…' : 'Buy'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
