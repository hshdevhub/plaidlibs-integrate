import { hasB2 } from '../env.js';
import { publicUrlFor } from '../b2.js';

// Avatars live under a per-user prefix. profiles is user-updatable under RLS, so
// the stored key is only trusted when it sits inside the owner's own folder —
// a hand-edited key can't point someone's avatar at another user's object.
export const avatarPrefix = (userId) => `${userId}/avatar/`;

export const avatarUrlFor = (userId, key) =>
  key && hasB2() && key.startsWith(avatarPrefix(userId)) ? publicUrlFor(key) : null;

// The client crops and resizes before upload (sharp isn't available on the
// Workers runtime), so anything near this size is not a profile photo.
export const MAX_AVATAR_BYTES = 1024 * 1024;
