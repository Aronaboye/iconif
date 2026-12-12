'use client';
import type { Collection, OptionsIllu, Rendu, Style } from '@/lib/api';
import { ACCENT_ORIGINE, TEINTE_ORIGINE } from '@/lib/recolor';
import { useValeurClient } from '@/lib/client';
import { Visuel } from './Visuel';
import s from './EcranGab.module.css';

/**
 * Écran de guichet 4:3 (800 × 600) dans son cadre de borne : bandeau à la couleur de la banque,
 * consigne à gauche, icône à droite, pied « Annuler / Valider ». La consigne et l'icône rejouent
 * leur entrée quand l'icône change (clé = slug).
 */
export function EcranGab({ slug, a3d = false, message = '', rendu = '3d', style = 'arrondi-gras', collection = 'argile', variante,
  banque = TEINTE_ORIGINE, accent = ACCENT_ORIGINE, illu, nomBanque = 'Votre banque', className = '' }: {
  slug: string; a3d?: boolean; message?: string; rendu?: Rendu; illu?: OptionsIllu; style?: Style; collection?: Collection; variante?: string;
  banque?: string; accent?: string; nomBanque?: string; className?: string;
}) {
  const heure = useValeurClient(() => new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), '');
  return (
    <div className={`${s.hote} ${className}`}>
      <div className={s.borne}>
        <div className={s.ecran} style={{ ['--banque' as string]: banque, ['--accent-b' as string]: accent }}>
          <div className={s.bande}><span className={s.pastille} />{nomBanque}<span className={s.heure}>{heure}</span></div>
          <div className={s.corps} key={slug}>
            <p className={s.msg}>{message}</p>
            <Visuel className={s.ico} slug={slug} a3d={a3d} rendu={rendu} style={style} couleur={banque} teinte={banque} accent={accent}
              collection={collection} variante={variante} illu={illu} alt={message} eager />
          </div>
          <div className={s.pied}><span className={s.touche}>Annuler</span><span className={`${s.touche} ${s.valider}`}>Valider</span></div>
        </div>
      </div>
    </div>
  );
}
