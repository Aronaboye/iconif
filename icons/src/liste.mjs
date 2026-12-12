// Liste de référence des icônes de la finance (guichet, banque, mobile money, bourse). Source unique : build.mjs en tire
// docs/liste-icones.md et la planche. Priorité : 1 = indispensable sur tout GAB,
// 2 = courant, 3 = selon la banque.

export const familles = [
  { id: 'carte', nom: 'Carte' },
  { id: 'code', nom: 'Code et sécurité' },
  { id: 'retrait', nom: 'Billets et retrait' },
  { id: 'depot', nom: 'Dépôt' },
  { id: 'ticket', nom: 'Ticket' },
  { id: 'operations', nom: 'Opérations du menu' },
  { id: 'mobile', nom: 'Sans carte et mobile money' },
  { id: 'bourse', nom: 'Bourse et investissement' },
  { id: 'appli', nom: 'Application mobile' },
  { id: 'etats', nom: 'Navigation et états' },
];

// [slug, famille, nom, consigne affichée sur l'écran, priorité]
export const icones = [
  ['carte-inserer', 'carte', 'Insérer la carte', 'Veuillez insérer votre carte', 1],
  ['carte-retirer', 'carte', 'Reprendre la carte', 'Veuillez retirer votre carte', 1],
  ['carte-retenue', 'carte', 'Carte retenue', 'Votre carte a été retenue, contactez votre agence', 1],
  ['carte-sans-contact', 'carte', 'Carte sans contact', 'Approchez votre carte du lecteur', 1],
  ['carte-sens', 'carte', 'Sens de la carte', 'Insérez la carte puce vers le haut', 2],
  ['carte-invalide', 'carte', 'Carte refusée', 'Carte expirée ou non acceptée', 2],

  ['code-saisir', 'code', 'Saisir le code', 'Composez votre code secret', 1],
  ['clavier-cacher', 'code', 'Cacher le clavier', 'Cachez le clavier avec votre main', 1],
  ['code-erreur', 'code', 'Code erroné', 'Code incorrect, il vous reste 2 essais', 1],
  ['code-changer', 'code', 'Changer le code', 'Changement de code secret', 2],
  ['fraude-alerte', 'code', 'Alerte fraude', 'N’acceptez l’aide de personne', 2],
  ['camera-surveillance', 'code', 'Zone surveillée', 'Ce guichet est sous vidéosurveillance', 3],

  ['billets-prendre', 'retrait', 'Prendre les billets', 'Veuillez prendre vos billets', 1],
  ['billets-preparation', 'retrait', 'Billets en préparation', 'Comptage de vos billets en cours', 1],
  ['montant-choisir', 'retrait', 'Choisir le montant', 'Choisissez un montant', 1],
  ['montant-autre', 'retrait', 'Autre montant', 'Saisissez un autre montant', 2],
  ['billets-repris', 'retrait', 'Billets repris', 'Billets non pris : ils ont été récupérés', 2],
  ['coupures', 'retrait', 'Choix des coupures', 'Choisissez vos coupures', 3],

  ['depot-billets', 'depot', 'Déposer des billets', 'Placez vos billets dans le compartiment', 2],
  ['depot-verification', 'depot', 'Vérification du dépôt', 'Vérifiez le montant compté', 2],
  ['depot-cheque', 'depot', 'Déposer un chèque', 'Insérez votre chèque', 3],

  ['ticket-prendre', 'ticket', 'Prendre le ticket', 'Veuillez prendre votre ticket', 1],
  ['ticket-choix', 'ticket', 'Ticket ou non', 'Souhaitez-vous un ticket ?', 1],
  ['ticket-indisponible', 'ticket', 'Ticket indisponible', 'Impression du ticket impossible', 2],

  ['solde', 'operations', 'Consulter le solde', 'Consultation de solde', 1],
  ['mini-releve', 'operations', 'Mini-relevé', 'Dernières opérations', 1],
  ['virement', 'operations', 'Virement', 'Virement entre vos comptes', 2],
  ['facture', 'operations', 'Payer une facture', 'Paiement de factures (eau, électricité)', 2],
  ['recharge-telephone', 'operations', 'Recharge téléphone', 'Recharge de crédit téléphonique', 2],
  ['rib', 'operations', 'Imprimer le RIB', 'Impression de votre RIB', 3],

  ['retrait-qr', 'mobile', 'Retrait par QR code', 'Scannez le code avec votre application', 1],
  ['retrait-code-sms', 'mobile', 'Retrait par code reçu', 'Saisissez le code reçu par SMS', 1],
  ['carte-vers-wallet', 'mobile', 'Compte vers portefeuille', 'Envoyer vers votre portefeuille mobile', 2],
  ['wallet-vers-compte', 'mobile', 'Portefeuille vers compte', 'Recevoir depuis votre portefeuille mobile', 2],
  ['numero-telephone', 'mobile', 'Numéro de téléphone', 'Saisissez le numéro du bénéficiaire', 2],

  ['bourse-hausse', 'bourse', 'Marché en hausse', 'Le cours progresse', 1],
  ['bourse-baisse', 'bourse', 'Marché en baisse', 'Le cours recule', 1],
  ['cours-action', 'bourse', 'Cours de l’action', 'Consultez le cours en temps réel', 1],
  ['ordre-achat', 'bourse', 'Ordre d’achat', 'Passer un ordre d’achat', 1],
  ['ordre-vente', 'bourse', 'Ordre de vente', 'Passer un ordre de vente', 1],
  ['portefeuille-titres', 'bourse', 'Portefeuille de titres', 'Répartition de votre portefeuille', 1],
  ['dividende', 'bourse', 'Dividende', 'Dividende versé sur votre compte', 2],
  ['alerte-cours', 'bourse', 'Alerte de cours', 'Soyez prévenu quand le cours bouge', 2],

  ['notification', 'appli', 'Notification', 'Vous avez une nouvelle opération', 1],
  ['face-id', 'appli', 'Reconnaissance faciale', 'Regardez l’écran pour valider', 1],
  ['empreinte', 'appli', 'Empreinte digitale', 'Posez votre doigt sur le capteur', 1],
  ['paiement-qr', 'appli', 'Payer par QR code', 'Scannez le QR code du marchand', 1],
  ['paiement-mobile', 'appli', 'Payer avec le téléphone', 'Approchez votre téléphone du terminal', 1],
  ['carte-virtuelle', 'appli', 'Carte virtuelle', 'Votre carte virtuelle est prête', 2],
  ['envoi-argent', 'appli', 'Envoyer de l’argent', 'Choisissez un contact', 1],
  ['objectif-epargne', 'appli', 'Objectif d’épargne', 'Votre objectif avance', 2],

  ['langue', 'etats', 'Choix de la langue', 'Choisissez votre langue', 1],
  ['valider', 'etats', 'Valider', 'Valider', 1],
  ['corriger', 'etats', 'Corriger', 'Corriger', 1],
  ['annuler', 'etats', 'Annuler', 'Annuler', 1],
  ['retour', 'etats', 'Retour', 'Retour', 1],
  ['patienter', 'etats', 'Patienter', 'Opération en cours, veuillez patienter', 1],
  ['succes', 'etats', 'Opération réussie', 'Opération effectuée', 1],
  ['attention', 'etats', 'Attention', 'Transaction annulée', 1],
  ['hors-service', 'etats', 'Hors service', 'Guichet momentanément hors service', 1],
  ['delai-depasse', 'etats', 'Plus de temps', 'Avez-vous besoin de plus de temps ?', 2],
  ['aide', 'etats', 'Aide', 'Besoin d’aide ? Appelez le service client', 2],
  ['audio', 'etats', 'Guidage audio', 'Branchez votre casque pour le guidage vocal', 3],
  ['guichet', 'etats', 'Guichet', 'Écran d’accueil', 3],
];
