'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Choix, type Option } from '@/components/Choix';
import { Nuancier } from '@/components/Nuancier';
import { API, COLLECTIONS, FORMES, GRAISSES, ILLU_DEFAUT, PALETTES_ILLU, type Catalogue, type Collection, type Forme, type Graisse, type Moi, type OptionsIllu, type Style } from '@/lib/api';
import { apiJson, connexion, useConnecte } from '@/lib/auth';
import { ECRANS, type Ecran, type Langue, type Reglages, dessiner, telecharger, versBmp, versPng, versZip } from '@/lib/ecrans';
import { ACCENT_ORIGINE } from '@/lib/recolor';
import s from './ecrans.module.css';

const OPTIONS_COLLECTIONS: Option<Collection>[] = COLLECTIONS.map(c => ({ valeur: c.id, libelle: c.nom }));
const OPTIONS_FORMES: Option<Forme>[] = FORMES.map(f => ({ valeur: f.id, libelle: f.nom }));
const OPTIONS_GRAISSES: Option<Graisse>[] = GRAISSES.filter(g => g.id !== 'duotone').map(g => ({ valeur: g.id, libelle: g.nom }));
const BANQUE = 'Couleurs de la banque';
const OPTIONS_PALETTES_ILLU: Option<string>[] = [{ valeur: BANQUE, libelle: BANQUE }, ...PALETTES_ILLU.map(p => ({ valeur: p.nom, libelle: p.nom }))];
const OPTIONS_FONDS_ILLU: Option<OptionsIllu['fond']>[] = [
  { valeur: 'plein', libelle: 'Avec fond' }, { valeur: 'cadre', libelle: 'Fond et bordure' }, { valeur: 'aucun', libelle: 'Sans fond' },
];
const OPTIONS_LARGEURS: Option<number>[] = [{ valeur: 800, libelle: '800 × 600' }, { valeur: 1024, libelle: '1024 × 768' }];
const OPTIONS_FORMATS: Option<'bmp' | 'png'>[] = [{ valeur: 'bmp', libelle: 'BMP', detail: 'guichet' }, { valeur: 'png', libelle: 'PNG' }];

/**
 * Générateur d'écrans : tout le parcours d'un GAB, à la charte de la banque, numéroté (PIC…)
 * et exporté à la taille de l'écran. Aperçu libre ; export réservé aux offres Pro et Studio (ADR-009).
 */
