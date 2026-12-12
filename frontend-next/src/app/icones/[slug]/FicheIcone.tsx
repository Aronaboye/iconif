'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Choix, type Option } from '@/components/Choix';
import { Code } from '@/components/Code';
import { EcranGab } from '@/components/EcranGab';
import { Molette } from '@/components/Molette';
import { Nuancier } from '@/components/Nuancier';
import { Visuel } from '@/components/Visuel';
import {
  COLLECTIONS, DESIGNS_REEL, FORMES, GRAISSES, ILLU_DEFAUT, PALETTES_ILLU, STYLES, VUES_REEL, ANGLES_REEL, HAUTEURS_REEL, vueDe, illuUrl, reelDe, sceneUrl, SCENES, varianteReel,
  type Collection, type DesignReel, type ExportDemande, type Forme, type Graisse, type Icone, type MiseReel, type OptionsIllu, type Rendu, type Style, type AngleReel, type HauteurReel,
} from '@/lib/api';
import { basculerFavori, useFavoris } from '@/lib/favoris';
import { exporter } from '@/lib/exporter';
import { ACCENT_ORIGINE, PALETTES, TEINTE_ORIGINE } from '@/lib/recolor';
import s from './fiche.module.css';

const HEX = /^#[0-9a-fA-F]{6}$/;
const OPTIONS_FORMES: Option<Forme>[] = FORMES.map(f => ({ valeur: f.id, libelle: f.nom }));
const OPTIONS_GRAISSES: Option<Graisse>[] = GRAISSES.map(g => ({ valeur: g.id, libelle: g.nom, detail: g.trait ? `trait ${g.trait}` : undefined }));
const OPTIONS_DESIGNS: Option<DesignReel>[] = DESIGNS_REEL.filter(d => d.pre).map(d => ({ valeur: d.id, libelle: d.nom }));
const DESIGNS_SUR_DEMANDE = DESIGNS_REEL.filter(d => !d.pre).map(d => d.nom).join(', ');
const OPTIONS_GABARITS: Option<ExportDemande['gabarit']>[] = [
  { valeur: 'icone', libelle: 'Icône seule' },
  { valeur: '800x600', libelle: 'Écran 800 × 600', detail: 'Pro' },
  { valeur: '1024x768', libelle: 'Écran 1024 × 768', detail: 'Pro' },
];
const OPTIONS_TRAITS: Option<OptionsIllu['trait']>[] = [{ valeur: 'fin', libelle: 'Fin' }, { valeur: 'moyen', libelle: 'Moyen' }, { valeur: 'epais', libelle: 'Épais' }];
const OPTIONS_FONDS: Option<OptionsIllu['fond']>[] = [
  { valeur: 'plein', libelle: 'Fond plein' }, { valeur: 'cadre', libelle: 'Fond et bordure' }, { valeur: 'aucun', libelle: 'Sans fond' },
];
/** Options d'illustration lues dans l'URL (f, a, c sans « # »), sinon valeurs par défaut. */
function illuDeUrl(q: URLSearchParams): OptionsIllu {
  const hex = (k: 'f' | 'a' | 'c') => (/^[0-9a-fA-F]{6}$/.test(q.get(k) ?? '') ? '#' + q.get(k)!.toUpperCase() : ILLU_DEFAUT[k]);
  const oui = (k: 'ombre' | 'decor' | 'hachures') => (q.get(k) === null ? ILLU_DEFAUT[k] : q.get(k) !== 'false');
  const trait = q.get('trait'), fond = q.get('fond');
  return {
    f: hex('f'), a: hex('a'), c: hex('c'),
    trait: OPTIONS_TRAITS.some(o => o.valeur === trait) ? trait as OptionsIllu['trait'] : ILLU_DEFAUT.trait,
    fond: OPTIONS_FONDS.some(o => o.valeur === fond) ? fond as OptionsIllu['fond'] : ILLU_DEFAUT.fond,
    ombre: oui('ombre'), decor: oui('decor'), hachures: oui('hachures'),
  };
}
const CRANS_3 = VUES_REEL.map(v => ({ valeur: v.id as AngleReel, libelle: v.nom, long: v.long }));
const CRANS_5 = ANGLES_REEL.map(v => ({ valeur: v.id as AngleReel, libelle: v.nom, long: v.long }));
const VUE_URL = /^(gauche-fort|gauche|face|droite|droite-fort)(?:-(bas|haut))?$/;
const styleDe = (f: string, g: string) => `${f}-${g}` as Style;
const lu = <T extends string>(v: string | null, liste: readonly { id: T }[], defaut: T) => (liste.some(x => x.id === v) ? v as T : defaut);

