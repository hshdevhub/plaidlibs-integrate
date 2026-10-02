import profileImg from '../assets/profile.jpg';

// Uploaded photo, then the Google/Apple account photo, then the stock image.
export const avatarSrc = (user) => user?.avatar_url || user?.oauth_avatar_url || profileImg;

// Crops the centre square of an image file and re-encodes it as a small JPEG.
// Done in the browser so the server never has to decode or resize anything —
// sharp can't run on the Workers runtime.
export async function cropAvatar(file, size = 320) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('That file could not be read as an image.'));
      el.src = url;
    });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.min(size, side);
    const ctx = canvas.getContext('2d');
    // JPEG has no alpha; paint white so transparent PNGs don't turn black.
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(
      img,
      (img.naturalWidth - side) / 2,
      (img.naturalHeight - side) / 2,
      side,
      side,
      0,
      0,
      canvas.width,
      canvas.height
    );
    return canvas.toDataURL('image/jpeg', 0.88);
  } finally {
    URL.revokeObjectURL(url);
  }
}
