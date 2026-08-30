// One thumbnail helper, two runtimes.
//   - Node: sharp (native, fast, already a dependency).
//   - Cloudflare Workers: the Images binding, which the worker entry parks on
//     globalThis because `cloudflare:workers` can't be imported under Node.
// sharp is aliased to a throwing stub in the Worker bundle (see wrangler.jsonc),
// so the dynamic import below is never a native-module load on Workers.
//
// Callers must treat a null return as "no thumbnail" and carry on — the gallery
// falls back to the full-size image.

export async function makeThumbnail(buffer, { width, quality = 72 }) {
  const images = globalThis.__CF_IMAGES__;

  if (images) {
    const res = await images
      .input(new Blob([buffer]).stream())
      .transform({ width })
      .output({ format: 'image/webp', quality })
      .response();
    if (!res.ok) throw new Error(`Images binding returned HTTP ${res.status}`);
    return new Uint8Array(await res.arrayBuffer());
  }

  const { default: sharp } = await import('sharp');
  return sharp(buffer).resize({ width, withoutEnlargement: true }).webp({ quality }).toBuffer();
}
