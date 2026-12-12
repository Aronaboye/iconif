'use client';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import s from './Choix.module.css';

export interface Option<T = string> { valeur: T; libelle: string; detail?: string; }

/**
 * Liste déroulante maison (remplace <select>) : bouton + liste, au clavier (flèches, Entrée,
 * Échap, première lettre), fermée au clic extérieur. Rôles ARIA de la « listbox ».
 */
export function Choix<T>({ options, valeur, onChange, libelle, desactive = false, versLeHaut = false, className = '' }: {
  options: Option<T>[]; valeur: T; onChange: (v: T) => void; libelle?: string; desactive?: boolean; versLeHaut?: boolean; className?: string;
}) {
  const id = useId();
  const hote = useRef<HTMLDivElement>(null);
  const [ouvert, setOuvert] = useState(false);
  const [focus, setFocus] = useState(0);
  const courante = options.find(o => o.valeur === valeur);

  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: PointerEvent) => { if (!hote.current?.contains(e.target as Node)) setOuvert(false); };
    document.addEventListener('pointerdown', dehors);
    return () => document.removeEventListener('pointerdown', dehors);
  }, [ouvert]);

  const basculer = () => { setFocus(Math.max(0, options.findIndex(o => o.valeur === valeur))); setOuvert(o => !o); };
  const choisir = (o: Option<T>) => { onChange(o.valeur); setOuvert(false); hote.current?.querySelector('button')?.focus(); };
  const clavier = (e: KeyboardEvent) => {
    if (!ouvert && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); basculer(); return; }
    if (!ouvert) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setFocus(i => Math.min(options.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setFocus(i => Math.max(0, i - 1)); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choisir(options[focus]); }
    else if (e.key === 'Escape' || e.key === 'Tab') setOuvert(false);
    else if (e.key.length === 1) {
      const i = options.findIndex(o => o.libelle.toLowerCase().startsWith(e.key.toLowerCase()));
      if (i >= 0) setFocus(i);
    }
  };

  return (
    <div ref={hote} className={`${s.hote} ${className}`}>
      {libelle && <span className={s.lib} id={id + 'l'}>{libelle}</span>}
      <button type="button" className={`${s.declencheur} ${ouvert ? s.ouvert : ''}`} disabled={desactive}
        aria-haspopup="listbox" aria-expanded={ouvert} aria-labelledby={libelle ? `${id}l ${id}v` : undefined}
        onClick={basculer} onKeyDown={clavier}>
        <span id={id + 'v'}>{courante?.libelle ?? '—'}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {ouvert && (
        <ul className={`${s.liste} ${versLeHaut ? s.haut : ''}`} role="listbox" aria-labelledby={libelle ? id + 'l' : undefined} tabIndex={-1}>
          {options.map((o, i) => (
            <li key={String(o.valeur)} role="option" aria-selected={o.valeur === valeur} className={i === focus ? s.actif : ''}
              onPointerEnter={() => setFocus(i)} onClick={() => choisir(o)}>
              <span>{o.libelle}</span>
              {o.detail && <span className={s.detail}>{o.detail}</span>}
              {o.valeur === valeur && <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
