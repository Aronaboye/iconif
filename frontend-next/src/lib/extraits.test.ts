import { describe, expect, it } from 'vitest';
import { extraitAngular, extraitImg, extraitReact, formater, jsx, nomPascal, svgColore, urlWebp } from './extraits';

const SVG = '<?xml version="1.0"?>\n<!-- source -->\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="ico"><path d="M4 4h16"/></svg>';

describe('extraits de code', () => {
  it('nomme le composant en PascalCase', () => {
    expect(nomPascal('carte-inserer')).toBe('CarteInserer');
    expect(nomPascal('solde')).toBe('Solde');
  });

  it('colore le SVG et retire l’en-tête et les commentaires', () => {
    const s = svgColore(SVG, '#0B57D0');
    expect(s.startsWith('<svg')).toBe(true);
    expect(s).toContain('stroke="#0B57D0"');
    expect(s).not.toContain('currentColor');
    expect(s).not.toContain('<!--');
  });

  it('convertit les attributs en JSX', () => {
    const j = jsx(svgColore(SVG, '#000'));
    expect(j).toContain('strokeWidth="2"');
    expect(j).toContain('strokeLinecap="round"');
    expect(j).toContain('className="ico"');
    expect(j).toContain('<svg {...props}');
    expect(j).not.toContain('stroke-width');
  });

  it('produit un composant React et un composant Angular', () => {
    const svg = svgColore(SVG, '#000');
    expect(extraitReact('carte-inserer', svg)).toContain('export function CarteInserer(props)');
    const a = extraitAngular('carte-inserer', svg);
    expect(a).toContain("selector: 'atm-carte-inserer'");
    expect(a).toContain('export class CarteInserer {}');
  });

  it('échappe le texte alternatif de la balise img', () => {
    expect(extraitImg('/x.webp', 'Prendre « le » "ticket"')).toBe('<img src="/x.webp" alt="Prendre « le » &quot;ticket&quot;" width="256" height="256">');
  });

  it('met une balise par ligne, enfants indentés', () => {
    expect(formater('<svg a="1"><path d="M1"/><circle r="2"/></svg>')).toBe('<svg a="1">\n  <path d="M1"/>\n  <circle r="2"/>\n</svg>');
  });
});

describe('variantes Réel (ADR-015)', () => {
  it('garde l’adresse courte pour la variante par défaut', () => {
    expect(urlWebp('carte-inserer', 'reel', 'engagee--gauche--sobre')).toMatch(/\/api\/icones\/carte-inserer\/3d\/reel\.webp$/);
    expect(urlWebp('carte-inserer', 'reel', 'deux-fleches--droite--bande')).toMatch(/\/3d\/reel\/deux-fleches--droite--bande\.webp$/);
  });
});
