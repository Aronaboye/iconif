// 2D → SVG pour Blender (ADR-028) : chaque élément porte un id qui dit son rôle.
// l<k> : trait (devient un tube), d<k> : aplat du duotone (devient une plaque), p<k> : point plein (devient un plot).
// Usage : node scripts/svg-blender.mjs [slug ...]  ->  sources/blender/svg/<slug>.svg
import { mkdirSync, writeFileSync } from 'node:fs';
import { icones2d } from '../src/icones2d.mjs';

const sortie = 'sources/blender/svg';
mkdirSync(sortie, { recursive: true });
const slugs = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(icones2d);
const ELEMENT = /<(path|circle|rect|line|polyline|polygon|ellipse)\b([^>]*?)\/?>/g;

for (const slug of slugs) {
  const i = icones2d[slug];
  if (!i) { console.error(`inconnue : ${slug}`); continue; }
  const n = { l: 0, d: 0, p: 0 };
  const marquer = (src, role) => src.replace(ELEMENT, (_, tag, attrs) => {
    const r = role === 'l' && / class="f"/.test(attrs) ? 'p' : role;
    const propre = attrs.replace(/ class="f"/, '').replace(/\s*\/$/, '');
    const style = r === 'l' ? ' fill="none" stroke="#000" stroke-width="2"' : ' fill="#000" stroke="none"';
    return `<${tag} id="${r}${n[r]++}"${propre}${style}/>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">${marquer(i.d || '', 'd')}${marquer(i.l, 'l')}</svg>\n`;
  writeFileSync(`${sortie}/${slug}.svg`, svg);
}
console.log(`${slugs.length} SVG pour Blender -> ${sortie}`);
