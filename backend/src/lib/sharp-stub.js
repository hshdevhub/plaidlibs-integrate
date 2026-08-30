// Workers-bundle replacement for sharp (native binaries can't run on workerd).
// lib/thumbnail.js only reaches here if the Images binding is missing, and its
// caller treats a thrown error as "skip the thumbnail".
export default function sharp() {
  throw new Error('sharp is unavailable on Workers; expected the IMAGES binding to handle this');
}
