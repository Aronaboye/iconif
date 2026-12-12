'use client';
import { animate, press } from 'motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Nuancier } from '@/components/Nuancier';
import { Parcours } from '@/components/Parcours';
import { Recu } from '@/components/Recu';
import { Visuel } from '@/components/Visuel';
import { Orbite } from './Orbite';
import { COLLECTIONS, FORMES, GRAISSES, ILLU_DEFAUT, PALETTES_ILLU, SCENES, sceneUrl, type Catalogue, type Icone, type Forme, type Graisse, type Style } from '@/lib/api';
import { motionOK } from '@/lib/fx';
import { ACCENT_ORIGINE, PALETTES as TOUTES, TEINTE_ORIGINE } from '@/lib/recolor';
import s from './accueil.module.css';

/** Les 12 touches du clavier de démonstration (disposition 3 × 4 d'un pavé de GAB). */
const CLAVIER = ['carte-inserer', 'code-saisir', 'clavier-cacher', 'billets-prendre', 'retrait-qr', 'ticket-prendre',
  'solde', 'langue', 'patienter', 'carte-retirer', 'retrait-code-sms', 'succes'];
/** Disposition d'un pavé de GAB : 1 à 9, puis * 0 #. */
const CHIFFRES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
const TRAITS: Graisse[] = ['fin', 'leger', 'regulier', 'gras', 'noir'];
const PALETTES = TOUTES.slice(0, 6);
const LIGNES_PRO = [
  { libelle: 'Icônes 2D, 12 styles', valeur: 'INCLUS' },
  { libelle: `3D, ${COLLECTIONS.length} collections, 1024 px`, valeur: 'INCLUS' },
  { libelle: 'Recoloration à la charte', valeur: 'INCLUS' },
  { libelle: 'BMP, GIF, écrans GAB', valeur: 'INCLUS' },
  { libelle: 'Exports', valeur: 'ILLIMITÉS' },
];
/** Icône montrée pour chaque collection (la collection Réel commence par la carte). */
const VITRINE: Partial<Record<string, string>> = { reel: 'carte-inserer' };

/** Retour visuel d'un appui au clavier physique : la touche s'allume et rebondit. */
/** Les cinq rendus présentés sous le titre ; le visuel montre le même geste à chaque fois quand c'est possible. */
const ILLU_BLEU = { ...ILLU_DEFAUT, ...(({ f, a, c }) => ({ f, a, c }))(PALETTES_ILLU.find(p => p.nom === 'Bleu et lime') ?? PALETTES_ILLU[0]) };
const TYPES: { titre: string; texte: string; href: string; plein?: boolean; visuel: ReactNode; detail: (l: Icone[]) => string }[] = [
  { titre: '2D', texte: 'Douze styles vectoriels, recolorables, libres même en usage commercial.', href: '/icones?rendu=2d',
    visuel: <Visuel slug="billets-prendre" rendu="2d" style="arrondi-gras" couleur="var(--ink)" alt="Prendre les billets, 2D" />, detail: l => `${l.length} icônes · SVG, PNG` },
  { titre: 'Illustration', texte: 'La 2D en aplats, ombre et hachures, aux couleurs de votre marque.', href: '/icones?rendu=illu', plein: true,
    visuel: <Visuel slug="billets-prendre" rendu="illu" illu={ILLU_BLEU} alt="Prendre les billets, illustration" />, detail: l => `${l.length} icônes · 6 palettes` },
  { titre: '3D', texte: 'Argile, Bloc, Satin et Verre : du chaleureux au premium, recolorés à la charte.', href: '/icones?collection=argile',
    visuel: <Visuel slug="billets-prendre" a3d collection="argile" alt="Prendre les billets, 3D Argile" />, detail: l => `${l.filter(i => i.collections.includes('argile')).length} icônes · 4 collections` },
  { titre: 'Réel', texte: 'Le vrai matériel en photo réaliste, en plusieurs mises en scène et trois positions.', href: '/icones?collection=reel',
    visuel: <Visuel slug="billets-prendre" a3d collection="reel" alt="Prendre les billets, 3D Réel" />, detail: l => `${l.filter(i => i.collections.includes('reel')).length} icônes · mises en scène` },
  { titre: 'Scènes', texte: 'Des scènes dessinées à la main autour du geste, pour l’accueil ou une campagne.', href: '/icones/billets-prendre', plein: true,
    // eslint-disable-next-line @next/next/no-img-element -- aperçu public servi par l'API
    visuel: <img src={sceneUrl('billets-prendre')} alt="Prendre les billets, scène illustrée" width={320} height={320} loading="lazy" />, detail: () => `${SCENES.length} scènes · offre Studio` },
];

