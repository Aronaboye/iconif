'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useFavoris } from '@/lib/favoris';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Choix, type Option } from '@/components/Choix';
import { Nuancier } from '@/components/Nuancier';
import { Visuel } from '@/components/Visuel';
import { COLLECTIONS, ILLU_DEFAUT, PALETTES_ILLU, STYLES, illuUrl, svgUrl, type Catalogue, type Collection, type Icone, type OptionsIllu, type Rendu, type Style } from '@/lib/api';
import { exporter } from '@/lib/exporter';
import { svgColore, urlWebp } from '@/lib/extraits';
import { chercher } from '@/lib/recherche';
import { ACCENT_ORIGINE, PALETTES, TEINTE_ORIGINE } from '@/lib/recolor';
import s from './icones.module.css';

const OPTIONS_COLLECTIONS: Option<Collection>[] = COLLECTIONS.map(c => ({ valeur: c.id, libelle: c.nom }));
const OPTIONS_STYLES: Option<Style>[] = STYLES.map(x => ({ valeur: x.id, libelle: x.nom }));
const OPTIONS_PALETTES: Option<string>[] = [...PALETTES.map(p => ({ valeur: p.nom, libelle: p.nom })), { valeur: 'perso', libelle: 'Personnalisée' }];
const OPTIONS_PALETTES_ILLU: Option<string>[] = PALETTES_ILLU.map(p => ({ valeur: p.nom, libelle: p.nom }));
const OPTIONS_FONDS_ILLU: Option<OptionsIllu['fond']>[] = [
  { valeur: 'plein', libelle: 'Avec fond' }, { valeur: 'cadre', libelle: 'Fond et bordure' }, { valeur: 'aucun', libelle: 'Sans fond' },
];

/** Catalogue : recherche, familles, rendu 3D (recoloré), 2D (style et couleur) ou illustration (palette), sur toute la grille. */
const FAVORIS = '__favoris';

