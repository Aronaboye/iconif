'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { masque } from '@/lib/api';
import { connexion, deconnexion, demarrerAuth, inscription, useConnecte } from '@/lib/auth';
import { useFavoris, useSynchroFavoris } from '@/lib/favoris';
import { useValeurClient } from '@/lib/client';
import { basculerFx, useFx } from '@/lib/fx';
import { basculerTheme, useSombre } from '@/lib/theme';
import { Logo } from './Logo';
import s from './Cadre.module.css';

/** Le rail utilise les icônes 2D d'Iconif (servies par l'API) : régulière au repos, grasse sur la page active. */
const LIENS: { href: string; nom: string; exact?: boolean; icone: string }[] = [
  { href: '/', nom: 'Accueil', exact: true, icone: 'guichet' },
  { href: '/icones', nom: 'Icônes', icone: 'carte-inserer' },
  { href: '/ecrans', nom: 'Écrans de guichet', icone: 'code-saisir' },
  { href: '/tarifs', nom: 'Tarifs', icone: 'ticket-prendre' },
  { href: '/studio', nom: 'Studio sur mesure', icone: 'coupures' },
  { href: '/soutenir', nom: 'Soutenir', icone: 'envoi-argent' },
];
const COMPTE = { href: '/compte', nom: 'Mon compte', icone: 'rib' };

/**
 * Cadre produit « Gemini » (ADR-011) : rail blanc fixe à gauche, zone principale blanc cassé,
 * ligne légale en pied. Sous 960 px, barre haute + rail en tiroir.
 */
export function Cadre({ children, nombre }: { children: ReactNode; nombre: number }) {
  const chemin = usePathname();
  const connecte = useConnecte();
  const favoris = useFavoris();
  useSynchroFavoris();
  const fx = useFx();
  const sombre = useSombre();
  // le tiroir (mobile) est ouvert pour une page donnée : changer de page le referme
  const [ouvertSur, setOuvertSur] = useState<string | null>(null);
  const ouvert = ouvertSur === chemin;
  const setOuvert = (o: boolean) => setOuvertSur(o ? chemin : null);
  const annee = useValeurClient(() => new Date().getFullYear(), null);

  useEffect(() => { demarrerAuth(); }, []);
  useEffect(() => {
    const echap = (e: KeyboardEvent) => e.key === 'Escape' && setOuvertSur(null);
    document.addEventListener('keydown', echap);
    return () => document.removeEventListener('keydown', echap);
  }, []);

  const actif = (l: { href: string; exact?: boolean }) => (l.exact ? chemin === l.href : chemin.startsWith(l.href));
  const liens = connecte ? [...LIENS, COMPTE] : LIENS;

  return (
    <div className={s.hote}>
      <a className={s.evitement} href="#contenu">Aller au contenu</a>

      <header className={s.barre}>
        <button className={s.bascule} type="button" onClick={() => setOuvert(!ouvert)} aria-expanded={ouvert} aria-controls="rail" aria-label="Menu">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" /></svg>
        </button>
        <Link href="/" className={s.marque} aria-label="Iconif, accueil"><Logo /></Link>
        {!connecte && <button type="button" className={`btn primaire ${s.petitBtn}`} onClick={connexion}>Se connecter</button>}
      </header>

      <nav id="rail" className={`${s.rail} ${ouvert ? s.ouvert : ''}`} aria-label="Navigation principale">
        <div className={s.tete}>
          <Link href="/" className={s.marque} aria-label="Iconif, accueil"><Logo /></Link>
          <span className={`${s.compte} num`}>{nombre || 64} icônes</span>
        </div>
        <div className={s.items}>
          {liens.map(l => (
            <Link key={l.href} href={l.href} className={actif(l) ? s.actif : ''} aria-current={actif(l) ? 'page' : undefined}>
              <span className={`ico2d ${s.ico}`} style={{ '--m': masque(l.icone, actif(l) ? 'arrondi-gras' : 'arrondi-regulier') } as CSSProperties} aria-hidden="true" />{l.nom}
            </Link>
          ))}
        </div>
        <div className={s.piedRail}>
          {!connecte && <p className={s.avis}>Connectez-vous pour exporter en 3D et retrouver vos téléchargements.</p>}
          <div className={s.ligneRail}>
            <Link href="/tarifs#questions" className={s.lienRail}>Licence</Link>
            <button type="button" className={s.fx} role="switch" aria-checked={fx} onClick={basculerFx}>
              Animations <span className={s.interrupteur} aria-hidden="true"><i /></span>
            </button>
          </div>
          <div className={s.ligneRail}>
            <span />
            <button type="button" className={s.fx} role="switch" aria-checked={sombre} onClick={basculerTheme}>
              Thème sombre <span className={s.interrupteur} aria-hidden="true"><i /></span>
            </button>
          </div>
          <div className={s.pilules}>
            {connecte ? <Link href="/icones" className="btn primaire">Parcourir les icônes</Link> : <>
              <button type="button" className="btn primaire" onClick={connexion}>Se connecter</button>
              <Link href="/icones" className="btn">Parcourir les icônes</Link>
            </>}
          </div>
        </div>
      </nav>
      <div className={`${s.voile} ${ouvert ? s.ouvert : ''}`} onClick={() => setOuvert(false)} aria-hidden="true" />

      <div className={s.zone}>
        <header className={s.raccourcis} aria-label="Raccourcis du compte">
          <Link href="/icones" className={s.pastille}><span className={s.etoile} aria-hidden="true">★</span><span className="mono">{nombre || 64}</span> icônes</Link>
          <Link href="/icones?favoris=1" className={`${s.pastille} ${s.favoris}`}>Favoris <span className="mono">{favoris.length}</span></Link>
          <Link href="/soutenir" className={`${s.pastille} ${s.soutenir}`}><span aria-hidden="true">♥</span> Soutenir</Link>
          {connecte
            ? <>
                <Link href="/compte" className={s.pastille}>Mon compte</Link>
                <button type="button" className={s.pastille} onClick={deconnexion}>Se déconnecter</button>
              </>
            : <>
                <button type="button" className={s.pastille} onClick={inscription}>Créer un compte</button>
                <button type="button" className={`${s.pastille} ${s.plein}`} onClick={connexion}>Se connecter</button>
              </>}
        </header>
        <main id="contenu">{children}</main>
        <footer className="col">
          <span>© {annee ?? ''} Iconif</span>
          <span>2D libre, usage commercial autorisé</span>
          <span>3D selon l’offre</span>
          <Link href="/tarifs#questions">Questions</Link>
        </footer>
      </div>
    </div>
  );
}
