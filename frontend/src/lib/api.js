import { supabase } from './supabase';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

async function freshAccessToken() {
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
}

// On refresh, supabase fires onAuthStateChange('TOKEN_REFRESHED', session), which
// AuthGate listens to and writes back into Redux. We don't need to dispatch here.
async function refreshAndGet() {
  const { data, error } = await supabase.auth.refreshSession();
  if (error) return null;
  return data?.session?.access_token || null;
}

async function doFetch(path, { method, headers, body }) {
  return fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  let token = auth ? await freshAccessToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let res = await doFetch(path, { method, headers, body });

  // Token expired / invalid → refresh once and retry.
  if (auth && (res.status === 401 || res.status === 403)) {
    const newToken = await refreshAndGet();
    if (newToken) {
      headers.Authorization = `Bearer ${newToken}`;
      res = await doFetch(path, { method, headers, body });
    }
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
  return json.data;
}

export const api = {
  health: () => request('/health', { auth: false }),
  me: () => request('/api/me'),
  uploadAvatar: (image_b64) => request('/api/me/avatar', { method: 'POST', body: { image_b64 } }),
  removeAvatar: () => request('/api/me/avatar', { method: 'DELETE' }),

  // Quip catalogue — which Quips exist and which are free-tier (no auth).
  quips: () => request('/api/quips', { auth: false }),

  // Games
  createGame: (body) => request('/api/games', { method: 'POST', body }),
  getGame: (id) => request(`/api/games/${id}`),
  updateGame: (id, patch) => request(`/api/games/${id}`, { method: 'PATCH', body: patch }),
  postBlanks: (gameId, blanks) =>
    request(`/api/games/${gameId}/blanks`, { method: 'POST', body: { blanks } }),

  // AI
  quip: (quipId, task, game_id) =>
    request('/api/ai/quip', { method: 'POST', body: { quipId, task, game_id } }),
  baseStory: (payload) => request('/api/ai/story', { method: 'POST', body: payload }),
  smoothStory: (payload) => request('/api/ai/smooth', { method: 'POST', body: payload }),
  remixStory: (payload) => request('/api/ai/remix', { method: 'POST', body: payload }),
  continueStory: (payload) => request('/api/ai/continue', { method: 'POST', body: payload }),
  scoreInputs: (payload) => request('/api/ai/score', { method: 'POST', body: payload }),
  chat: (payload) => request('/api/ai/chat', { method: 'POST', body: payload }),
  plaidChat: (payload) => request('/api/ai/plaidchat', { method: 'POST', body: payload }),
  vision: (image_b64, prompt) =>
    request('/api/ai/vision', { method: 'POST', body: { image_b64, prompt } }),
  image: (payload) => request('/api/ai/image', { method: 'POST', body: payload }),

  // Library
  library: (saved_only = false) =>
    request(`/api/library${saved_only ? '?saved=1' : ''}`),
  saveStory: (id) => request(`/api/library/stories/${id}/save`, { method: 'POST' }),
  unsaveStory: (id) => request(`/api/library/stories/${id}/unsave`, { method: 'POST' }),
  deleteStory: (id) => request(`/api/stories/${id}`, { method: 'DELETE' }),

  // Story visibility (public / private) + likes (auth)
  makeStoryPublic: (id) => request(`/api/library/stories/${id}/public`, { method: 'POST' }),
  makeStoryPrivate: (id) => request(`/api/library/stories/${id}/private`, { method: 'POST' }),
  likeStory: (id) => request(`/api/library/stories/${id}/like`, { method: 'POST' }),
  unlikeStory: (id) => request(`/api/library/stories/${id}/unlike`, { method: 'POST' }),

  // Public / marketing (no auth)
  topPicks: () => request('/api/public/top-picks', { auth: false }),
  topImages: (limit = 12) => request(`/api/public/top-images?limit=${limit}`, { auth: false }),
  // auth is opportunistic: sends the token if logged in (for liked_by_me / view
  // dedupe by user), works fine for anonymous visitors too.
  publicStory: (id) => request(`/api/public/stories/${id}`),
  leaderboard: (limit = 20) => request(`/api/public/leaderboard?limit=${limit}`, { auth: false }),
  trackStoryView: (id) => request(`/api/public/stories/${id}/view`, { method: 'POST' }),

  // Images
  listImages: () => request('/api/images'),
  saveImage: (payload) => request('/api/images/save', { method: 'POST', body: payload }),
  favoriteImage: (id) => request(`/api/images/${id}/save`, { method: 'POST' }),
  unfavoriteImage: (id) => request(`/api/images/${id}/unsave`, { method: 'POST' }),

  // Subscription
  mySubscription: () => request('/api/subscription/me'),
  plans: () => request('/api/subscription/plans', { auth: false }),
  startCheckout: (plan_slug) =>
    request('/api/subscription/checkout', { method: 'POST', body: { plan_slug } }),
  openPortal: () => request('/api/subscription/portal', { method: 'POST' }),
};
