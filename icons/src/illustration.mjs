// Style « illustration » (ADR-021) : chaque icône 2D redessinée en petite illustration, sur une toile 200 × 200.
// Le tracé 2D devient des tubes colorés cernés de noir, l'aplat du duotone devient une surface claire hachurée,
// avec une ombre portée dure, un fond coloré et des éclats.
//
// Le fichier « maître » (dist/illu/<slug>.svg) contient des jetons que l'API remplace selon les options
// (même règle en Java : sn.atmstudio.export.Illustration) :
//   __F__ fond, __A__ couleur forte, __C__ couleur claire ;
//   __T__ trait en px de la toile, __TD__ / __TG__ traits dans la grille 24 (surface / cerne des tubes), __TC__ cadre ;
//   sections retirables <!--fond-->…<!--/fond-->, cadre, ombre, decor, hach.
import { icones2d } from './icones2d.mjs';

const K = '#111';
const ECHELLE = 6;                  // grille 24 → toile 200 : 2 → 40, 22 → 160
const POSE = 'translate(28 28) scale(6)';
const TUBE = 1.3;                   // largeur des tubes colorés, en unités de la grille

const PLEINS = /<(rect|circle|path) class="f"[^>]*\/>/g;

function eclat(x, y, r) {
  const q = `Q${x} ${y}`;
  return `<path d="M${x} ${y - r}${q} ${x + r} ${y}${q} ${x} ${y + r}${q} ${x - r} ${y}${q} ${x} ${y - r}Z" fill="#fff" stroke="${K}" stroke-width="__T__" stroke-linejoin="round"/>`;
}
function eclair(x, y, e) {
  const p = [[0, 0], [-9, 17], [-1, 17], [-7, 33], [12, 10], [3, 10], [9, 0]];
  const d = 'M' + p.map(([a, b]) => `${(x + a * e).toFixed(1)} ${(y + b * e).toFixed(1)}`).join(' L') + 'Z';
  return `<path d="${d}" fill="__C__" stroke="${K}" stroke-width="__T__" stroke-linejoin="round"/>`;
}

/** Décor propre à chaque icône (positions tirées du slug), toujours dans les coins, hors du dessin. */
function decor(slug) {
  let h = 0;
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const coins = [[24, 26], [176, 24], [178, 176], [22, 174]];
  const k = h % 4;
  const [ex, ey] = coins[k];
  const autres = coins.filter((_, n) => n !== k);
  const eclats = autres.map(([x, y], n) => eclat(x + ((h >> (n * 3)) % 7) - 3, y + ((h >> (n * 3 + 2)) % 7) - 3, n === 0 ? 9 : n === 1 ? 7 : 5)).join('');
  return eclair(ex - 4, ey - 14, 0.8) + eclats;
}

export function maitreIllu(slug) {
  const i = icones2d[slug];
  const pleins = (i.l.match(PLEINS) ?? []).map(e => e.replace(' class="f"', '')).join('');
  const traits = i.l.replace(PLEINS, '');
  const surface = i.d || '';
  const silhouette = `<g fill="${K}" stroke="${K}" stroke-width="__TD__">${surface}${pleins}</g><g fill="none" stroke="${K}" stroke-width="__TG__">${traits}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">` +
    `<defs><pattern id="hach" width=".8" height=".8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V.8" stroke="${K}" stroke-width=".16"/></pattern>` +
    (surface ? `<clipPath id="surf">${surface}</clipPath>` : '') + `</defs>` +
    `<!--fond--><rect width="200" height="200" fill="__F__"/><!--/fond-->` +
    `<!--decor-->${decor(slug)}<!--/decor-->` +
    `<!--ombre--><g transform="translate(5 5)"><g transform="${POSE}" stroke-linecap="round" stroke-linejoin="round">${silhouette}</g></g><!--/ombre-->` +
    `<g transform="${POSE}" stroke-linecap="round" stroke-linejoin="round">` +
    (surface ? `<g fill="__C__" stroke="${K}" stroke-width="__TD__">${surface}</g>` +
      `<!--hach--><g clip-path="url(#surf)"><rect x="13.5" y="0" width="11" height="24" fill="url(#hach)"/></g><!--/hach-->` : '') +
    `<g fill="none" stroke="${K}" stroke-width="__TG__">${traits}</g>` +
    `<g fill="none" stroke="__A__" stroke-width="${TUBE}">${traits}</g>` +
    (pleins ? `<g fill="__A__" stroke="${K}" stroke-width="__TD__">${pleins}</g>` : '') +
    `</g>` +
    `<!--cadre--><rect x="__T__" y="__T__" width="__CW__" height="__CW__" fill="none" stroke="${K}" stroke-width="__TC__"/><!--/cadre-->` +
    `</svg>`;
}

// ---- options (copie conforme côté API : Illustration.java)
export const TRAITS_ILLU = { fin: 1.5, moyen: 2.2, epais: 3.2 };
export const DEFAUT_ILLU = { f: '#7F78FF', a: '#3D2FD1', c: '#C9C4FF', trait: 'moyen', fond: 'plein', ombre: true, decor: true, hachures: true };
const ROND = n => String(Math.round(n * 1000) / 1000);

export function rendreIllu(maitre, o = {}) {
  o = { ...DEFAUT_ILLU, ...o };
  const t = TRAITS_ILLU[o.trait];
  let s = maitre;
  const retirer = nom => { s = s.replace(new RegExp(`<!--${nom}-->[\\s\\S]*?<!--/${nom}-->`, 'g'), ''); };
  if (o.fond === 'aucun') retirer('fond');
  if (o.fond !== 'cadre') retirer('cadre');
  if (!o.ombre) retirer('ombre');
  if (!o.decor) retirer('decor');
  if (!o.hachures) retirer('hach');
  return s.replaceAll('__F__', o.f).replaceAll('__A__', o.a).replaceAll('__C__', o.c)
    .replaceAll('__TD__', ROND(t / ECHELLE)).replaceAll('__TG__', ROND(TUBE + 2 * t / ECHELLE))
    .replaceAll('__TC__', ROND(2 * t)).replaceAll('__CW__', ROND(200 - 2 * t)).replaceAll('__T__', ROND(t));
}