/** Page d'une icône : mise en situation sur un écran de GAB, couleurs ou mise en scène, export prêt pour le guichet. */
export function FicheIcone({ icone: i, famille, voisins, proches }: { icone: Icone; famille: string; voisins: Icone[]; proches: Icone[] }) {
  // réglages transmis par le catalogue ou l'accueil (paramètres d'URL)
  const q = useSearchParams();
  const qHex = (k: string, d: string) => (HEX.test(q.get(k) ?? '') ? q.get(k)!.toUpperCase() : d);
  const qCol = q.get('collection');
  const [collection, setCollection] = useState<Collection>(
    qCol && i.collections.includes(qCol as Collection) ? qCol as Collection : i.collections[0] ?? 'argile');
  const [rendu, setRendu] = useState<Rendu>(q.get('rendu') === 'illu' ? 'illu' : q.get('rendu') === '2d' || !i.collections.length ? '2d' : '3d');
  const [illu, setIllu] = useState<OptionsIllu>(() => illuDeUrl(q));
  const regler = (o: Partial<OptionsIllu>) => setIllu(v => ({ ...v, ...o }));
  const [style, setStyle] = useState<Style>(lu(q.get('style'), STYLES, 'arrondi-gras'));
  const [couleur, setCouleur] = useState(qHex('couleur', '#1F4E55'));
  const [teinte, setTeinte] = useState(qHex('teinte', TEINTE_ORIGINE));
  const [accent, setAccent] = useState(qHex('accent', ACCENT_ORIGINE));
  // collection « Réel » (ADR-015) : mise en scène, vue (molette), design de carte pré-rendu
  const favori = useFavoris().includes(i.slug);
  const reelIcone = reelDe(i.slug);
  const [mise, setMise] = useState<MiseReel>(lu(q.get('mise'), reelIcone.mises, 'engagee'));
  // perspective (ADR-031) : angle (molette) et hauteur ; fine (5 × 3) pour la mise par défaut et la carte Sobre, sinon 3 angles
  const vueUrl = VUE_URL.exec(q.get('vue') ?? '');
  const [angle, setAngle] = useState<AngleReel>((vueUrl?.[1] as AngleReel) ?? 'gauche');
  const [hauteur, setHauteur] = useState<HauteurReel>((vueUrl?.[2] as HauteurReel) ?? '');
  const [designChoisi, setDesign] = useState<DesignReel>(lu(q.get('design'), DESIGNS_REEL.filter(d => d.pre), 'sobre'));
  const design: DesignReel = reelIcone.carte ? designChoisi : 'sobre';
  const fine = (m: MiseReel) => m === 'engagee' && design === 'sobre';
  const angle3: AngleReel = angle.startsWith('gauche') ? 'gauche' : angle.startsWith('droite') ? 'droite' : 'face';
  const vueDeMise = (m: MiseReel) => (fine(m) ? vueDe(angle, hauteur) : angle3);
  const vue = vueDeMise(mise);
  const [gabarit, setGabarit] = useState<ExportDemande['gabarit']>('icone');
  const [format, setFormat] = useState<ExportDemande['format']>('png');
  const [taille, setTaille] = useState(256);
  const [avecFond, setAvecFond] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [copie, setCopie] = useState(false);

  const dispo = (c: Collection) => i.collections.includes(c);
  const reel = rendu === '3d' && collection === 'reel';
  const variante = collection === 'reel' ? varianteReel(mise, vue, design) : undefined;
  const forme = style.split('-')[0] as Forme, graisse = style.split('-')[1] as Graisse;
  const optionsCollections: Option<Collection>[] = COLLECTIONS.filter(c => dispo(c.id)).map(c => ({ valeur: c.id, libelle: c.nom }));
  const optionsFormats: Option<ExportDemande['format']>[] = [
    ...(rendu !== '3d' && gabarit === 'icone' ? [{ valeur: 'svg' as const, libelle: 'SVG' }] : []),
    { valeur: 'png', libelle: 'PNG' }, { valeur: 'bmp', libelle: 'BMP', detail: 'Pro' }, { valeur: 'gif', libelle: 'GIF', detail: 'Pro' },
  ];
  const tailles = gabarit === 'icone' ? [64, 128, 192, 256, 384, 512, 1024] : [160, 200, 240, 280, 320, 400, 480];
  const formatOk = optionsFormats.some(o => o.valeur === format) ? format : 'png';
  const tailleOk = tailles.includes(taille) ? taille : gabarit === 'icone' ? 256 : 320;
  const params = rendu === 'illu' ? 'rendu=illu&' + illuUrl('x', illu).split('?')[1] : new URLSearchParams(rendu === '3d'
    ? { rendu: '3d', teinte, accent, collection, ...(collection === 'reel' ? { mise, vue, design } : {}) }
    : { rendu: '2d', style, couleur }).toString();

  const telechargerScene = async (format: 'svg' | 'png') => {
    setEnvoi(true);
    setErreur(await exporter({ slugs: [i.slug], rendu: 'scene', style, couleur, fond: null, taille: 1024, format, gabarit: 'icone' }));
    setEnvoi(false);
  };

  const lancerExport = async () => {
    setEnvoi(true);
    setErreur(null);
    const fondNecessaire = avecFond || gabarit !== 'icone' || formatOk !== 'png';
    setErreur(await exporter({
      slugs: [i.slug], rendu, style, couleur, fond: fondNecessaire ? '#FFFFFF' : null, taille: tailleOk, format: formatOk, gabarit,
      teinte, accent, collection, variante, illu: rendu === 'illu' ? illu : undefined,
    }));
    setEnvoi(false);
  };
  const [nomCopie, setNomCopie] = useState(false);
  const copierNom = async () => {
    try { await navigator.clipboard.writeText(i.slug); setNomCopie(true); setTimeout(() => setNomCopie(false), 1600); } catch { setErreur('Copie refusée par le navigateur.'); }
  };
  const copierSvg = async () => {
    try {
      const svg = rendu === 'illu' ? await (await fetch(illuUrl(i.slug, illu))).text()
        : (await (await fetch(`/api/icones/${i.slug}/2d/${style}.svg`)).text()).replaceAll('currentColor', couleur);
      await navigator.clipboard.writeText(svg);
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    } catch { setErreur('Copie refusée par le navigateur.'); }
  };

  const en3d = dispo(collection) && rendu === '3d';
  return (
    <>
      <section className={s.tete}>
        <div className={`col ${s.haut}`}>
          <Link href="/icones" className={s.retour}>← Toutes les icônes</Link>
          <div className={s.grilleTete}>
            <div className={s.titres}>
              <p className="etiquette">{famille} · priorité {i.priorite}</p>
              <h1>{i.nom}</h1>
              <p className="chapo">« {i.consigne} »</p>
              <div className={s.ligneSlug}>
                <button type="button" className={s.slug} onClick={copierNom} title="Copier le nom">{nomCopie ? 'Nom copié' : i.slug}</button>
                <button type="button" className={s.favori} aria-pressed={favori} onClick={() => basculerFavori(i.slug)}>
                  {favori ? '★ Dans vos favoris' : '☆ Favori'}
                </button>
              </div>
              {!!i.motsCles?.length && (
                <ul className={s.motsCles} aria-label="Mots-clés">
                  {i.motsCles.map(m => <li key={m}><Link href={`/icones?q=${encodeURIComponent(m)}`}>{m}</Link></li>)}
                </ul>
              )}
              {reel && <div className={s.molette}>
                <Molette crans={fine(mise) ? CRANS_5 : CRANS_3} valeur={fine(mise) ? angle : angle3} onChange={setAngle} libelle="Perspective" />
                <div className={s.hauteur}>
                  <span className="petit">Hauteur de vue</span>
                  <div className="segment" role="group" aria-label="Hauteur de vue">
                    {HAUTEURS_REEL.map(h => (
                      <button key={h.id || 'normale'} type="button" aria-pressed={(fine(mise) ? hauteur : '') === h.id} disabled={!fine(mise)} onClick={() => setHauteur(h.id)}>{h.nom}</button>
                    ))}
                  </div>
                  {!fine(mise) && <span className="petit gris">Perspective fine : mise « {reelIcone.mises[0].nom} »{reelIcone.carte ? ', carte Sobre' : ''}.</span>}
                </div>
              </div>}
            </div>
            <div>
              <EcranGab slug={i.slug} a3d={dispo(collection)} collection={collection} variante={variante} message={i.consigne}
                rendu={rendu === 'illu' ? 'illu' : en3d ? '3d' : '2d'} illu={illu} style={style} banque={rendu === '3d' ? teinte : rendu === 'illu' ? illu.a : couleur} accent={accent} />
            </div>
          </div>
        </div>
      </section>

      <section className={`col ${s.corps}`}>
        <div className={s.gauche}>
          {reel && <>
            <h3>Mise en scène</h3>
            <p className="petit gris">Changez d’image : chaque mise en scène montre l’action autrement. La position se règle avec la molette.</p>
            <div className={s.mises}>
              {reelIcone.mises.map(m => (
                <button key={m.id} type="button" className={`${s.version} ${mise === m.id ? s.choisie : ''}`} aria-pressed={mise === m.id} onClick={() => setMise(m.id)}>
                  <Visuel slug={i.slug} a3d collection="reel" variante={varianteReel(m.id, vueDeMise(m.id), design)} alt="" />
                  <span>{m.nom}</span>
                </button>
              ))}
            </div>
          </>}
          <h3 className={reel ? s.espace : ''}>Collections 3D</h3>
          <div className={s.apercus}>
            {COLLECTIONS.map(c => (
              <button key={c.id} type="button" className={`${s.version} ${rendu === '3d' && collection === c.id ? s.choisie : ''}`} disabled={!dispo(c.id)}
                onClick={() => { setRendu('3d'); setCollection(c.id); }}>
                {dispo(c.id) ? <Visuel slug={i.slug} a3d collection={c.id} teinte={teinte} accent={accent} alt={`${i.nom}, ${c.nom}`} />
                  : <span className={s.videC}>À venir</span>}
                <span>{c.nom}</span>
              </button>
            ))}
          </div>
          <h3 className={s.espace}>Illustration</h3>
          <div className={s.apercus}>
            {PALETTES_ILLU.map(p => {
              const o = { ...illu, f: p.f, a: p.a, c: p.c };
              const choisie = rendu === 'illu' && illu.f === p.f && illu.a === p.a && illu.c === p.c;
              return (
                <button key={p.nom} type="button" className={`${s.version} ${choisie ? s.choisie : ''}`} aria-pressed={choisie}
                  onClick={() => { setRendu('illu'); regler({ f: p.f, a: p.a, c: p.c }); }}>
                  <Visuel slug={i.slug} rendu="illu" illu={o} alt={`${i.nom}, illustration ${p.nom}`} />
                  <span>{p.nom}</span>
                </button>
              );
            })}
          </div>
          {(SCENES as readonly string[]).includes(i.slug) && <>
            <h3 className={s.espace}>Scène illustrée <span className="etiquette">Studio</span></h3>
            <div className={s.scene}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sceneUrl(i.slug)} width={320} height={320} alt={`${i.nom}, scène illustrée dessinée à la main`} />
              <div>
                <p className="petit gris">Une scène dessinée à la main autour du geste, pour une page d’accueil, un écran d’aide ou une campagne. Réservée à l’offre Studio, en SVG ou en PNG jusqu’à 1024 px.</p>
                <div className={s.boutonsScene}>
                  <button type="button" className="btn primaire" disabled={envoi} onClick={() => telechargerScene('svg')}>SVG</button>
                  <button type="button" className="btn" disabled={envoi} onClick={() => telechargerScene('png')}>PNG 1024 px</button>
                </div>
              </div>
            </div>
          </>}
          <h3 className={s.espace}>Styles 2D</h3>
          <div className={s.matrice2d}>
            {FORMES.map(f => [
              <span key={f.id} className={s.formeL}>{f.nom}</span>,
              ...GRAISSES.map(g => (
                <button key={f.id + g.id} type="button" className={`${s.version} ${s.d2} ${rendu === '2d' && style === styleDe(f.id, g.id) ? s.choisie : ''}`}
                  onClick={() => { setRendu('2d'); setStyle(styleDe(f.id, g.id)); }} title={`${f.nom} ${g.nom}`}>
                  <Visuel slug={i.slug} rendu="2d" style={styleDe(f.id, g.id)} couleur={couleur} alt={`${f.nom} ${g.nom}`} />
                  <span>{g.nom}</span>
                </button>
              )),
            ])}
          </div>
          {rendu !== 'illu' && <>
            <h3 className={s.espace}>Intégrer dans votre code</h3>
            <Code className={s.code} slug={i.slug} nom={i.nom} rendu={en3d ? '3d' : '2d'} style={style} couleur={couleur} collection={collection} variante={variante} />
          </>}
          <h3 className={s.espace}>Dans la même famille</h3>
          <div className={s.voisins}>
            {voisins.map(v => (
              <Link key={v.slug} href={`/icones/${v.slug}?${params}`} className={s.voisin}>
                <Visuel className={s.voisinVisuel} slug={v.slug} a3d={v.collections.includes(collection)} collection={collection} rendu={rendu}
                  style={style} couleur={couleur} teinte={teinte} accent={accent} illu={illu} alt={v.nom} />
                <span>{v.nom}</span>
              </Link>
            ))}
          </div>
          {proches.length > 0 && <>
            <h3 className={s.espace}>Dans d’autres familles</h3>
            <div className={s.voisins}>
              {proches.map(v => (
                <Link key={v.slug} href={`/icones/${v.slug}?${params}`} className={s.voisin}>
                  <Visuel className={s.voisinVisuel} slug={v.slug} a3d={v.collections.includes(collection)} collection={collection} rendu={rendu}
                    style={style} couleur={couleur} teinte={teinte} accent={accent} illu={illu} alt={v.nom} />
                  <span>{v.nom}</span>
                </Link>
              ))}
            </div>
          </>}
        </div>

        <form className={s.export} onSubmit={e => { e.preventDefault(); lancerExport(); }}>
          <h3>{reel ? 'Réglages et export' : 'Couleurs et export'}</h3>
          <div className="segment" role="group" aria-label="Rendu">
            <button type="button" aria-pressed={rendu === '3d'} disabled={!i.collections.length} onClick={() => setRendu('3d')}>3D</button>
            <button type="button" aria-pressed={rendu === '2d'} onClick={() => setRendu('2d')}>2D</button>
            <button type="button" aria-pressed={rendu === 'illu'} onClick={() => setRendu('illu')}>Illustration</button>
          </div>
          {rendu === 'illu' ? <>
            <div className={s.palettes} role="group" aria-label="Palettes d’illustration">
              {PALETTES_ILLU.map(p => (
                <button key={p.nom} type="button" className={s.palette} aria-pressed={p.f === illu.f && p.a === illu.a && p.c === illu.c} aria-label={p.nom} title={p.nom}
                  onClick={() => regler({ f: p.f, a: p.a, c: p.c })}>
                  <i style={{ background: p.f }} /><i style={{ background: p.a }} /><i style={{ background: p.c }} />
                </button>
              ))}
            </div>
            <div className={s.deux}>
              <Nuancier libelle="Fond" valeur={illu.f} onChange={f => regler({ f })} />
              <Nuancier libelle="Couleur forte" valeur={illu.a} onChange={a => regler({ a })} />
            </div>
            <div className={s.deux}>
              <Nuancier libelle="Couleur claire" valeur={illu.c} onChange={c => regler({ c })} />
              <Choix libelle="Trait" options={OPTIONS_TRAITS} valeur={illu.trait} onChange={trait => regler({ trait })} />
            </div>
            <Choix libelle="Fond et bordure" options={OPTIONS_FONDS} valeur={illu.fond} onChange={fond => regler({ fond })} />
            <div className={s.cases}>
              <label className={s.case}><input type="checkbox" checked={illu.ombre} onChange={e => regler({ ombre: e.target.checked })} /> Ombre portée</label>
              <label className={s.case}><input type="checkbox" checked={illu.decor} onChange={e => regler({ decor: e.target.checked })} /> Éclats et éclairs</label>
              <label className={s.case}><input type="checkbox" checked={illu.hachures} onChange={e => regler({ hachures: e.target.checked })} /> Hachures</label>
            </div>
          </> : rendu === '3d' ? <>
            <Choix libelle="Collection" options={optionsCollections} valeur={collection} onChange={setCollection} />
            {collection === 'reel' ? <>
              {reelIcone.carte && <Choix libelle="Design de la carte" options={OPTIONS_DESIGNS} valeur={design} onChange={setDesign} />}
              <p className="petit gris">Matières d’origine, sans recoloration.{reelIcone.carte && <> Autres designs ({DESIGNS_SUR_DEMANDE}) sur demande avec l’offre Studio. <Link href="/studio">En savoir plus</Link></>}</p>
            </> : <>
              <div className={s.palettes} role="group" aria-label="Palettes">
                {PALETTES.map(p => (
                  <button key={p.nom} type="button" className={s.palette} aria-pressed={p.teinte === teinte && p.accent === accent} aria-label={p.nom} title={p.nom}
                    onClick={() => { setTeinte(p.teinte); setAccent(p.accent); }}>
                    <i style={{ background: p.teinte }} /><i style={{ background: p.accent }} />
                  </button>
                ))}
              </div>
              <div className={s.deux}>
                <Nuancier libelle="Teinte principale" valeur={teinte} onChange={setTeinte} />
                <Nuancier libelle="Accent" valeur={accent} onChange={setAccent} />
              </div>
            </>}
          </> : <>
            <div className={s.deux}>
              <Choix libelle="Forme" options={OPTIONS_FORMES} valeur={forme} onChange={f => setStyle(styleDe(f, graisse))} />
              <Choix libelle="Graisse" options={OPTIONS_GRAISSES} valeur={graisse} onChange={g => setStyle(styleDe(forme, g))} />
            </div>
            <div className={s.deux}><Nuancier libelle="Couleur du trait" valeur={couleur} onChange={setCouleur} /></div>
          </>}
          <hr />
          <Choix libelle="Gabarit" options={OPTIONS_GABARITS} valeur={gabarit} onChange={setGabarit} versLeHaut />
          <div className={s.deux}>
            <Choix libelle="Format" options={optionsFormats} valeur={formatOk} onChange={setFormat} versLeHaut />
            <Choix libelle="Taille" options={tailles.map(t => ({ valeur: t, libelle: `${t} px` }))} valeur={tailleOk} onChange={setTaille} versLeHaut />
          </div>
          <label className={s.case}>
            <input type="checkbox" checked={avecFond} onChange={e => setAvecFond(e.target.checked)} disabled={formatOk !== 'png' || gabarit !== 'icone'} /> Fond blanc (sinon transparent)
          </label>
          <button className="btn accent" type="submit" disabled={envoi}>
            {envoi ? 'Préparation…' : <>Télécharger <span className="fleche" aria-hidden="true">↓</span></>}
          </button>
          {rendu !== '3d' && <button className="btn" type="button" onClick={copierSvg}>{copie ? 'SVG copié' : 'Copier le SVG'}</button>}
          {erreur && <p className="erreur" role="alert">{erreur} <Link href="/tarifs">Voir les offres</Link></p>}
          <p className="petit gris">Libre : 2D et illustration en SVG et PNG. Pro et Studio : 3D, BMP, GIF et écrans complets.</p>
        </form>
      </section>
    </>
  );
}
