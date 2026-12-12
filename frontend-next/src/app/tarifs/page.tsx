import type { Metadata } from 'next';
import Link from 'next/link';
import { Recu } from '@/components/Recu';
import s from './tarifs.module.css';

export const metadata: Metadata = { title: 'Tarifs' };

const LIBRE = [
  { libelle: 'Icônes 2D, 12 styles', valeur: '64' },
  { libelle: 'SVG et PNG', valeur: 'INCLUS' },
  { libelle: 'Aperçu 3D', valeur: '512 PX' },
  { libelle: 'Icônes par export', valeur: '12' },
  { libelle: 'Usage commercial (2D)', valeur: 'OUI' },
];
const PRO = [
  { libelle: 'Tout le Libre', valeur: 'INCLUS' },
  { libelle: '3D, 5 collections', valeur: '1024 PX' },
  { libelle: 'Recoloration à la charte', valeur: 'INCLUS' },
  { libelle: 'BMP, GIF, écrans GAB', valeur: 'INCLUS' },
  { libelle: 'Exports', valeur: 'ILLIMITÉS' },
  { libelle: 'Licence', valeur: '1 PERSONNE' },
];
const STUDIO = [
  { libelle: 'Tout le Pro, pour l’équipe', valeur: 'INCLUS' },
  { libelle: '3D à la charte', valeur: 'INCLUS' },
  { libelle: 'Scènes illustrées', valeur: 'INCLUSES' },
  { libelle: 'Designs de carte sur demande', valeur: 'INCLUS' },
  { libelle: 'Icônes sur mesure', valeur: 'INCLUS' },
  { libelle: 'Licence', valeur: 'TOUTE LA MARQUE' },
];
const LIGNES = [
  { libelle: 'Icônes 2D (64, 12 styles : 2 formes × 5 graisses + duotone)', libre: 'Oui', pro: 'Oui', studio: 'Oui' },
  { libelle: 'Formats 2D', libre: 'SVG, PNG', pro: 'SVG, PNG, BMP, GIF', studio: 'SVG, PNG, BMP, GIF' },
  { libelle: '3D (Argile, Bloc, Satin, Verre)', libre: 'Aperçu 512 px', pro: '1024 px, recolorée', studio: '1024 px, à la charte' },
  { libelle: '3D Réel (mises en scène, 3 positions)', libre: 'Aperçu 512 px', pro: '4 designs de carte', studio: 'Tous les designs, sur demande' },
  { libelle: 'Scènes illustrées dessinées à la main', libre: 'Aperçu', pro: 'Aperçu', studio: 'SVG et PNG 1024 px' },
  { libelle: 'Écrans 800 × 600 et 1024 × 768', libre: '—', pro: 'Oui', studio: 'Oui' },
  { libelle: 'Icônes par export', libre: '12', pro: 'Sans limite', studio: 'Sans limite' },
  { libelle: 'Nouvelles icônes', libre: '2D', pro: '2D et 3D', studio: '2D, 3D et sur mesure' },
  { libelle: 'Licence', libre: '2D libre, 3D avec mention', pro: 'Commerciale, 1 personne', studio: 'Toute la marque, guichets compris' },
];
const QUESTIONS = [
  ['Comment payer ?', 'Par Wave ou Orange Money. Au lancement, l’équipe active l’offre Pro sur votre compte dès réception du paiement. Le Studio se règle sur facture.'],
  ['Puis-je utiliser la 2D dans un projet commercial ?', 'Oui. Les icônes 2D sont libres, y compris dans une application ou un site livrés à un client.'],
  ['Et la 3D de l’offre Libre ?', 'L’aperçu 512 px sert à prototyper et à présenter, avec la mention « Iconif ». Pour livrer une application, un site ou un écran de guichet, passez en Pro.'],
  ['Les fichiers passent-ils sur tous les guichets ?', 'Les exports suivent les tailles d’écran courantes (800 × 600, 1024 × 768) et les formats lus par les guichets (BMP, GIF, PNG). Le nommage et le chargement des fichiers dépendent du logiciel du constructeur : vérifiez-les avec votre intégrateur.'],
  ['Une icône manque ?', 'Le Studio dessine les gestes et produits propres à votre marque : épargne, crédit, bourse, investissement. Écrivez-nous depuis la page Studio.'],
];

/** Les trois offres. Les limites suivent backend/…/compte/Offre.java (ADR-004). */
export default function Tarifs() {
  return (
    <>
      <section className={`col ${s.entete}`}>
        <p className="etiquette">Libre · Pro · Studio</p>
        <h1>Tarifs</h1>
        <p className="chapo">La 2D est libre. La 3D en haute définition, les illustrations à grande taille et les formats des guichets sont pour ceux qui livrent des produits. Le Studio équipe une marque entière, à sa charte.</p>
      </section>

      <section className={`col bloc marine ${s.tickets}`}>
        <Recu titre="Libre" numero="0001" prix="0 FCFA" periode="pour toujours" lignes={LIBRE}>
          <Link href="/icones" className="btn">Parcourir les icônes</Link>
        </Recu>
        <Recu titre="Pro" numero="0002" prix="50 000 FCFA" periode="par an, ou 5 000 FCFA par mois" lignes={PRO}>
          <Link href="/compte" className="btn valider">Passer en Pro <span className="fleche" aria-hidden="true">⏎</span></Link>
        </Recu>
        <Recu titre="Studio" numero="0003" prix="SUR DEVIS" periode="à partir de 1 500 000 FCFA par an et par réseau" lignes={STUDIO}>
          <Link href="/studio" className="btn noir">Parler du Studio</Link>
        </Recu>
      </section>

      <section className="section">
        <div className="col">
          <h2>Le détail</h2>
          <div className={s.tableau} role="table" aria-label="Comparaison des offres">
            <div className={`${s.rang} ${s.tete}`} role="row"><span role="columnheader" /><span role="columnheader">Libre</span><span role="columnheader">Pro</span><span role="columnheader">Studio</span></div>
            {LIGNES.map(l => (
              <div key={l.libelle} className={s.rang} role="row">
                <span role="rowheader">{l.libelle}</span>
                <span role="cell" data-l="Libre">{l.libre}</span>
                <span role="cell" data-l="Pro">{l.pro}</span>
                <span role="cell" data-l="Studio">{l.studio}</span>
              </div>
            ))}
          </div>
          <h3 className={s.unite}>À l’unité</h3>
          <div className={s.unites}>
            <div><p>Pack charte</p><p className="gris">Toutes les icônes 3D regénérées aux couleurs de votre marque.</p><p className="num">750 000 FCFA</p></div>
            <div><p>Icône sur mesure</p><p className="gris">Un geste ou un produit propre à votre marque, en 2D et en 3D.</p><p className="num">60 000 FCFA</p></div>
          </div>
        </div>
      </section>

      <section className="section" id="questions">
        <div className="col"><div className="bloc lime">
          <h2>Questions fréquentes</h2>
          <div className={s.faq}>
            {QUESTIONS.map(([q, r]) => <details key={q}><summary>{q}</summary><p className="gris">{r}</p></details>)}
          </div>
        </div></div>
      </section>
    </>
  );
}
