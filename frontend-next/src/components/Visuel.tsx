'use client';
import { useEffect, useState } from 'react';
import { illuUrl, masque, webpUrl, type Collection, type OptionsIllu, type Rendu, type Style } from '@/lib/api';
import { ACCENT_ORIGINE, TEINTE_ORIGINE, imageRecoloree } from '@/lib/recolor';
import s from './Visuel.module.css';

/**
 * Une icône à l'écran. 3D : image, recolorée dans le navigateur si une teinte ou un accent est
 * donné (sauf collection « Réel », matières d'origine). 2D : masque SVG rempli à la couleur voulue.
 */
export function Visuel({ slug, a3d = false, rendu = '3d', style = 'arrondi-regulier', collection = 'argile', variante, couleur = '#1F4E55',
  teinte = TEINTE_ORIGINE, accent = ACCENT_ORIGINE, illu, alt = '', eager = false, className = '' }: {
  slug: string; a3d?: boolean; rendu?: Rendu; illu?: OptionsIllu; style?: Style; collection?: Collection; variante?: string; couleur?: string;
  teinte?: string; accent?: string; alt?: string; eager?: boolean; className?: string;
}) {
  const en3d = rendu === '3d' && a3d;
  const brut = webpUrl(slug, collection, variante);
  const origine = collection === 'reel' || (teinte.toUpperCase() === TEINTE_ORIGINE && accent.toUpperCase() === ACCENT_ORIGINE);
  const [recolore, setRecolore] = useState<{ cle: string; url: string } | null>(null);
  const cle = `${brut}|${teinte}|${accent}`;

  useEffect(() => {
    if (!en3d || origine) return;
    let vivant = true;
    imageRecoloree(brut, teinte, accent).then(u => vivant && setRecolore({ cle, url: u })).catch(() => vivant && setRecolore({ cle, url: brut }));
    return () => { vivant = false; };
  }, [en3d, origine, brut, teinte, accent, cle]);

  // eslint-disable-next-line @next/next/no-img-element -- SVG produit par l'API aux options demandées
  if (rendu === 'illu') return <img className={`${s.img} ${className}`} src={illuUrl(slug, illu)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" width={200} height={200} />;
  if (!en3d) return <span className={`ico2d ${className}`} role="img" aria-label={alt} style={{ ['--m' as string]: masque(slug, style), color: couleur }} />;
  const pret = origine || recolore?.cle === cle;
  const src = origine ? brut : recolore?.url ?? brut;
  // eslint-disable-next-line @next/next/no-img-element -- images servies par l'API, déjà au bon format (WebP 512)
  return <img className={`${s.img} ${pret ? '' : s.attente} ${className}`} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" width={512} height={512} />;
}
