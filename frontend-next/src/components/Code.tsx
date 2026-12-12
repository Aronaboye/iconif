'use client';
import { useEffect, useState } from 'react';
import { VARIANTE_REEL_DEFAUT, svgUrl, type Collection, type Style } from '@/lib/api';
import { extraitAngular, extraitImg, extraitReact, formater, svgColore, urlPng, urlSvg, urlWebp } from '@/lib/extraits';
import { useValeurClient } from '@/lib/client';
import s from './Code.module.css';

type Onglet = 'svg' | 'react' | 'angular' | 'html' | 'url';

/**
 * Bloc « Intégrer » : l'icône telle qu'elle est réglée, en code prêt à coller, un onglet par usage.
 * 2D : SVG, React, Angular, URL. 3D : balise <img> et URL des fichiers d'origine (la version
 * recolorée passe par l'export, soumis à l'offre — ADR-004).
 */
export function Code({ slug, nom = '', rendu = '2d', style = 'arrondi-regulier', couleur = '#1F1F1F', collection = 'argile', variante, className = '' }: {
  slug: string; nom?: string; rendu?: '2d' | '3d'; style?: Style; couleur?: string; collection?: Collection; variante?: string; className?: string;
}) {
  const onglets: { id: Onglet; nom: string }[] = rendu === '2d'
    ? [{ id: 'svg', nom: 'SVG' }, { id: 'react', nom: 'React' }, { id: 'angular', nom: 'Angular' }, { id: 'url', nom: 'URL' }]
    : [{ id: 'html', nom: 'HTML' }, { id: 'url', nom: 'URL' }];
  const [choisi, setChoisi] = useState<Onglet>('svg');
  const onglet = onglets.some(o => o.id === choisi) ? choisi : onglets[0].id;
  const [copie, setCopie] = useState(false);
  const [svg, setSvg] = useState<{ cle: string; texte: string } | null>(null);
  const cle = `${slug}|${style}`;
  const navigateur = useValeurClient(() => true, false); // les adresses absolues dépendent de l'origine du site

  useEffect(() => {
    if (rendu !== '2d') return;
    let vivant = true;
    fetch(svgUrl(slug, style)).then(r => r.text()).then(t => vivant && setSvg({ cle, texte: t })).catch(() => vivant && setSvg({ cle, texte: '' }));
    return () => { vivant = false; };
  }, [rendu, slug, style, cle]);

  let texte = '';
  if (!navigateur) texte = '';
  else if (rendu === '3d') {
    // le PNG HD d'une variante passe par l'export (ADR-004) : seule l'adresse de l'aperçu est donnée
    const hd = collection === 'reel' && variante && variante !== VARIANTE_REEL_DEFAUT ? '' : `\n${urlPng(slug, collection)}`;
    texte = onglet === 'html' ? extraitImg(urlWebp(slug, collection, variante), nom) : `${urlWebp(slug, collection, variante)}${hd}`;
  } else if (onglet === 'url') texte = urlSvg(slug, style);
  else if (svg?.cle === cle && svg.texte) {
    const colore = formater(svgColore(svg.texte, couleur));
    texte = onglet === 'react' ? extraitReact(slug, colore) : onglet === 'angular' ? extraitAngular(slug, colore) : colore;
  }

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(texte);
      setCopie(true);
      setTimeout(() => setCopie(false), 1800);
    } catch { /* copie refusée : le texte reste sélectionnable */ }
  };

  return (
    <div className={`${s.hote} ${className}`}>
      <div className={s.tete}>
        <div className={s.onglets} role="tablist" aria-label="Format du code">
          {onglets.map(o => <button key={o.id} type="button" role="tab" aria-selected={onglet === o.id} onClick={() => setChoisi(o.id)}>{o.nom}</button>)}
        </div>
        <button type="button" className={s.copier} onClick={copier} disabled={!texte}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="8" y="8" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M16 8V6H4v12h4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
          {copie ? 'Copié' : 'Copier'}
        </button>
      </div>
      <pre role="tabpanel" tabIndex={0}><code>{texte || 'Chargement…'}</code></pre>
      {rendu === '3d' && <p className={s.note}>Fichiers aux couleurs d’origine. La version à la couleur de votre banque s’obtient par l’export (offre Pro).</p>}
      <span className="visuellement-cache" aria-live="polite">{copie ? 'Code copié' : ''}</span>
    </div>
  );
}
