// ─────────────────────────────────────────────────────────────────────────────
// Compression des images téléversées — côté navigateur ET côté serveur.
// Règle produit : 1 Mo maximum par image (vérifié ici avant envoi, revérifié
// dans le Worker). Le site compresse lui-même : redimensionnement (max 1200 px)
// + WebP quand le navigateur sait l'encoder, pour garder des pages légères sur
// les téléphones d'entrée de gamme.
// ─────────────────────────────────────────────────────────────────────────────
export const MAX_IMAGE_BYTES = 1024 * 1024; // 1 Mo
export const MAX_DIMENSION = 1200;

export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

export function validateImageFile(file) {
  if (!file) return 'Choisissez une image.';
  if (!ACCEPTED_TYPES.includes(file.type)) return 'Format non pris en charge : utilisez JPG, PNG ou WebP.';
  if (file.size > MAX_IMAGE_BYTES) return 'Image trop lourde : 1 Mo maximum par image.';
  if (file.size === 0) return 'Image vide.';
  return null;
}

/** Compresse une image en WebP (repli JPEG) ne dépassant pas 1 Mo. */
export async function compressImage(file) {
  const err = validateImageFile(file);
  if (err) throw new Error(err);

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    // Certains navigateurs anciens : passer par un élément <img>
    bitmap = await new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
      img.src = url;
    });
  }

  const w = bitmap.width, h = bitmap.height;
  const scale = Math.min(1, MAX_DIMENSION / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  if (bitmap.close) bitmap.close();

  const tryEncode = (type, quality) =>
    new Promise((resolve) => canvas.toBlob((b) => resolve(b), type, quality));

  // WebP d'abord (qualité .82), repli JPEG si le navigateur ne sait pas l'encoder.
  let blob = await tryEncode('image/webp', 0.82);
  if (!blob || blob.type !== 'image/webp') blob = await tryEncode('image/jpeg', 0.85);
  if (!blob) throw new Error('Compression impossible sur cet appareil.');

  // Si malgré tout > 1 Mo (photo très détaillée), on baisse la qualité une fois.
  if (blob.size > MAX_IMAGE_BYTES) {
    const smaller = await tryEncode(blob.type === 'image/webp' ? 'image/webp' : 'image/jpeg', 0.62);
    if (smaller) blob = smaller;
  }
  if (blob.size > MAX_IMAGE_BYTES) {
    throw new Error('Image trop lourde même après compression (1 Mo maximum).');
  }
  return blob;
}

export const blobToDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
