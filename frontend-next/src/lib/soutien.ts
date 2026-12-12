/**
 * Soutien à Iconif (ADR-032) : paliers mensuels en FCFA, ou un don ponctuel. Pas de paiement en ligne :
 * la demande part à l'équipe, qui envoie le lien Wave ou Orange Money (ADR-005).
 * Les avantages sont posés à la main par l'équipe ; un sponsor n'achète jamais l'ajout ni le dessin d'une icône.
 */
export interface Palier { id: string; nom: string; montant: number; avantages: string[] }

export const PALIERS: Palier[] = [
  { id: 'soutien', nom: 'Soutien', montant: 2_000, avantages: ['Votre nom sur la page Soutenir', 'Le récapitulatif mensuel des nouvelles icônes'] },
  { id: 'ami', nom: 'Ami', montant: 5_000, avantages: ['Tout le palier Soutien', 'Un vote sur les prochaines icônes à dessiner'] },
  { id: 'bronze', nom: 'Bronze', montant: 25_000, avantages: ['Tout le palier Ami', 'Petit logo sur la page Soutenir', 'Une demande d’icône par trimestre, étudiée en priorité'] },
  { id: 'or', nom: 'Or', montant: 100_000, avantages: ['Tout le palier Bronze', 'Logo moyen sur l’accueil', 'Offre Pro incluse pour un compte'] },
  { id: 'platine', nom: 'Platine', montant: 250_000, avantages: ['Tout le palier Or', 'Grand logo sur l’accueil et le catalogue', 'Offre Pro pour cinq comptes', 'Un échange par an sur la feuille de route'] },
];

/** Palier atteint par un montant mensuel (le plus haut dont le montant est couvert). */
export const palierDe = (montant: number) => [...PALIERS].reverse().find(p => montant >= p.montant) ?? null;

export const fcfa = (n: number) => `${n.toLocaleString('fr-FR').replace(/ | /g, ' ')} FCFA`;

/** Sponsors affichés sur la page, ajoutés par l'équipe après le premier paiement. */
export const SPONSORS: { nom: string; palier: string; lien?: string }[] = [];
