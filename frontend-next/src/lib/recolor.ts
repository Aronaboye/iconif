/**
 * Recoloration des icônes 3D dans le navigateur. Les icônes sont peintes avec deux teintes de
 * marque : le vert canard (corps, #1F4E55) et le terracotta (carte, sable, touches, #D2603A).
 * Chaque pixel proche d'une de ces teintes prend la nouvelle teinte en gardant son ombrage ;
 * le crème, l'or, les billets, la peau et le métal ne bougent pas.
 * Même algorithme côté API : backend/…/export/Recolor.java (garder les deux identiques).
 */

export const TEINTE_ORIGINE = '#1F4E55';
export const ACCENT_ORIGINE = '#D2603A';

interface Source { centre: number; s: number; l: number; largeur: number; lmin: number; smin: number; }
const PRINCIPALE: Source = { centre: 187, s: 0.45, l: 0.25, largeur: 40, lmin: 0, smin: 0.12 };
const ACCENT: Source = { centre: 14, s: 0.62, l: 0.52, largeur: 15, lmin: 0.40, smin: 0.50 };

export function hexVersHsl(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return rgbVersHsl(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

function rgbVersHsl(r: number, g: number, b: number): [number, number, number] {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return [h, Math.min(1, s), l];
}

function hslVersRgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const k = Math.floor(h / 60) % 6;
  const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][k];
  return [r + m, g + m, b + m];
}

const pince = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function poids(h: number, s: number, l: number, src: Source): number {
  const dh = Math.abs(((h - src.centre + 540) % 360) - 180);
  return pince((src.largeur - dh) / (src.largeur * 0.4)) * pince((s - src.smin) / 0.1) * pince((l - src.lmin) / 0.06);
}

/** Recolore les pixels RGBA en place. */
export function recolorerPixels(px: Uint8ClampedArray, teinte: string, accent: string) {
  const cibles: [Source, [number, number, number]][] = [];
  if (teinte.toUpperCase() !== TEINTE_ORIGINE) cibles.push([PRINCIPALE, hexVersHsl(teinte)]);
  if (accent.toUpperCase() !== ACCENT_ORIGINE) cibles.push([ACCENT, hexVersHsl(accent)]);
  if (!cibles.length) return;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] === 0) continue;
    let r = px[i] / 255, g = px[i + 1] / 255, b = px[i + 2] / 255;
    const [h, s, l] = rgbVersHsl(r, g, b);
    for (const [src, [th, ts, tl]] of cibles) {
      const w = poids(h, s, l, src);
      if (w <= 0) continue;
      const nh = (th + (h - src.centre) + 360) % 360;
      const ns = pince((s * ts) / src.s);
      const nl = pince(l + (tl - src.l) * (1 - Math.abs(2 * l - 1)));
      const [nr, ng, nb] = hslVersRgb(nh, ns, nl);
      r = r * (1 - w) + nr * w; g = g * (1 - w) + ng * w; b = b * (1 - w) + nb * w;
    }
    px[i] = r * 255; px[i + 1] = g * 255; px[i + 2] = b * 255;
  }
}

const cache = new Map<string, Promise<string>>();

/** URL d'objet de l'image recolorée (mise en cache par image et couleurs). */
export function imageRecoloree(src: string, teinte: string, accent: string): Promise<string> {
  if (teinte.toUpperCase() === TEINTE_ORIGINE && accent.toUpperCase() === ACCENT_ORIGINE) return Promise.resolve(src);
  const cle = `${src}|${teinte}|${accent}`;
  let p = cache.get(cle);
  if (!p) {
    p = new Promise<string>((ok, ko) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => { try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        const ctx = c.getContext('2d', { willReadFrequently: true })!;
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, c.width, c.height);
        recolorerPixels(data.data, teinte, accent);
        ctx.putImageData(data, 0, 0);
        c.toBlob(b => (b ? ok(URL.createObjectURL(b)) : ko(new Error('canvas'))), 'image/webp', 0.9);
      } catch (e) { console.error('[recolor]', e); ko(e); } };
      img.onerror = ko;
      img.src = src;
    });
    if (cache.size > 300) cache.clear();
    cache.set(cle, p);
  }
  return p;
}

/** Palettes proposées (teinte principale, accent), sans nom de banque. */
export const PALETTES: { nom: string; teinte: string; accent: string }[] = [
  { nom: 'Origine', teinte: TEINTE_ORIGINE, accent: ACCENT_ORIGINE },
  { nom: 'Bleu et or', teinte: '#0B3D91', accent: '#F2A900' },
  { nom: 'Rouge et nuit', teinte: '#C8102E', accent: '#1F2937' },
  { nom: 'Orange et noir', teinte: '#E85D04', accent: '#1B1B1B' },
  { nom: 'Violet et jaune', teinte: '#5B2C83', accent: '#F4B400' },
  { nom: 'Vert et rouge', teinte: '#0F7B3F', accent: '#E4002B' },
  { nom: 'Ardoise et cuivre', teinte: '#334155', accent: '#B45309' },
];
