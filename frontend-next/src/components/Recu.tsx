import type { ReactNode } from 'react';
import s from './Recu.module.css';

export interface LigneRecu { libelle: string; valeur: string; }

/**
 * Une offre présentée comme le ticket que le guichet imprime : papier blanc, bord dentelé,
 * caractères de l'imprimante thermique, pointillés entre libellé et valeur, total en bas.
 */
export function Recu({ titre, sousTitre = 'The universal banking icon system', numero = '0001', lignes = [], prix, periode = '', className = '', children }: {
  titre: string; sousTitre?: string; numero?: string; lignes?: LigneRecu[]; prix: string; periode?: string; misEnAvant?: boolean; className?: string; children?: ReactNode;
}) {
  return (
    <div className={`${s.hote} ${className}`}>
      <div className={s.papier}>
        <p className={s.entete}>ICONIF</p>
        <p className={s.sous}>{sousTitre}</p>
        <p className={s.ref}>TICKET {numero} · OFFRE {titre.toUpperCase()}</p>
        <hr />
        <ul>
          {lignes.map(l => <li key={l.libelle}><span>{l.libelle}</span><span className={s.points} aria-hidden="true" /><span className={s.val}>{l.valeur}</span></li>)}
        </ul>
        <hr />
        <p className={s.total}><span>TOTAL</span><span>{prix}</span></p>
        {periode && <p className={s.periode}>{periode}</p>}
        <div className={s.code} aria-hidden="true" />
        <p className={s.merci}>MERCI DE VOTRE VISITE</p>
      </div>
      <div className={s.action}>{children}</div>
    </div>
  );
}
