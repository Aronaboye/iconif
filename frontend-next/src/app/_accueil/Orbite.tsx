'use client';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Visuel } from '@/components/Visuel';
import { ILLU_DEFAUT, PALETTES_ILLU, sceneUrl, type Catalogue, type Collection, type OptionsIllu } from '@/lib/api';
import s from './orbite.module.css';

/** Une vignette en orbite : une icône dans un de ses rendus (3D, Réel, illustration, 2D, scène Studio). */
type Vignette = { slug: string; type: 'argile' | 'reel' | 'collection' | 'illu' | '2d' | 'scene'; collection?: Collection; variante?: string; palette?: string; taille: number };

const VIGNETTES: Vignette[] = [
  { slug: 'carte-inserer', type: 'reel', variante: 'engagee--gauche--sobre', taille: 128 },
  { slug: 'bourse-hausse', type: 'illu', palette: 'Vert et or', taille: 96 },
  { slug: 'billets-prendre', type: 'argile', taille: 112 },
  { slug: 'solde', type: 'scene', taille: 120 },
  { slug: 'face-id', type: '2d', taille: 84 },
  { slug: 'code-saisir', type: 'reel', variante: 'fente-lumineuse--droite--sobre', taille: 116 },
  { slug: 'paiement-qr', type: 'illu', palette: 'Bleu banque', taille: 100 },
  { slug: 'carte-retirer', type: 'collection', collection: 'verre', taille: 108 },
  { slug: 'notification', type: 'illu', palette: 'Bleu et lime', taille: 88 },
  { slug: 'carte-inserer', type: 'scene', taille: 124 },
  { slug: 'retrait-qr', type: 'argile', taille: 104 },
  { slug: 'dividende', type: '2d', taille: 80 },
  { slug: 'billets-prendre', type: 'reel', variante: 'engagee--droite--sobre', taille: 120 },
  { slug: 'envoi-argent', type: 'illu', palette: 'Corail', taille: 92 },
  { slug: 'carte-retirer', type: 'collection', collection: 'satin', taille: 100 },
  { slug: 'depot-billets', type: 'argile', taille: 108 },
];

const LIBELLE = { argile: '3D Argile', reel: '3D Réel', collection: '3D', illu: 'Illustration', '2d': '2D', scene: 'Scène · Studio' } as const;

function contenu(v: Vignette, nom: string): ReactNode {
  const alt = `${nom}, ${LIBELLE[v.type]}`;
  if (v.type === 'scene') {
    // eslint-disable-next-line @next/next/no-img-element -- aperçu public servi par l'API
    return <img src={sceneUrl(v.slug)} alt={alt} width={320} height={320} loading="eager" />;
  }
  if (v.type === 'illu') {
    const p = PALETTES_ILLU.find(x => x.nom === v.palette) ?? PALETTES_ILLU[0];
    const o: OptionsIllu = { ...ILLU_DEFAUT, f: p.f, a: p.a, c: p.c };
    return <Visuel slug={v.slug} rendu="illu" illu={o} alt={alt} eager />;
  }
  if (v.type === '2d') return <Visuel slug={v.slug} rendu="2d" style="arrondi-gras" couleur="var(--ink)" alt={alt} />;
  const collection: Collection = v.type === 'reel' ? 'reel' : v.collection ?? 'argile';
  return <Visuel slug={v.slug} a3d collection={collection} variante={v.variante} alt={alt} eager />;
}

/**
 * Titre de la page d'accueil entouré d'icônes en orbite lente (direction ADR-017, mouvement ADR-012) :
 * la rotation est une seule propriété CSS animée ; elle s'arrête au survol, si les animations sont
 * coupées ou si le système demande moins de mouvement.
 */
export function Orbite({ catalogue, children }: { catalogue: Catalogue; children: ReactNode }) {
  const parSlug = new Map(catalogue.icones.map(i => [i.slug, i]));
  // une vignette dont la 3D n'existe pas (encore) passe en 2D, pour ne jamais montrer de case vide
  const vignettes = VIGNETTES.filter(v => parSlug.has(v.slug)).map(v => {
    const cols = parSlug.get(v.slug)!.collections;
    const c: Collection | null = v.type === 'reel' ? 'reel' : v.type === 'argile' ? 'argile' : v.type === 'collection' ? v.collection ?? 'argile' : null;
    return c && !cols.includes(c) ? { ...v, type: '2d' as const } : v;
  });
  const n = vignettes.length;
  const lien = (v: Vignette) => v.type === 'illu' ? `/icones/${v.slug}?rendu=illu` : v.type === '2d' ? `/icones/${v.slug}?rendu=2d`
    : v.type === 'scene' ? `/icones/${v.slug}` : `/icones/${v.slug}?collection=${v.type === 'reel' ? 'reel' : v.collection ?? 'argile'}`;
  const classe = (v: Vignette) => s[v.type === '2d' ? 'plat' : v.type === 'scene' ? 'studio' : v.type];
  return (
    <div className={s.scene}>
      <div className={s.orbite} aria-label="Quelques icônes d'Iconif, dans leurs différents rendus">
        {vignettes.map((v, k) => {
          const nom = parSlug.get(v.slug)?.nom ?? v.slug;
          const style = { '--a': `${(360 / n) * k}deg`, '--t': `${v.taille}px`, '--i': k } as CSSProperties;
          return (
            <Link key={`${v.slug}-${v.type}-${k}`} href={lien(v)} className={`${s.vignette} ${classe(v)}`} style={style}>
              <span className={s.cadre}>{contenu(v, nom)}</span>
              <span className={s.etiquette}>{nom} · {LIBELLE[v.type]}</span>
            </Link>
          );
        })}
      </div>
      <div className={s.centre}>{children}</div>
      {/* mobile : pas de place pour une ellipse autour du texte ; bande qui défile sous le titre (deux copies pour boucler) */}
      <div className={s.bande} aria-hidden="true">
        <div className={s.piste}>
          {[...vignettes, ...vignettes].map((v, k) => (
            <Link key={`b-${k}`} href={lien(v)} tabIndex={-1} className={`${s.petite} ${classe(v)}`}>
              <span className={s.cadre}>{contenu(v, parSlug.get(v.slug)?.nom ?? v.slug)}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
