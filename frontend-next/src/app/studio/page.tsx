import type { Metadata } from 'next';
import { EcranGab } from '@/components/EcranGab';
import { Demande } from './Demande';
import s from './studio.module.css';

export const metadata: Metadata = { title: 'Studio sur mesure' };

/** Offre Studio pour les banques et intégrateurs de GAB, avec la demande de contact. */
export default function Studio() {
  return (
    <>
      <section className={s.hero}>
        <div className={`col ${s.grilleHero}`}>
          <div className={s.texte}>
            <p className="etiquette">Banques, fintechs, opérateurs de mobile money, intégrateurs</p>
            <h1>Studio, à votre charte</h1>
            <p className="chapo">Toutes les icônes de vos parcours, à votre charte, de l’application mobile au parc de guichets. Et quand un produit arrive, l’icône suit.</p>
            <div className="actions"><a href="#demande" className="btn accent">Parler de votre parc <span className="fleche" aria-hidden="true">→</span></a></div>
          </div>
          <div className={s.ecrans}>
            <div className={s.e1}><EcranGab slug="billets-prendre" a3d message="Veuillez prendre vos billets" banque="#0B3D91" accent="#F2A900" nomBanque="Banque bleue" /></div>
            <div className={s.e2}><EcranGab slug="billets-prendre" a3d message="Veuillez prendre vos billets" banque="#C8102E" accent="#1F2937" nomBanque="Banque rouge" /></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="col">
          <h2>Ce que comprend le Studio</h2>
          <div className={s.points}>
            <div><h3>La 3D à votre charte</h3><p className="gris">Le jeu 3D regénéré à vos couleurs, cohérent d’une icône à l’autre et d’un canal à l’autre.</p></div>
            <div><h3>Les icônes qui manquent</h3><p className="gris">Vos produits d’épargne, de crédit et d’investissement, vos partenaires de mobile money, et la suite de la famille Bourse à vos besoins, dessinés dans le même système.</p></div>
            <div><h3>Le Réel sur demande</h3><p className="gris">Les mises en scène photoréalistes rendues avec les autres designs de carte (ondes, losanges, vertical) ou le vôtre.</p></div>
            <div><h3>Une licence pour toute la marque</h3><p className="gris">Application, site, agences et guichets, sans compter les écrans, avec les mises à jour.</p></div>
          </div>
        </div>
      </section>

      <section className="section" id="demande">
        <div className="col"><div className={`bloc lime ${s.deux}`}>
          <div>
            <h2>Parlons de votre parc</h2>
            <p className="chapo">Dites-nous où vivront les icônes (application, site, guichets), ce qui manque et ce que vous voulez changer. Nous revenons vers vous avec une proposition.</p>
          </div>
          <Demande />
        </div></div>
      </section>
    </>
  );
}
