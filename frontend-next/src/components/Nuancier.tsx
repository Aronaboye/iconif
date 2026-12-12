'use client';
import { useEffect, useRef, useState } from 'react';
import s from './Nuancier.module.css';

const TEINTES = ['#1F4E55', '#0B3D91', '#1D4ED8', '#0F7B3F', '#C8102E', '#E85D04', '#D2603A', '#F2A900', '#5B2C83', '#334155', '#111827', '#B45309'];

/** Choix d'une couleur : pastille + code, panneau avec des teintes proposées, le sélecteur du système et la saisie hexadécimale. */
export function Nuancier({ valeur, onChange, libelle = '', teintes = TEINTES }: { valeur: string; onChange: (v: string) => void; libelle?: string; teintes?: string[] }) {
  const hote = useRef<HTMLDivElement>(null);
  const [ouvert, setOuvert] = useState(false);
  const choisir = (c: string) => onChange(c.toUpperCase());
  const saisir = (v: string) => {
    const h = v.trim().startsWith('#') ? v.trim() : '#' + v.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(h)) choisir(h);
  };
  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: PointerEvent) => { if (!hote.current?.contains(e.target as Node)) setOuvert(false); };
    document.addEventListener('pointerdown', dehors);
    return () => document.removeEventListener('pointerdown', dehors);
  }, [ouvert]);

  return (
    <div ref={hote} className={s.hote} onKeyDown={e => e.key === 'Escape' && setOuvert(false)}>
      {libelle && <span className={s.lib}>{libelle}</span>}
      <button type="button" className={`${s.declencheur} ${ouvert ? s.ouvert : ''}`} onClick={() => setOuvert(!ouvert)} aria-expanded={ouvert} aria-label={`${libelle || 'Couleur'} : ${valeur}`}>
        <span className={s.pastille} style={{ background: valeur }} />
        <span className={s.code}>{valeur.toUpperCase()}</span>
      </button>
      {ouvert && (
        <div className={s.panneau} role="dialog" aria-label={libelle || 'Couleur'}>
          <div className={s.teintes}>
            {teintes.map(c => (
              <button key={c} type="button" className={`${s.t} ${c.toUpperCase() === valeur.toUpperCase() ? s.choisie : ''}`} style={{ background: c }} aria-label={c} onClick={() => choisir(c)} />
            ))}
          </div>
          <div className={s.saisie}>
            <label className={s.systeme} aria-label="Autre couleur"><input type="color" value={valeur} onChange={e => choisir(e.target.value)} /><span>Autre</span></label>
            <input className={s.hex} defaultValue={valeur.toUpperCase()} key={valeur} maxLength={7} spellCheck={false} aria-label="Code hexadécimal" onBlur={e => saisir(e.target.value)} onKeyDown={e => e.key === 'Enter' && saisir(e.currentTarget.value)} />
          </div>
        </div>
      )}
    </div>
  );
}
