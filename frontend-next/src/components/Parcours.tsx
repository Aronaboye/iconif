'use client';
import { useEffect, useRef, useState } from 'react';
import { motionOK } from '@/lib/fx';
import { ACCENT_ORIGINE, TEINTE_ORIGINE } from '@/lib/recolor';
import { EcranGab } from './EcranGab';
import s from './Parcours.module.css';

const ETAPES = [
  { slug: 'carte-inserer', message: 'Veuillez insérer votre carte', titre: 'Carte' },
  { slug: 'clavier-cacher', message: 'Cachez le clavier avec votre main', titre: 'Sécurité' },
  { slug: 'code-saisir', message: 'Composez votre code secret', titre: 'Code' },
  { slug: 'patienter', message: 'Opération en cours, veuillez patienter', titre: 'Attente' },
  { slug: 'billets-prendre', message: 'Veuillez prendre vos billets', titre: 'Billets' },
  { slug: 'carte-retirer', message: 'Veuillez retirer votre carte', titre: 'Carte' },
  { slug: 'ticket-prendre', message: 'Veuillez prendre votre ticket', titre: 'Ticket' },
];
const DUREE = 2800;

/**
 * Le parcours d'un retrait joué comme un film sur l'écran du guichet : barre de progression par
 * étape, lecture / pause, clic sur une étape. En pause hors de l'écran ; sans lecture automatique
 * si l'utilisateur demande moins de mouvement.
 */
export function Parcours({ teinte = TEINTE_ORIGINE, accent = ACCENT_ORIGINE, nomBanque = 'Votre banque' }: { teinte?: string; accent?: string; nomBanque?: string }) {
  const hote = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [avance, setAvance] = useState(0);
  const [lit, setLit] = useState(false);
  const etat = useRef({ lit, avance, visible: false });
  useEffect(() => { etat.current.lit = lit; etat.current.avance = avance; });

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { etat.current.visible = e.isIntersecting; }, { threshold: 0.3 });
    if (hote.current) io.observe(hote.current);
    const demarre = requestAnimationFrame(() => motionOK() && setLit(true));
    let t0 = 0, id = 0;
    const boucle = (t: number) => {
      const e = etat.current;
      if (e.lit && e.visible) {
        if (!t0) t0 = t - (e.avance / 100) * DUREE;
        const p = (t - t0) / DUREE;
        if (p >= 1) { setIndex(i => (i + 1) % ETAPES.length); setAvance(0); e.avance = 0; t0 = t; }
        else setAvance(p * 100);
      } else t0 = 0;
      id = requestAnimationFrame(boucle);
    };
    id = requestAnimationFrame(boucle);
    return () => { cancelAnimationFrame(id); cancelAnimationFrame(demarre); io.disconnect(); };
  }, []);

  const etape = ETAPES[index];
  return (
    <div ref={hote} className={s.hote}>
      <EcranGab slug={etape.slug} a3d message={etape.message} banque={teinte} accent={accent} nomBanque={nomBanque} />
      <div className={s.controle}>
        <button type="button" className={s.lecture} onClick={() => setLit(!lit)} aria-label={lit ? 'Mettre en pause' : 'Lire le parcours'}>
          {lit
            ? <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="6" y="5" width="4" height="14" fill="currentColor" /><rect x="14" y="5" width="4" height="14" fill="currentColor" /></svg>
            : <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>}
        </button>
        <ol className={s.pistes}>
          {ETAPES.map((e, i) => (
            <li key={i}>
              <button type="button" onClick={() => { setIndex(i); setAvance(0); }} aria-current={i === index ? 'step' : undefined} aria-label={`Étape ${i + 1} : ${e.message}`}>
                <span className={s.barre}><span className={s.plein} style={{ width: `${i < index ? 100 : i === index ? avance : 0}%` }} /></span>
                <span className={s.nom}>{e.titre}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
