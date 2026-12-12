'use client';
import Link from 'next/link';
import { useState } from 'react';
import { API } from '@/lib/api';
import { apiJson } from '@/lib/auth';
import { PALIERS, SPONSORS, fcfa, palierDe } from '@/lib/soutien';
import s from './soutenir.module.css';

type Rythme = 'mois' | 'unique';
type Moyen = 'Wave' | 'Orange Money';

/** Page « Soutenir » (ADR-032), sur le modèle de lucide.dev/sponsor : montant, palier, avantages, puis demande à l'équipe. */
export function Soutenir({ nombre }: { nombre: number }) {
  const [rythme, setRythme] = useState<Rythme>('mois');
  const [montant, setMontant] = useState(PALIERS[1].montant);
  const [autre, setAutre] = useState('');
  const [moyen, setMoyen] = useState<Moyen | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const valeur = autre ? Math.max(0, Math.round(Number(autre.replace(/\D/g, '')) || 0)) : montant;
  const palier = rythme === 'mois' ? palierDe(valeur) : null;
  const resume = `${fcfa(valeur)}${rythme === 'mois' ? ' / mois' : ', une fois'}${palier ? ` · ${palier.nom}` : ''}`;

  const envoyer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setEnvoi(true);
    setErreur(null);
    try {
      await apiJson(`${API}/demandes`, {
        method: 'POST',
        body: JSON.stringify({
          nom: f.nom, organisation: f.organisation?.trim() || 'Particulier', email: f.email, telephone: f.telephone,
          besoin: `Soutien : ${resume}, par ${moyen}.${f.mot ? ` Message : ${f.mot}` : ''}`,
        }),
      });
      setEnvoye(true);
    } catch (x) { setErreur((x as Error).message); }
    setEnvoi(false);
  };

  return (
    <>
      {/* 1. Titre, chiffres, cœur sur la grille */}
      <section className={`col ${s.hero}`}>
        <div className={s.texte}>
          <h1>Soutenir <span className={s.marque}>Iconif</span></h1>
          <p className="chapo">Iconif est dessiné et tenu à jour par une petite équipe. Votre soutien paie de nouvelles icônes, de nouveaux rendus et les heures qui gardent la bibliothèque juste et à jour.</p>
          <div className="actions">
            <a href="#choisir" className="btn valider">Devenir sponsor</a>
            <a href="#sponsors" className="btn">Voir les sponsors</a>
          </div>
          <dl className={s.chiffres}>
            <div><dt>Icônes</dt><dd>{nombre}</dd></div>
            <div><dt>Rendus</dt><dd>5</dd></div>
            <div><dt>Styles 2D</dt><dd>12</dd></div>
            <div><dt>Sponsors</dt><dd>{SPONSORS.length}</dd></div>
          </dl>
        </div>
        <svg className={s.coeur} viewBox="0 0 400 300" aria-hidden="true">
          <defs>
            <pattern id="iso" width="20" height="11.5" patternUnits="userSpaceOnUse" patternTransform="skewX(-30)">
              <path d="M0 0H20M0 0V11.5" stroke="currentColor" strokeWidth=".6" fill="none" />
            </pattern>
            <clipPath id="losange"><path d="M200 20L390 150L200 280L10 150Z" /></clipPath>
          </defs>
          <rect width="400" height="300" fill="url(#iso)" clipPath="url(#losange)" opacity=".5" />
          <g transform="translate(200 158) scale(1.15 .8)">
            <path d="M0 70C-70 20 -96 -24 -70 -58C-48 -86 -14 -76 0 -48C14 -76 48 -86 70 -58C96 -24 70 20 0 70Z" transform="translate(10 10)" fill="var(--ink)" />
            <path d="M0 70C-70 20 -96 -24 -70 -58C-48 -86 -14 -76 0 -48C14 -76 48 -86 70 -58C96 -24 70 20 0 70Z" fill="var(--bloc-lime)" stroke="var(--primaire)" strokeWidth="16" strokeLinejoin="round" />
          </g>
        </svg>
      </section>

      {/* 2. Choisir son soutien */}
      <section id="choisir" className={s.bande}>
        <div className="col">
          <h2>Choisissez votre soutien</h2>
          <p className={`chapo ${s.intro}`}>Un montant chaque mois ou une seule fois. Chaque montant mensuel correspond à un palier, avec ses avantages. Les icônes 2D restent libres dans tous les cas.</p>
          <div className={s.choix}>
            <div className={s.panneau}>
              <div className="segment" role="group" aria-label="Rythme">
                <button type="button" aria-pressed={rythme === 'mois'} onClick={() => setRythme('mois')}>Chaque mois</button>
                <button type="button" aria-pressed={rythme === 'unique'} onClick={() => setRythme('unique')}>Une fois</button>
              </div>
              <div className={s.montants} role="radiogroup" aria-label="Montant">
                {PALIERS.map(p => (
                  <button key={p.id} type="button" role="radio" aria-checked={!autre && montant === p.montant} className={s.montant}
                    onClick={() => { setMontant(p.montant); setAutre(''); }}>
                    <span className="mono">{fcfa(p.montant)}</span>
                    {rythme === 'mois' && <small>{p.nom}</small>}
                  </button>
                ))}
                <label className={`${s.montant} ${autre ? s.actif : ''}`}>
                  <small>Autre montant (FCFA)</small>
                  <input inputMode="numeric" value={autre} onChange={e => setAutre(e.target.value.replace(/[^\d ]/g, ''))} placeholder="Autre" />
                </label>
              </div>
              <div className={s.resume}>
                <div>
                  <p className={s.titreResume}>{resume}</p>
                  <p className="gris petit">{palier ? palier.avantages.join(' · ') : rythme === 'unique' ? 'Un merci de toute l’équipe, et votre nom sur la page si vous le souhaitez.' : 'Choisissez au moins 2 000 FCFA par mois pour un palier.'}</p>
                </div>
                <div className={s.moyens}>
                  <button type="button" className="btn valider" disabled={valeur < 500} onClick={() => setMoyen('Wave')}>Wave</button>
                  <button type="button" className="btn" disabled={valeur < 500} onClick={() => setMoyen('Orange Money')}>Orange Money</button>
                </div>
              </div>
              {moyen && !envoye && (
                <form className={s.form} onSubmit={envoyer}>
                  <p className="petit">Laissez vos coordonnées : nous vous envoyons le lien de paiement {moyen} pour <strong>{resume}</strong>.</p>
                  <div className={s.ligne}>
                    <label className="champ">Nom<input name="nom" required autoComplete="name" /></label>
                    <label className="champ">Entreprise (facultatif)<input name="organisation" autoComplete="organization" /></label>
                  </div>
                  <div className={s.ligne}>
                    <label className="champ">E-mail<input type="email" name="email" required autoComplete="email" /></label>
                    <label className="champ">Téléphone {moyen}<input type="tel" name="telephone" autoComplete="tel" /></label>
                  </div>
                  <label className="champ">Un mot (facultatif)<textarea name="mot" rows={2} /></label>
                  <div className="actions">
                    <button className="btn valider" type="submit" disabled={envoi}>{envoi ? 'Envoi…' : 'Recevoir le lien de paiement'}</button>
                    <button className="btn" type="button" onClick={() => setMoyen(null)}>Annuler</button>
                  </div>
                  {erreur && <p className="erreur" role="alert">{erreur}</p>}
                </form>
              )}
              {envoye && <p className="ok" role="status">Merci ! Votre demande est bien arrivée : nous vous écrivons avec le lien de paiement {moyen}.</p>}
            </div>
            <aside className={s.avantages}>
              <p className="etiquette">Vos avantages</p>
              <h3>{palier?.nom ?? (rythme === 'unique' ? 'Don ponctuel' : 'Aucun palier')}</h3>
              <p className="gris petit">{palier ? `À partir de ${fcfa(palier.montant)} / mois` : rythme === 'unique' ? 'Une seule fois, sans engagement' : 'Dès 2 000 FCFA / mois'}</p>
              <ul className={s.coches}>
                {(palier?.avantages ?? (rythme === 'unique' ? ['Votre nom sur la page Soutenir, si vous le souhaitez'] : [])).map(a => <li key={a}>{a}</li>)}
              </ul>
              <a href="#paliers" className={s.lienPaliers}>Comparer les paliers</a>
            </aside>
          </div>
        </div>
      </section>

      {/* 3. Paliers */}
      <section id="paliers" className="col section">
        <h2>Les paliers</h2>
        <p className={`chapo ${s.intro}`}>Deux paliers pour les particuliers, trois pour les entreprises. Chaque palier ajoute une place visible, et les avantages s’additionnent.</p>
        <div className={s.paliers}>
          {PALIERS.map(p => (
            <article key={p.id} className={s.palier}>
              <h3>{p.nom}</h3>
              <p className={s.prix}><span className="mono">{fcfa(p.montant)}</span> <span className="gris">/ mois</span></p>
              <ul className={s.coches}>{p.avantages.map(a => <li key={a}>{a}</li>)}</ul>
              <button type="button" className="btn" onClick={() => { setRythme('mois'); setMontant(p.montant); setAutre(''); document.getElementById('choisir')?.scrollIntoView(); }}>
                Choisir {p.nom}
              </button>
            </article>
          ))}
        </div>
        <div className={s.partenaire}>
          <div>
            <h3>Partenaire ? Parlons-en.</h3>
            <p className="gris">Une banque, un opérateur de mobile money ou un intégrateur de guichets : un seul partenaire à la fois, un montant sur mesure, une place « Avec le soutien de » et un échange régulier sur la feuille de route.</p>
          </div>
          <Link href="/studio" className="btn">Nous écrire</Link>
        </div>
        <p className={`gris petit ${s.regle}`}>Un sponsor n’achète ni l’ajout d’une icône ni son dessin : chaque icône suit les mêmes règles de dessin, sans marque réelle. Le paiement se fait par Wave ou Orange Money, sur le lien que nous vous envoyons.</p>
      </section>

      {/* 4. Sponsors */}
      <section id="sponsors" className="col section">
        <h2>Nos sponsors</h2>
        {SPONSORS.length ? (
          <ul className={s.logos}>{SPONSORS.map(x => <li key={x.nom}>{x.lien ? <a href={x.lien} rel="noopener">{x.nom}</a> : x.nom} <span className="gris petit">{x.palier}</span></li>)}</ul>
        ) : (
          <p className={s.vide}>Personne encore : le premier nom sur cette page sera peut-être le vôtre. <a href="#choisir">Devenir sponsor</a></p>
        )}
      </section>
    </>
  );
}
