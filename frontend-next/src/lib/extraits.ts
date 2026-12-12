import { API, VARIANTE_REEL_DEFAUT, type Collection, type Style } from './api';

/** Extraits de code prêts à coller pour une icône (bloc « Intégrer » de la fiche, actions de la grille). */

export const nomPascal = (slug: string) => slug.split('-').map(m => m.charAt(0).toUpperCase() + m.slice(1)).join('');

/** Adresse absolue de l'API (API est relatif : /api, relayé par Next.js). */
export const apiAbs = () => new URL(API, typeof location !== 'undefined' ? location.origin : 'http://localhost').href.replace(/\/$/, '');

export const urlSvg = (slug: string, style: Style) => `${apiAbs()}/icones/${slug}/2d/${style}.svg`;
/** `v` : variante « Réel » (mise--vue--design, ADR-015) ; la variante par défaut garde l'adresse courte. */
export const urlWebp = (slug: string, c: Collection, v?: string) =>
  c === 'reel' && v && v !== VARIANTE_REEL_DEFAUT ? `${apiAbs()}/icones/${slug}/3d/reel/${v}.webp` : `${apiAbs()}/icones/${slug}/3d/${c}.webp`;
export const urlPng = (slug: string, c: Collection) => `${apiAbs()}/icones/${slug}/3d/${c}.png`;

/** SVG à la couleur choisie, sans commentaires ni espaces superflus. */
export const svgColore = (svg: string, couleur: string) =>
  svg.replace(/<\?xml[^>]*>\s*/g, '').replace(/<!--[\s\S]*?-->/g, '').replaceAll('currentColor', couleur).trim();

/** Une balise par ligne, enfants indentés de deux espaces : lisible dans le bloc de code. */
export function formater(svg: string): string {
  const parties = svg.replace(/>\s+</g, '><').split(/(?<=>)(?=<)/);
  if (parties.length < 3) return svg;
  return parties.map((p, i) => (i === 0 || i === parties.length - 1 ? p : '  ' + p)).join('\n');
}

/** SVG → JSX : attributs en camelCase, `class` → `className`, props transmises. */
export function jsx(svg: string): string {
  return svg
    .replace(/\s([a-z]+(?:-[a-z]+)+)=/g, (_, a: string) => ' ' + a.replace(/-([a-z])/g, (__, l: string) => l.toUpperCase()) + '=')
    .replace(/\sclass=/g, ' className=')
    .replace(/<svg\b/, '<svg {...props}');
}

const indente = (s: string, n: number) => s.split('\n').map(l => ' '.repeat(n) + l).join('\n');

export function extraitReact(slug: string, svg: string): string {
  return `export function ${nomPascal(slug)}(props) {\n  return (\n${indente(jsx(svg), 4)}\n  );\n}`;
}

export function extraitAngular(slug: string, svg: string): string {
  return `import { Component } from '@angular/core';\n\n@Component({\n  selector: 'atm-${slug}',\n  template: \`\n${indente(svg, 4)}\n  \`,\n})\nexport class ${nomPascal(slug)} {}`;
}

export const extraitImg = (src: string, alt: string, taille = 256) =>
  `<img src="${src}" alt="${alt.replaceAll('"', '&quot;')}" width="${taille}" height="${taille}">`;