export function Generateur({ catalogue }: { catalogue: Catalogue }) {
  const connecte = useConnecte();
  const toile = useRef<HTMLCanvasElement>(null);
  const [courant, setCourant] = useState<Ecran>(ECRANS[0]);
  const [banque, setBanque] = useState('Votre banque');
  const [slogan, setSlogan] = useState('');
  const [couleur, setCouleur] = useState('#0B3D91');
  const [accent, setAccent] = useState('#F2A900');
  const [langue, setLangue] = useState<Langue>('fr');
  const [rendu, setRendu] = useState<'2d' | '3d' | 'illu'>('3d');
  const [paletteIllu, setPaletteIllu] = useState(BANQUE);
  const [fondIllu, setFondIllu] = useState<OptionsIllu['fond']>('plein');
  const [collection, setCollection] = useState<Collection>('argile');
  const [forme, setForme] = useState<Forme>('arrondi');
  const [graisse, setGraisse] = useState<Graisse>('gras');
  const [largeur, setLargeur] = useState(800);
  const [format, setFormat] = useState<'bmp' | 'png'>('bmp');
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const reglages: Reglages = {
    banque: banque || 'Votre banque', slogan, couleur, accent: accent || ACCENT_ORIGINE, langue, rendu, collection,
    style: `${forme}-${graisse}` as Style, largeur,
    // illustration : palette choisie, ou couleurs de la banque (fond = accent, trait fort = couleur de la banque)
    illu: (() => {
      const p = PALETTES_ILLU.find(x => x.nom === paletteIllu);
      return { ...ILLU_DEFAUT, fond: fondIllu, ...(p ? { f: p.f, a: p.a, c: p.c } : { f: (accent || ACCENT_ORIGINE).toUpperCase(), a: couleur.toUpperCase(), c: '#FFFFFF' }) };
    })(),
    dispo3d: (slug, c) => !!catalogue.icones.find(i => i.slug === slug)?.collections.includes(c),
  };
  const cle = JSON.stringify({ ...reglages, dispo3d: undefined, e: courant.id });
  const dernier = useRef(reglages);
  useEffect(() => { dernier.current = reglages; });

  // aperçu toujours en 800 px ; un réglage plus récent annule le dessin en cours
  useEffect(() => {
    let annule = false;
    const c = document.createElement('canvas');
    dessiner(c, courant, { ...dernier.current, largeur: 800 }).then(() => {
      const cible = toile.current;
      if (annule || !cible) return;
      cible.width = c.width; cible.height = c.height;
      cible.getContext('2d')!.drawImage(c, 0, 0);
    }).catch(() => {});
    return () => { annule = true; };
  }, [cle, courant]);

  const nomFichier = (e: Ecran) => `${e.id}.${format}`;

  /** L'export est réservé aux offres Pro et Studio (vérifié auprès de l'API). */
  const droitExport = async () => {
    setMessage(null);
    if (!connecte) { setMessage('Connectez-vous avec un compte Pro pour télécharger les écrans.'); return false; }
    try {
      const m = await apiJson<Moi>(`${API}/moi`);
      if (m.offre === 'LIBRE') { setMessage('L’export des écrans fait partie des offres Pro et Studio.'); return false; }
      return true;
    } catch { setMessage('Vérification de votre offre impossible. Réessayez.'); return false; }
  };
  const fichier = async (e: Ecran) => {
    const c = document.createElement('canvas');
    await dessiner(c, e, reglages);
    return { nom: nomFichier(e), blob: format === 'bmp' ? versBmp(c) : await versPng(c) };
  };
  const exporterUn = async () => {
    if (!(await droitExport())) return;
    setOccupe(true);
    const f = await fichier(courant);
    telecharger(f.blob, f.nom);
    setOccupe(false);
  };
  const exporterTout = async () => {
    if (!(await droitExport())) return;
    setOccupe(true);
    const fichiers = [];
    for (const e of ECRANS) fichiers.push(await fichier(e));
    const nom = (banque || 'banque').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    telecharger(await versZip(fichiers), `ecrans-${nom}-${largeur}x${largeur * 3 / 4}-${langue}.zip`);
    setOccupe(false);
  };

  return (
    <>
      <section className={`col ${s.entete}`}>
        <p className="etiquette">{ECRANS.length} écrans · 800 × 600 et 1024 × 768 · PNG et BMP</p>
        <h1>Écrans de guichet</h1>
        <p className="chapo">Tout le parcours d’un GAB, de l’accueil au ticket, à la charte de votre banque. Chaque écran porte son numéro et se télécharge prêt à charger dans le guichet.</p>
      </section>

      <section className={`col ${s.atelier}`}>
        <nav className={s.liste} aria-label="Écrans du parcours">
          {ECRANS.map(e => (
            <button key={e.id} type="button" aria-current={e.id === courant.id ? 'true' : undefined} onClick={() => setCourant(e)}>
              <span className={`mono ${s.id}`}>{e.id}</span><span>{e.nom}</span>
            </button>
          ))}
        </nav>

        <div className={s.apercu}>
          <div className={s.cadre}><canvas ref={toile} aria-label="Aperçu de l'écran" /></div>
          <p className={`mono ${s.legende}`}>{nomFichier(courant)} · {largeur} × {largeur * 3 / 4}</p>
        </div>

        <form className={s.reglages} onSubmit={e => e.preventDefault()}>
          <label className="champ">Nom de la banque<input value={banque} onChange={e => setBanque(e.target.value)} maxLength={40} /></label>
          <label className="champ">Signature<input value={slogan} onChange={e => setSlogan(e.target.value)} maxLength={70} placeholder="facultatif" /></label>
          <div className={s.deux}>
            <Nuancier libelle="Couleur de la banque" valeur={couleur} onChange={setCouleur} />
            <Nuancier libelle="Accent des icônes 3D" valeur={accent} onChange={setAccent} />
          </div>
          <div className={s.deux}>
            <div className={s.groupe}><span className={s.lib}>Langue</span>
              <div className={`segment ${s.segment}`} role="group" aria-label="Langue">
                <button type="button" aria-pressed={langue === 'fr'} onClick={() => setLangue('fr')}>Français</button>
                <button type="button" aria-pressed={langue === 'en'} onClick={() => setLangue('en')}>English</button>
              </div>
            </div>
            <div className={s.groupe}><span className={s.lib}>Icônes</span>
              <div className={`segment ${s.segment}`} role="group" aria-label="Rendu des icônes">
                <button type="button" aria-pressed={rendu === '3d'} onClick={() => setRendu('3d')}>3D</button>
                <button type="button" aria-pressed={rendu === '2d'} onClick={() => setRendu('2d')}>2D</button>
                <button type="button" aria-pressed={rendu === 'illu'} onClick={() => setRendu('illu')} title="Illustration" aria-label="Illustration">Illus.</button>
              </div>
            </div>
          </div>
          {rendu === 'illu'
            ? <div className={s.deux}>
                <Choix libelle="Palette" options={OPTIONS_PALETTES_ILLU} valeur={paletteIllu} onChange={setPaletteIllu} />
                <Choix libelle="Fond" options={OPTIONS_FONDS_ILLU} valeur={fondIllu} onChange={setFondIllu} />
              </div>
            : rendu === '3d'
            ? <Choix libelle="Collection" options={OPTIONS_COLLECTIONS} valeur={collection} onChange={setCollection} />
            : <div className={s.deux}>
                <Choix libelle="Forme" options={OPTIONS_FORMES} valeur={forme} onChange={setForme} />
                <Choix libelle="Graisse" options={OPTIONS_GRAISSES} valeur={graisse} onChange={setGraisse} />
              </div>}
          <hr />
          <div className={s.deux}>
            <Choix libelle="Résolution" options={OPTIONS_LARGEURS} valeur={largeur} onChange={setLargeur} />
            <Choix libelle="Format" options={OPTIONS_FORMATS} valeur={format} onChange={setFormat} />
          </div>
          <button type="button" className="btn valider" onClick={exporterUn} disabled={occupe}>Télécharger {nomFichier(courant)}</button>
          <button type="button" className="btn" onClick={exporterTout} disabled={occupe}>{occupe ? 'Préparation…' : `Tout le parcours (${ECRANS.length} écrans, ZIP)`}</button>
          {message && <p className="erreur" role="alert">{message} {!connecte && <><button type="button" className={s.lien} onClick={connexion}>Se connecter</button> · </>}<Link href="/tarifs">Voir les offres</Link></p>}
          <p className="petit gris">Aperçu libre. L’export des écrans fait partie des offres Pro et Studio. Les numéros d’écran suivent une configuration courante : votre intégrateur peut les renuméroter.</p>
        </form>
      </section>
    </>
  );
}
