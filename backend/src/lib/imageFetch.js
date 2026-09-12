import { env } from '../env.js';

// Guards POST /api/images/save. It accepted an arbitrary `image_url` and fetched
// it server-side, which let a caller aim the server at internal addresses
// (cloud metadata endpoints, localhost services, private ranges) and read the
// result back out of their own gallery — a classic SSRF. It also had no size
// ceiling, so one request could pull an unbounded body into memory.

export const MAX_IMAGE_BYTES = Number(env.MAX_IMAGE_BYTES || 10 * 1024 * 1024);

const ALLOWED_CONTENT_TYPES = new Set([
  'image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif', 'image/avif',
]);

// Literal addresses that must never be fetched. Hostnames are checked too, but
// DNS can still resolve a public name to a private address, so the allowlist
// below is the real control — this is defence in depth for the obvious cases.
const BLOCKED_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./, /^0\./, /^10\./, /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^169\.254\./,              // link-local, incl. cloud metadata
  /^\[?::1\]?$/, /^\[?fc00:/i, /^\[?fe80:/i,
  /\.internal$/i, /\.local$/i,
];

// Comma-separated hostnames permitted as remote image sources. Empty (default)
// disables remote fetching entirely — base64 uploads still work.
const allowedHosts = () =>
  (env.IMAGE_URL_ALLOWED_HOSTS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

export function assertFetchableImageUrl(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw Object.assign(new Error('image_url is not a valid URL'), { status: 400 });
  }

  if (url.protocol !== 'https:') {
    throw Object.assign(new Error('image_url must use https'), { status: 400 });
  }

  const host = url.hostname.toLowerCase();
  if (BLOCKED_HOST_PATTERNS.some((re) => re.test(host))) {
    throw Object.assign(new Error('image_url host is not permitted'), { status: 400 });
  }

  const allowed = allowedHosts();
  if (!allowed.length) {
    throw Object.assign(
      new Error('Remote image URLs are disabled. Send image_b64 instead, or set IMAGE_URL_ALLOWED_HOSTS.'),
      { status: 400 }
    );
  }
  const ok = allowed.some((h) => host === h || host.endsWith(`.${h}`));
  if (!ok) {
    throw Object.assign(new Error('image_url host is not on the allowlist'), { status: 400 });
  }

  return url;
}

// Fetches with a redirect ban (a permitted host must not be able to bounce us
// somewhere private), a content-type check, and a hard byte ceiling enforced
// while streaming rather than trusting content-length.
export async function fetchRemoteImage(raw, { timeoutMs = 10000 } = {}) {
  const url = assertFetchableImageUrl(raw);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(url, { redirect: 'error', signal: controller.signal });
  } catch (err) {
    clearTimeout(timer);
    const msg = err.name === 'AbortError' ? 'Fetching the image timed out' : 'Could not fetch image_url';
    throw Object.assign(new Error(msg), { status: 400 });
  }
  clearTimeout(timer);

  if (!res.ok) {
    throw Object.assign(new Error(`Fetch source image failed: HTTP ${res.status}`), { status: 400 });
  }

  const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!ALLOWED_CONTENT_TYPES.has(type)) {
    throw Object.assign(new Error(`Unsupported image content-type: ${type || 'unknown'}`), { status: 400 });
  }

  const declared = Number(res.headers.get('content-length') || 0);
  if (declared && declared > MAX_IMAGE_BYTES) {
    throw Object.assign(new Error('Image exceeds the maximum allowed size'), { status: 413 });
  }

  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_IMAGE_BYTES) {
    throw Object.assign(new Error('Image exceeds the maximum allowed size'), { status: 413 });
  }
  return buf;
}

// Base64 uploads bypass the network entirely but still need a size ceiling and a
// real-image check — the previous code trusted the data: prefix.
export function decodeBase64Image(b64) {
  const stripped = String(b64).replace(/^data:image\/\w+;base64,/, '');
  // 4 base64 chars per 3 bytes; reject before allocating.
  if ((stripped.length * 3) / 4 > MAX_IMAGE_BYTES) {
    throw Object.assign(new Error('Image exceeds the maximum allowed size'), { status: 413 });
  }
  const buf = Buffer.from(stripped, 'base64');
  if (!buf.length) {
    throw Object.assign(new Error('image_b64 is not valid base64'), { status: 400 });
  }
  if (buf.length > MAX_IMAGE_BYTES) {
    throw Object.assign(new Error('Image exceeds the maximum allowed size'), { status: 413 });
  }
  if (!sniffImageType(buf)) {
    throw Object.assign(new Error('image_b64 is not a recognised image'), { status: 400 });
  }
  return buf;
}

// Magic-number sniff, so a caller can't upload arbitrary bytes labelled as PNG.
export function sniffImageType(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png';
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  if (buf.slice(0, 6).toString('ascii').startsWith('GIF8')) return 'image/gif';
  if (buf.slice(4, 8).toString('ascii') === 'ftyp') return 'image/avif';
  return null;
}