function enfoncer(el?: HTMLElement) {
  if (!el) return;
  el.classList.add(s.allume);
  setTimeout(() => el.classList.remove(s.allume), 160);
  if (motionOK()) animate(el, { y: [0, 3, 0], scale: [1, 0.97, 1] }, { duration: 0.22, ease: 'easeOut' });
}

export function Accueil({ catalogue }: { catalogue: Catalogue }) {
  const { icones } = catalogue;
  const router = useRouter();
  const pave = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [teinte, setTeinte] = useState(TEINTE_ORIGINE);
  const [accent, setAccent] = useState(ACCENT_ORIGINE);
  const [forme, setForme] = useState<Forme>('arrondi');
  const [trait, setTrait] = useState(2);
  const [taille, setTaille] = useState(32);
  const [duotone, setDuotone] = useState(false);
  const [couleur, setCouleur] = useState('#0B0B0C');

  const style = `${forme}-${duotone ? 'duotone' : TRAITS[trait]}` as Style;
  const g = GRAISSES.find(x => x.id === TRAITS[trait])!;
  const graisseNom = duotone ? 'duotone' : `${g.nom.toLowerCase()} ${g.trait}`;
  const paletteNom = PALETTES.find(p => p.teinte === teinte && p.accent === accent)?.nom ?? 'personnalisée';
  const parSlug = new Map(icones.map(i => [i.slug, i]));
  const nom = (x: string) => parSlug.get(x)?.nom ?? x;
  const a3d = (x: string) => parSlug.get(x)?.collections.includes('argile') ?? false;
  const nombre = icones.length || 64;

  const appliquer = (i: number) => { setN(i); setTeinte(PALETTES[i].teinte); setAccent(PALETTES[i].accent); };
  const ouvrir = () => router.push(`/icones?${new URLSearchParams({ teinte, accent })}`);

  // les raccourcis lisent toujours les dernières valeurs
  const actions = useRef({ appliquer, suivante: () => appliquer((n + 1) % PALETTES.length), ouvrir });
  useEffect(() => { actions.current = { appliquer, suivante: () => appliquer((n + 1) % PALETTES.length), ouvrir }; });

  useEffect(() => {
    const el = pave.current;
    if (!el) return;
    const touches = Array.from(el.querySelectorAll<HTMLElement>(`.${s.touche}, .${s.fn}`));
    // ADR-012 : la touche s'enfonce et remonte sur un ressort (souris, doigt ou clavier).
    const arret = press(touches, t => {
      if (!motionOK()) return;
      animate(t, { y: 3, scale: 0.97 }, { type: 'spring', stiffness: 900, damping: 32 });
      return () => animate(t, { y: 0, scale: 1 }, { type: 'spring', stiffness: 520, damping: 14 });
    });
    // Pavé visible à l'écran : les raccourcis ne servent que quand on le voit.
    let visible = false;
    const obs = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.4 });
    obs.observe(el);
    const clavier = (e: KeyboardEvent) => {
      if (!visible || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      const actif = document.activeElement as HTMLElement | null;
      const libre = !actif || actif === document.body || el.contains(actif);
      if (!libre || actif?.matches('input, textarea, [contenteditable]')) return;
      const k = CHIFFRES.indexOf(e.key);
      if (k >= 0) { e.preventDefault(); enfoncer(touches[k]); touches[k].focus({ preventScroll: true }); return; }
      const fn = el.querySelectorAll<HTMLElement>(`.${s.fn}`);
      if (e.key === 'Escape') { e.preventDefault(); enfoncer(fn[0]); actions.current.appliquer(0); }
      else if (e.key === 'Backspace') { e.preventDefault(); enfoncer(fn[1]); actions.current.suivante(); }
      // Entrée sur une touche déjà sélectionnée ouvre l'icône (comportement du lien) ; sinon : Valider.
      else if (e.key === 'Enter' && !actif?.matches('a, button')) { e.preventDefault(); enfoncer(fn[2]); actions.current.ouvrir(); }
    };
    document.addEventListener('keydown', clavier);
    return () => { arret(); obs.disconnect(); document.removeEventListener('keydown', clavier); };
  }, []);

  return (
    <>
      {/* 1. Titre au centre, icônes en orbite autour */}
      <section className={s.hero}>
        <Orbite catalogue={catalogue}>
          <div className={s.texte}>
          <p className="etiquette">{nombre} icônes · 2D, 3D et illustration · banque, mobile, bourse, guichet</p>
          <h1>Les icônes de la finance</h1>
          <p className="chapo">Payer, virer, retirer, investir : chaque geste financier dessiné en 2D, en 3D et en illustration. Pour l’application mobile, la banque en ligne, la bourse et le guichet, à la couleur de votre marque.</p>
          <form className={s.chercher} role="search" onSubmit={e => {
            e.preventDefault();
            const q = String(new FormData(e.currentTarget).get('q') ?? '').trim();
            router.push(q ? `/icones?${new URLSearchParams({ q })}` : '/icones');
          }}>
            <label className="visuellement-cache" htmlFor="chercher-accueil">Rechercher une icône</label>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
            <input id="chercher-accueil" name="q" type="search" placeholder={`Rechercher parmi ${nombre} icônes : retrait, qr, bourse…`} autoComplete="off" />
          </form>
          <div className="actions">
            <Link href="/icones" className="btn valider">Parcourir les icônes <span className="fleche" aria-hidden="true">⏎</span></Link>
            <Link href="/tarifs" className="btn">Tarifs</Link>
          </div>
        </div>
        </Orbite>
      </section>

      {/* 2. Les types d'icônes : un même geste, cinq rendus */}
      <section className="section">
        <div className="col">
          <div className={s.entete}>
            <h2>Un geste, cinq rendus</h2>
            <p className="chapo">Chaque icône existe en 2D et en illustration ; les plus demandées aussi en 3D, en photo réaliste et en scène dessinée. Choisissez le rendu qui va avec votre écran.</p>
          </div>
          <div className={s.types}>
            {TYPES.map(t => (
              <Link key={t.titre} href={t.href} className={s.type}>
                <div className={`${s.typeVisuel} ${t.plein ? s.plein : ''}`}>{t.visuel}</div>
                <div className={s.legende}>
                  <h3>{t.titre}</h3>
                  <p className="gris">{t.texte}</p>
                  <p className={`mono ${s.compte}`}>{t.detail(icones)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Pavé de GAB (EPP) : 12 touches-icônes et les 3 touches de fonction */}
      <section className="section">
        <div className={`col ${s.grillePave}`}>
          <div className={s.texte}>
            <h2>Essayez vos couleurs</h2>
            <p className="chapo">Le pavé d’un guichet, avec nos icônes en guise de touches. Tapez un chiffre pour ouvrir une icône, Retour arrière pour changer de palette, Échap pour revenir aux couleurs d’origine.</p>
          </div>
        <div ref={pave} className={s.pave} aria-label="Pavé de démonstration. Touches 0 à 9 : choisir une icône ; Échap : couleurs d'origine ; Retour arrière : palette suivante ; Entrée : ouvrir le catalogue.">
          <div className={s.touches}>
            {CLAVIER.map((x, k) => (
              <Link key={x} className={s.touche} href={`/icones/${x}?${new URLSearchParams({ teinte, accent })}`} title={`${nom(x)} (touche ${CHIFFRES[k]})`}>
                <span className={s.chiffre} aria-hidden="true">{CHIFFRES[k]}</span>
                <Visuel className={s.toucheVisuel} slug={x} a3d={a3d(x)} rendu={a3d(x) ? '3d' : '2d'} style="arrondi-gras" teinte={teinte} accent={accent} couleur={teinte} alt={nom(x)} />
              </Link>
            ))}
          </div>
          <div className={s.fonctions}>
            <button type="button" className={`${s.fn} ${s.annuler}`} onClick={() => appliquer(0)} title="Revenir aux couleurs d'origine"><span>Annuler</span><small>couleurs d’origine</small><kbd>Échap</kbd></button>
            <button type="button" className={`${s.fn} ${s.annuler}`} onClick={() => appliquer((n + 1) % PALETTES.length)} title="Essayer la palette suivante"><span>Corriger</span><small>palette suivante</small><kbd>⌫</kbd></button>
            <button type="button" className={`${s.fn} ${s.valider}`} onClick={ouvrir} title="Ouvrir le catalogue"><span>Valider</span><small>ouvrir le catalogue</small><kbd>Entrée</kbd></button>
          </div>
          <p className={`${s.pavePied} mono`}><span className={s.pastille} style={{ background: teinte }} />{teinte}<span className={s.pastille} style={{ background: accent }} />{accent} · {paletteNom}</p>
        </div>
        </div>
      </section>

      {/* 4. Chiffres */}
      <section className={`col ${s.chiffres}`}>
        <div><p className={s.n}>{nombre}</p><p className="gris">icônes, du paiement au virement, rangées par moment du parcours client.</p></div>
        <div><p className={s.n}>12</p><p className="gris">styles 2D : deux formes, cinq graisses et un duotone.</p></div>
        <div><p className={s.n}>{COLLECTIONS.length}</p><p className="gris">collections 3D, dont une photoréaliste avec ses mises en scène.</p></div>
        <div><p className={s.n}>3</p><p className="gris">familles de formats : SVG pour les applications, PNG pour le web, BMP et GIF pour les guichets.</p></div>
      </section>

      {/* 5. L'outil 2D, comme dans le catalogue */}
      <section className="section">
        <div className="col">
          <div className={s.entete}>
            <h2>Douze styles 2D, réglables en direct</h2>
            <p className="chapo">Grille de 24, trait continu, formes arrondies ou nettes. Choisissez la graisse et la couleur : toutes les icônes suivent. Libres, y compris dans une application commerciale.</p>
          </div>
          <div className={s.outil}>
            <div className={s.barre}>
              <div className="segment" role="group" aria-label="Forme">
                {FORMES.map(f => <button key={f.id} type="button" aria-pressed={forme === f.id} onClick={() => setForme(f.id)}>{f.nom}</button>)}
              </div>
              <label className={s.curseur}>
                <span>Graisse</span>
                <input type="range" min={0} max={4} step={1} value={trait} onChange={e => setTrait(+e.target.value)} />
                <span className={`mono ${s.val}`}>{graisseNom}</span>
              </label>
              <label className={s.curseur}>
                <span>Taille</span>
                <input type="range" min={20} max={56} step={4} value={taille} onChange={e => setTaille(+e.target.value)} />
                <span className={`mono ${s.val}`}>{taille} px</span>
              </label>
              <label className={s.case}><input type="checkbox" checked={duotone} onChange={e => setDuotone(e.target.checked)} /> Duotone</label>
              <div className={s.nuancier}><Nuancier valeur={couleur} onChange={setCouleur} /></div>
            </div>
            <div className={s.grille2d}>
              {icones.map(i => (
                <Link key={i.slug} href={`/icones/${i.slug}?${new URLSearchParams({ rendu: '2d', style, couleur })}`} className={s.cellule}>
                  <span style={{ display: 'block', width: taille }}><Visuel slug={i.slug} rendu="2d" style={style} couleur={couleur} alt={i.nom} /></span>
                  <span className="mono">{i.slug}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Collections 3D */}
      <section className="section">
        <div className="col">
          <div className={s.entete}>
            <h2>Cinq collections 3D</h2>
            <p className="chapo">Le même geste, cinq traitements. Argile pour la chaleur, Bloc pour la lisibilité, Satin pour la précision, Verre pour le premium, Réel pour le vrai matériel en photo.</p>
          </div>
          <div className={s.collections}>
            {COLLECTIONS.map(c => {
              const vitrine = VITRINE[c.id] ?? 'carte-retirer';
              return (
                <Link key={c.id} className={s.collection} href={`/icones?collection=${c.id}`}>
                  <div className={s.vitrine}><Visuel slug={vitrine} a3d collection={c.id} alt={`${nom(vitrine)}, ${c.nom}`} /></div>
                  <div className={s.legende}>
                    <h3>{c.nom}</h3>
                    <p className="gris">{c.description}</p>
                    <p className={`mono ${s.compte}`}>{icones.filter(i => i.collections.includes(c.id)).length}/{nombre} icônes</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Le parcours */}
      <section className="section">
        <div className="col"><div className={`bloc lime ${s.grilleParcours}`}>
          <div className={s.texte}>
            <h2>Les écrans complets, numérotés</h2>
            <p className="chapo">Pour les banques qui gèrent un parc de guichets, Iconif produit aussi l’écran entier : tout le parcours, de l’accueil au ticket, avec le bandeau de la banque, les touches de fonction sur les bords et le numéro de chaque écran.</p>
            <Link href="/ecrans" className="btn noir">Ouvrir le générateur d’écrans</Link>
            <div className={s.palettes} role="group" aria-label="Palettes">
              {PALETTES.map((p, k) => (
                <button key={p.nom} type="button" className={s.palette} aria-pressed={p.teinte === teinte && p.accent === accent} onClick={() => appliquer(k)}>
                  <i style={{ background: p.teinte }} /><i style={{ background: p.accent }} /><span>{p.nom}</span>
                </button>
              ))}
            </div>
          </div>
          <Parcours teinte={teinte} accent={accent} />
        </div></div>
      </section>

      {/* 8. Formats et offres */}
      <section className="section">
        <div className={`col ${s.grilleFin}`}>
          <div className={s.formatsB}>
            <h2>Prêt pour chaque écran</h2>
            <p className="chapo">SVG pour l’application et le site, PNG à la taille voulue, et pour les guichets des images fixes à la taille exacte de l’écran. Iconif les produit directement.</p>
            <table className={s.formats}>
              <thead><tr><th>Format</th><th>Usage</th><th>Offre</th></tr></thead>
              <tbody>
                <tr><td>SVG</td><td>Maquettes, applications, sites</td><td>Libre</td></tr>
                <tr><td>PNG</td><td>Icône seule, fond transparent</td><td>Libre</td></tr>
                <tr><td>BMP</td><td>Écrans 800 × 600 et 1024 × 768</td><td>Pro</td></tr>
                <tr><td>GIF</td><td>Guichets plus anciens</td><td>Pro</td></tr>
                <tr><td>ZIP</td><td>Tout le parcours d’un coup</td><td>Pro</td></tr>
              </tbody>
            </table>
          </div>
          <Recu className={`bloc marine ${s.surGris}`} titre="Pro" numero="0002" prix="50 000 FCFA" periode="par an, ou 5 000 FCFA par mois" lignes={LIGNES_PRO}>
            <Link href="/tarifs" className="btn valider">Voir les trois offres <span className="fleche" aria-hidden="true">⏎</span></Link>
          </Recu>
        </div>
      </section>
    </>
  );
}
