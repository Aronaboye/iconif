'use client';
import { motion } from 'motion/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useFx } from '@/lib/fx';
import s from './Molette.module.css';

export interface Cran<T extends string> { valeur: T; libelle: string; long?: string; }


/**
 * Molette de position (ADR-015) : un bouton rond qu'on tourne pour choisir une vue.
 * Clic sur un cran ou sur le bouton (cran suivant), glisser pour tourner, molette de la souris,
 * flèches du clavier. Rôle ARIA « slider ». Le bouton revient sur son cran avec un ressort,
 * coupé quand les animations sont désactivées (ADR-012).
 */
export function Molette<T extends string>({ crans, valeur, onChange, libelle = 'Position' }: {
  crans: Cran<T>[]; valeur: T; onChange: (v: T) => void; libelle?: string;
}) {
  const id = useId();
  const fx = useFx();
  const bouton = useRef<HTMLDivElement>(null);
  // degrés entre deux crans : resserrés au-delà de trois pour que l'arc reste au-dessus du bouton (ADR-031)
  const ECART = crans.length > 3 ? 38 : 60;
  const index = Math.max(0, crans.findIndex(c => c.valeur === valeur));
  const angleDe = (i: number) => (i - (crans.length - 1) / 2) * ECART;
  const [glisse, setGlisse] = useState<{ angle: number; bouge: boolean } | null>(null);
  const angle = glisse?.angle ?? angleDe(index);

  const aller = (i: number) => {
    const j = Math.min(crans.length - 1, Math.max(0, i));
    if (j !== index) onChange(crans[j].valeur);
  };
  const plusProche = (a: number) => Math.round(a / ECART + (crans.length - 1) / 2);

  // molette de la souris : un cran par geste (écouteur non passif pour ne pas faire défiler la page)
  const dernier = useRef(0);
  const courant = useRef({ index, aller });
  useEffect(() => { courant.current = { index, aller }; });
  useEffect(() => {
    const el = bouton.current;
    if (!el) return;
    const roue = (e: WheelEvent) => {
      e.preventDefault();
      const t = performance.now();
      if (t - dernier.current < 220 || Math.abs(e.deltaY) + Math.abs(e.deltaX) < 4) return;
      dernier.current = t;
      const { index: i, aller: a } = courant.current;
      a(i + (e.deltaY + e.deltaX > 0 ? 1 : -1));
    };
    el.addEventListener('wheel', roue, { passive: false });
    return () => el.removeEventListener('wheel', roue);
  }, []);

  const angleDuPointeur = (e: PointerEvent) => {
    const r = bouton.current!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const limite = angleDe(crans.length - 1) + 20;
    return Math.max(-limite, Math.min(limite, (Math.atan2(dx, -dy) * 180) / Math.PI));
  };
  const presser = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setGlisse({ angle: angleDe(index), bouge: false });
  };
  const bouger = (e: PointerEvent) => {
    if (!glisse) return;
    const a = angleDuPointeur(e);
    if (!glisse.bouge && Math.abs(a - angleDe(index)) < 8) return; // petit seuil : un clic reste un clic
    setGlisse({ angle: a, bouge: true });
    aller(plusProche(a)); // l'image suit dès qu'on passe un cran
  };
  const lacher = () => {
    if (glisse && !glisse.bouge) aller(index + 1 < crans.length ? index + 1 : 0); // clic : cran suivant, en boucle
    setGlisse(null);
  };
  const clavier = (e: KeyboardEvent) => {
    const pas: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };
    if (e.key in pas) { e.preventDefault(); aller(index + pas[e.key]); }
    else if (e.key === 'Home') { e.preventDefault(); aller(0); }
    else if (e.key === 'End') { e.preventDefault(); aller(crans.length - 1); }
  };

  return (
    <div className={s.hote}>
      <span className={s.lib} id={id}>{libelle}</span>
      <div className={s.cadran}>
        {crans.map((c, i) => (
          <button key={c.valeur} type="button" tabIndex={-1} className={`${s.cran} ${i === index ? s.actif : ''}`}
            style={{ ['--a' as string]: `${angleDe(i)}deg` }} onClick={() => aller(i)} aria-hidden="true">
            <i /><span>{c.libelle}</span>
          </button>
        ))}
        <div ref={bouton} className={`${s.bouton} ${glisse?.bouge ? s.glisse : ''}`} role="slider" tabIndex={0}
          aria-labelledby={id} aria-valuemin={0} aria-valuemax={crans.length - 1} aria-valuenow={index}
          aria-valuetext={crans[index]?.long ?? crans[index]?.libelle} aria-orientation="horizontal"
          onPointerDown={presser} onPointerMove={bouger} onPointerUp={lacher} onPointerCancel={() => setGlisse(null)} onKeyDown={clavier}>
          <motion.div className={s.tete} animate={{ rotate: angle }}
            transition={glisse || !fx ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 22 }}>
            <span className={s.repere} />
          </motion.div>
          <span className={s.pivot} />
        </div>
      </div>
      <p className={s.aide}>Tournez, cliquez ou utilisez la molette</p>
    </div>
  );
}