export function GrilleIcones({ catalogue }: { catalogue: Catalogue }) {
  const { familles, icones } = catalogue;
  const recherche = useSearchParams();
  const qCollection = recherche.get('collection');
  const qFavoris = recherche.get('favoris') === '1';
  const favoris = useFavoris();
  const [q, setQ] = useState(() => recherche.get('q') ?? '');
  const [famille, setFamille] = useState<string | null>(() => qFavoris ? FAVORIS : familles.some(f => f.id === recherche.get('famille')) ? recherche.get('famille') : null);
  // lien « Favoris » de la barre du haut suivi alors qu'on est déjà sur le catalogue
  const [qFavorisVu, setQFavorisVu] = useState(qFavoris);
  if (qFavoris !== qFavorisVu) { setQFavorisVu(qFavoris); if (qFavoris) setFamille(FAVORIS); }
  const qRendu = recherche.get('rendu');
  const [rendu, setRendu] = useState<Rendu>(qRendu === '2d' || qRendu === 'illu' ? qRendu : '3d');
  const [illu, setIllu] = useState<OptionsIllu>(ILLU_DEFAUT);
  const [style, setStyle] = useState<Style>(() => STYLES.some(x => x.id === recherche.get('style')) ? recherche.get('style') as Style : 'arrondi-regulier');
  const [collection, setCollection] = useState<Collection>(COLLECTIONS.some(c => c.id === qCollection) ? qCollection as Collection : 'argile');
  const [couleur, setCouleur] = useState(() => /^#[0-9A-Fa-f]{6}$/.test(recherche.get('couleur') ?? '') ? recherche.get('couleur')! : '#1F4E55');
  // taille des vignettes (comme le curseur « Size » de Lucide), gardée dans l'URL
  const [taille, setTaille] = useState(() => Math.min(260, Math.max(112, Number(recherche.get('taille')) || 168)));
  const [aide, setAide] = useState(false);
  const champ = useRef<HTMLInputElement>(null);
  const [teinte, setTeinte] = useState(TEINTE_ORIGINE);
  const [accent, setAccent] = useState(ACCENT_ORIGINE);
  const [envoi, setEnvoi] = useState<string | null>(null);
  const [toast, setToast] = useState<{ texte: string; offres?: boolean } | null>(null);
  const minuteur = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(minuteur.current), []);
  // familles : défilement horizontal avec flèches, visibles seulement s'il reste de quoi défiler
  const bande = useRef<HTMLDivElement>(null);
  const [bords, setBords] = useState({ gauche: false, droite: false });
  const mesurer = () => {
    const b = bande.current;
    if (b) setBords({ gauche: b.scrollLeft > 4, droite: b.scrollLeft + b.clientWidth < b.scrollWidth - 4 });
  };
  useEffect(() => {
    const b = bande.current;
    if (!b) return;
    const ro = new ResizeObserver(() => {
      setBords({ gauche: b.scrollLeft > 4, droite: b.scrollLeft + b.clientWidth < b.scrollWidth - 4 });
    });
    ro.observe(b);
    return () => ro.disconnect();
  }, []);
  const defiler = (sens: 1 | -1) => bande.current?.scrollBy({ left: sens * bande.current.clientWidth * 0.7, behavior: 'smooth' });

  const palette = PALETTES.find(p => p.teinte === teinte && p.accent === accent)?.nom ?? 'perso';
  const nomCollection = COLLECTIONS.find(c => c.id === collection)?.nom ?? '';
  const dispo = (i: Icone) => i.collections.includes(collection);
  const paletteIllu = PALETTES_ILLU.find(p => p.f === illu.f && p.a === illu.a && p.c === illu.c)?.nom ?? PALETTES_ILLU[0].nom;
  const params = rendu === 'illu' ? 'rendu=illu&' + illuUrl('x', illu).split('?')[1]
    : new URLSearchParams(rendu === '3d' ? { rendu, teinte, accent, collection } : { rendu, style, couleur }).toString();
  const nomsFamilles = useMemo(() => Object.fromEntries(familles.map(f => [f.id, f.nom])), [familles]);
  const trouvees = useMemo(() => chercher(icones, q, nomsFamilles), [icones, q, nomsFamilles]);
  const liste = useMemo(() => trouvees.filter(t => !famille || (famille === FAVORIS ? favoris.includes(t.icone.slug) : t.icone.famille === famille)),
    [trouvees, famille, favoris]);
  // familles : compte des icônes qui répondent à la recherche en cours
  const parFamille = useMemo(() => trouvees.reduce<Record<string, number>>((n, t) => ({ ...n, [t.icone.famille]: (n[t.icone.famille] ?? 0) + 1 }), {}), [trouvees]);

  // l'URL suit la recherche et les réglages : un lien partagé rouvre le même catalogue (ADR-030)
  useEffect(() => {
    const u = new URLSearchParams();
    if (q.trim()) u.set('q', q.trim());
    if (famille === FAVORIS) u.set('favoris', '1'); else if (famille) u.set('famille', famille);
    if (rendu !== '3d') u.set('rendu', rendu);
    if (rendu === '3d' && collection !== 'argile') u.set('collection', collection);
    if (rendu === '2d' && style !== 'arrondi-regulier') u.set('style', style);
    if (rendu === '2d' && couleur !== '#1F4E55') u.set('couleur', couleur);
    if (taille !== 168) u.set('taille', String(taille));
    const cible = `${location.pathname}${u.size ? `?${u}` : ''}`;
    if (cible !== `${location.pathname}${location.search}`) history.replaceState(history.state, '', cible);
  }, [q, famille, rendu, collection, style, couleur, taille]);

  // raccourcis clavier (repris de Lucide) : « / » ou Ctrl+K pour chercher, « ? » pour l'aide, Échap pour vider
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      const saisie = e.target instanceof HTMLElement && (e.target.closest('input, textarea, select, [contenteditable]') !== null);
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !saisie)) {
        e.preventDefault();
        champ.current?.focus();
        champ.current?.select();
      } else if (e.key === '?' && !saisie) {
        e.preventDefault();
        setAide(a => !a);
      } else if (e.key === 'Escape') {
        setAide(false);
        if (e.target === champ.current) setQ('');
      }
    };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, []);

  const dire = (texte: string, offres = false) => {
    clearTimeout(minuteur.current);
    setToast({ texte, offres });
    minuteur.current = setTimeout(() => setToast(null), offres ? 6000 : 2200);
  };
  const choisirPalette = (nom: string) => {
    const p = PALETTES.find(x => x.nom === nom);
    if (p) { setTeinte(p.teinte); setAccent(p.accent); }
  };
  const copierSvg = async (i: Icone) => {
    try {
      const svg = rendu === 'illu' ? await (await fetch(illuUrl(i.slug, illu))).text() : svgColore(await (await fetch(svgUrl(i.slug, style))).text(), couleur);
      await navigator.clipboard.writeText(svg);
      dire(`SVG de « ${i.nom} » copié`);
    } catch { dire('Copie impossible. Ouvrez l’icône pour récupérer le code.'); }
  };
  const copierNom = async (i: Icone) => {
    try { await navigator.clipboard.writeText(i.slug); dire(`Nom « ${i.slug} » copié`); } catch { dire('Copie refusée par le navigateur.'); }
  };
  /** Maj+clic : copie le SVG (2D, illustration) ou le lien (3D) ; Alt+clic : copie le nom. Le clic simple ouvre l'icône. */
  const clicCarte = (e: React.MouseEvent, i: Icone) => {
    if (e.shiftKey) { e.preventDefault(); if (rendu === '3d') { if (dispo(i)) copierLien(i); } else copierSvg(i); }
    else if (e.altKey) { e.preventDefault(); copierNom(i); }
  };
  const copierLien = async (i: Icone) => {
    try {
      await navigator.clipboard.writeText(urlWebp(i.slug, collection));
      dire('Lien copié (couleurs d’origine)');
    } catch { dire('Copie refusée par le navigateur.'); }
  };
  /** Passe par l'export de l'API : c'est elle qui applique les droits de l'offre (ADR-004). */
  const telecharger = async (i: Icone) => {
    setEnvoi(i.slug);
    const erreur = await exporter({
      slugs: [i.slug], rendu, style, couleur, fond: null, taille: 256, format: 'png', gabarit: 'icone', teinte, accent, collection, illu: rendu === 'illu' ? illu : undefined,
    });
    setEnvoi(null);
    if (erreur) dire(erreur, true);
  };

  return (
    <>
      <section className={`col ${s.entete}`}>
        <p className="etiquette">Catalogue</p>
        <h1>Icônes</h1>
        <p className="chapo">{icones.length} icônes pour les applications bancaires, le mobile money, la banque en ligne, la bourse et les guichets, rangées par moment du parcours. Réglez les couleurs ici, ouvrez une icône pour la voir en situation et l’exporter.</p>
      </section>

      <div className={s.barre}>
        <div className={`col ${s.reglages}`}>
          <label className={s.recherche}>
            <span className="visuellement-cache">Rechercher</span>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            <input ref={champ} type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={`Rechercher parmi ${icones.length} icônes : cash, pin, qr…`} autoComplete="off" />
            <kbd className={s.raccourci} aria-hidden="true">/</kbd>
          </label>
          <div className="segment" role="group" aria-label="Rendu">
            <button type="button" aria-pressed={rendu === '3d'} onClick={() => setRendu('3d')}>3D</button>
            <button type="button" aria-pressed={rendu === '2d'} onClick={() => setRendu('2d')}>2D</button>
            <button type="button" aria-pressed={rendu === 'illu'} onClick={() => setRendu('illu')}>Illustration</button>
          </div>
          {rendu === 'illu' ? <>
            <Choix className={s.paletteChoix} options={OPTIONS_PALETTES_ILLU} valeur={paletteIllu}
              onChange={nom => { const p = PALETTES_ILLU.find(x => x.nom === nom)!; setIllu(v => ({ ...v, f: p.f, a: p.a, c: p.c })); }} />
            <Nuancier valeur={illu.f} onChange={f => setIllu(v => ({ ...v, f }))} />
            <Nuancier valeur={illu.a} onChange={a => setIllu(v => ({ ...v, a }))} />
            <Nuancier valeur={illu.c} onChange={c => setIllu(v => ({ ...v, c }))} />
            <Choix className={s.fondChoix} options={OPTIONS_FONDS_ILLU} valeur={illu.fond} onChange={fond => setIllu(v => ({ ...v, fond }))} />
          </> : rendu === '3d' ? <>
            <Choix className={s.collectionChoix} options={OPTIONS_COLLECTIONS} valeur={collection} onChange={setCollection} />
            {collection !== 'reel' && <>
              <Choix className={s.paletteChoix} options={OPTIONS_PALETTES} valeur={palette} onChange={choisirPalette} />
              <Nuancier valeur={teinte} onChange={setTeinte} />
              <Nuancier valeur={accent} onChange={setAccent} />
            </>}
          </> : <>
            <Choix className={s.styleChoix} options={OPTIONS_STYLES} valeur={style} onChange={setStyle} />
            <Nuancier valeur={couleur} onChange={setCouleur} />
          </>}
          <label className={s.taille} title="Taille des vignettes">
            <span className="visuellement-cache">Taille des vignettes</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" /><rect x="13" y="13" width="7" height="7" /></svg>
            <input type="range" min={112} max={260} step={4} value={taille} onChange={e => setTaille(Number(e.target.value))} aria-valuetext={`${taille} pixels`} />
          </label>
          <button type="button" className={s.aideBouton} onClick={() => setAide(true)} aria-label="Raccourcis clavier" title="Raccourcis clavier (?)">?</button>
        </div>
        <div className={`col ${s.defile}`}>
          <button type="button" className={`${s.fleche} ${s.gauche}`} onClick={() => defiler(-1)} hidden={!bords.gauche} aria-label="Familles précédentes">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <div ref={bande} onScroll={mesurer} className={`filtres ${s.familles}`} role="group" aria-label="Familles">
            <button className="filtre" aria-pressed={!famille} onClick={() => setFamille(null)}>Toutes <span className={s.compte}>{trouvees.length}</span></button>
            <button className="filtre" aria-pressed={famille === FAVORIS} onClick={() => setFamille(FAVORIS)}>★ Favoris <span className={s.compte}>{favoris.length}</span></button>
            {familles.map(f => (
              <button key={f.id} className="filtre" aria-pressed={famille === f.id} onClick={() => setFamille(f.id)}>
                {f.nom} <span className={s.compte}>{parFamille[f.id] ?? 0}</span>
              </button>
            ))}
          </div>
          <button type="button" className={`${s.fleche} ${s.droite}`} onClick={() => defiler(1)} hidden={!bords.droite} aria-label="Familles suivantes">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>

      <section className="col">
        {!icones.length ? <p className={`gris ${s.etat}`}>Le catalogue ne répond pas. Réessayez dans un instant.</p>
          : !liste.length && <p className={`gris ${s.etat}`}>{famille === FAVORIS && !q ? 'Aucun favori pour l’instant : ouvrez une icône et ajoutez-la avec « ☆ Favori ».' : `Aucune icône pour « ${q} ».`}</p>}
        {q.trim() && liste.length > 0 && <p className={`gris ${s.resultat}`} role="status">{liste.length} icône{liste.length > 1 ? 's' : ''} pour « {q.trim()} »</p>}
        <div className={s.grille} style={{ ['--case' as string]: `${taille}px` }}>
          {liste.map(({ icone: i, via }, n) => (
            <div key={i.slug} className={s.carte} style={{ ['--d' as string]: `${(n % 12) * 30}ms` }}>
              <Link className={s.lien} href={`/icones/${i.slug}?${params}`} onClick={e => clicCarte(e, i)}>
                <div className={`${s.scene} ${rendu === 'illu' ? s.illu : rendu === '2d' || !dispo(i) ? s.d2 : ''}`}>
                  <Visuel className={s.visuel} slug={i.slug} a3d={dispo(i)} rendu={rendu} style={rendu === '3d' ? 'arrondi-duotone' : style} collection={collection}
                    couleur={rendu === '3d' ? teinte : couleur} teinte={teinte} accent={accent} illu={illu} alt={i.nom} />
                  {rendu === '3d' && !dispo(i) && <span className={s.bientot}>{nomCollection} à venir</span>}
                </div>
                <span className={s.nom}>{i.nom}</span>
                {via && <span className={s.via}>mot-clé « {via} »</span>}
              </Link>
              <div className={s.actions}>
                {rendu !== '3d' ? (
                  <button type="button" onClick={() => copierSvg(i)} aria-label={`Copier le SVG de « ${i.nom} »`} title="Copier le SVG">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" /><path d="M16 8V6H4v12h4" /></svg>
                  </button>
                ) : dispo(i) && (
                  <button type="button" onClick={() => copierLien(i)} aria-label={`Copier le lien de « ${i.nom} »`} title="Copier le lien (couleurs d’origine)">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
                  </button>
                )}
                {(rendu !== '3d' || dispo(i)) && (
                  <button type="button" onClick={() => telecharger(i)} disabled={envoi === i.slug} aria-label={`Télécharger « ${i.nom} » en PNG`} title="Télécharger en PNG 256 px">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14" /></svg>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {aide && (
        <div className={s.voile} onClick={() => setAide(false)}>
          <div className={s.aide} role="dialog" aria-modal="true" aria-labelledby="titre-aide" onClick={e => e.stopPropagation()}>
            <h2 id="titre-aide">Raccourcis clavier</h2>
            <dl>
              <dt><kbd>/</kbd> ou <kbd>Ctrl</kbd> <kbd>K</kbd></dt><dd>Chercher une icône</dd>
              <dt><kbd>Échap</kbd></dt><dd>Vider la recherche, fermer cette aide</dd>
              <dt><kbd>Maj</kbd> + clic</dt><dd>Copier le SVG (2D, illustration) ou le lien (3D)</dd>
              <dt><kbd>Alt</kbd> + clic</dt><dd>Copier le nom de l’icône</dd>
              <dt><kbd>?</kbd></dt><dd>Afficher ces raccourcis</dd>
            </dl>
            <button type="button" className="btn" onClick={() => setAide(false)} autoFocus>Fermer</button>
          </div>
        </div>
      )}
      {toast && <p className="toast" role="status">{toast.texte} {toast.offres && <Link href="/tarifs">Voir les offres</Link>}</p>}
    </>
  );
}
