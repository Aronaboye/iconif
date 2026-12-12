// Icônes 2D ATM Studio — grille 24 × 24, zone utile 2 → 22, extrémités et angles arrondis,
// couleur = currentColor. Chaque icône a deux couches :
//   l : le trait (stroke) ; d : l'aplat du duotone (rempli à 16 % en style duotone, absent sinon).
// Graisses : 1,5 (léger), 2 (régulier), 2,5 (plein soleil, pour l'écran du GAB).
// Les petits éléments pleins (puces, points) portent la classe f : remplis, sans trait.

const f = s => s.replace(/<(rect|circle|path)/g, '<$1 class="f"');
const dots = (xs, y, r = 1) => f(xs.map(x => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join(''));
const fl = (x, y1, y2) => { // flèche verticale de y1 vers y2
  const s = y2 > y1 ? -1 : 1;
  return `<path d="M${x} ${y1}V${y2}M${x - 2.5} ${y2 + 2.5 * s}L${x} ${y2}L${x + 2.5} ${y2 + 2.5 * s}"/>`;
};
const fente = (x = 3, w = 18, y = 3) => `<rect x="${x}" y="${y}" width="${w}" height="4" rx="2"/>`;
const puce = (x, y) => f(`<rect x="${x}" y="${y}" width="3" height="2.5" rx=".6"/>`);
const champ = y => `<rect x="2" y="${y}" width="20" height="7" rx="2"/>` + dots([7.5, 10.5, 13.5, 16.5], y + 3.5);
const banque = (x, y, w) => { // petit bâtiment de banque
  const c = [0.2, 0.5, 0.8].map(t => x + w * t);
  return `<path d="M${x} ${y + 3}L${x + w / 2} ${y}L${x + w} ${y + 3}Z"/><path d="${c.map(cx => `M${cx} ${y + 5}v5`).join('')}"/><path d="M${x} ${y + 12}h${w}"/>`;
};

export const icones2d = {
  // ---- carte
  'carte-inserer': { d: '<rect x="7" y="7" width="10" height="8" rx="1"/>', l: fente() + '<path d="M7 7v7a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V7"/>' + puce(9, 9) + fl(12, 21.5, 17) },
  'carte-retirer': { d: '<rect x="7" y="7" width="10" height="8" rx="1"/>', l: fente() + '<path d="M7 7v7a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V7"/>' + puce(9, 9) + fl(12, 17, 21.5) },
  'carte-retenue': { d: '<rect x="13" y="14" width="8" height="7" rx="1.5"/>', l: fente() + '<path d="M5 7v5a1 1 0 0 0 1 1h5"/><path d="M15 7v3"/>' + puce(6.5, 8.5) + '<rect x="13" y="14" width="8" height="7" rx="1.5"/><path d="M15 14v-1.5a2 2 0 0 1 4 0V14"/>' },
  'carte-sans-contact': { d: '<rect x="2" y="10" width="11" height="9" rx="2"/>', l: '<rect x="2" y="10" width="11" height="9" rx="2"/>' + puce(4.5, 12.5) + '<path d="M15.5 12a3 3 0 0 1 0 5M18 10a6 6 0 0 1 0 9M20 8a8 8 0 0 1 0 13"/>' },
  'carte-sens': { d: '<rect x="7" y="3" width="10" height="18" rx="2"/>', l: '<rect x="7" y="3" width="10" height="18" rx="2"/>' + puce(9.5, 5.5) + fl(12, 18, 12) },
  'carte-invalide': { d: '<circle cx="17.5" cy="17.5" r="4.5"/>', l: '<path d="M11.5 14H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v4"/><path d="M2 8h15"/><circle cx="17.5" cy="17.5" r="4.5"/><path d="M16 16l3 3M19 16l-3 3"/>' },

  // ---- code et sécurité
  'code-saisir': { d: '<rect x="2" y="3" width="20" height="7" rx="2"/>', l: champ(3) + [4, 10, 16].map(x => `<rect x="${x}" y="13.5" width="4" height="3" rx="1"/><rect x="${x}" y="19" width="4" height="3" rx="1"/>`).join('') },
  'clavier-cacher': {
    d: '<path d="M7 8.5v2a3.5 3.5 0 0 0 3.5 3.5h3a3.5 3.5 0 0 0 3.5-3.5V6.5"/>',
    l: '<path d="M8 9V4.5a1.5 1.5 0 0 1 3 0V8.5M11 8.5V3.5a1.5 1.5 0 0 1 3 0v5M14 8.5V4.5a1.5 1.5 0 0 1 3 0V10"/><path d="M17 10a4 4 0 0 1-4 4h-2.5A3.5 3.5 0 0 1 7 10.5V9.5L5.6 8.1a1.4 1.4 0 0 1 2-2L8 6.5"/>' +
      '<rect x="3" y="16.5" width="18" height="5.5" rx="1.5"/>' + dots([7, 10.33, 13.67, 17], 19.25, 0.9),
  },
  'code-erreur': { d: '<circle cx="12" cy="17" r="4.5"/>', l: champ(2.5) + '<circle cx="12" cy="17" r="4.5"/><path d="M10.4 15.4l3.2 3.2M13.6 15.4l-3.2 3.2"/>' },
  'code-changer': { d: '<rect x="2" y="2.5" width="20" height="7" rx="2"/>', l: champ(2.5) + '<path d="M8 17a4 4 0 0 1 7-2.65M16 17a4 4 0 0 1-7 2.65"/><path d="M15.5 12v2.5H13M8.5 22v-2.5H11"/>' },
  'fraude-alerte': { d: '<path d="M12 2.5 4.5 5.5V11c0 4.6 3.2 8.6 7.5 10.5 4.3-1.9 7.5-5.9 7.5-10.5V5.5Z"/>', l: '<path d="M12 2.5 4.5 5.5V11c0 4.6 3.2 8.6 7.5 10.5 4.3-1.9 7.5-5.9 7.5-10.5V5.5Z"/><path d="M12 8v4.5"/>' + dots([12], 16, 1.1) },
  'camera-surveillance': { d: '<path d="M3.2 7.4 15.4 4.1a1 1 0 0 1 1.2.7l1.3 4.8a1 1 0 0 1-.7 1.2L5 14.1a1 1 0 0 1-1.2-.7L2.5 8.6a1 1 0 0 1 .7-1.2Z"/>', l: '<path d="M3.2 7.4 15.4 4.1a1 1 0 0 1 1.2.7l1.3 4.8a1 1 0 0 1-.7 1.2L5 14.1a1 1 0 0 1-1.2-.7L2.5 8.6a1 1 0 0 1 .7-1.2Z"/><path d="M18 6.8 21.5 6v5l-2.4.6"/><path d="M8.5 13l1 3.5H5M5 14.5v6"/>' },

  // ---- billets et retrait
  'billets-prendre': { d: '<rect x="5" y="7" width="14" height="9" rx="1"/>', l: fente() + '<path d="M5 7v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7"/><circle cx="12" cy="11.5" r="2"/>' + fl(12, 18, 22) },
  'billets-preparation': { d: '<rect x="2.5" y="6.5" width="15" height="9" rx="1.5"/>', l: '<path d="M6 3.5h13a1.5 1.5 0 0 1 1.5 1.5v7"/><rect x="2.5" y="6.5" width="15" height="9" rx="1.5"/><circle cx="10" cy="11" r="2"/><path d="M21.5 18.5a3.5 3.5 0 1 1-1.1-2.55"/><path d="M21 14.5v2h-2"/>' },
  'montant-choisir': { d: '<rect x="13" y="10" width="8.5" height="5" rx="1.5"/>', l: [3, 10, 17].map(y => `<rect x="2.5" y="${y}" width="8.5" height="5" rx="1.5"/><rect x="13" y="${y}" width="8.5" height="5" rx="1.5"/>`).join('') },
  'montant-autre': { d: '<rect x="2" y="7" width="20" height="10" rx="2"/>', l: '<rect x="2" y="7" width="20" height="10" rx="2"/>' + dots([6.5, 9.5, 12.5], 12) + '<path d="M16 9.5v5"/>' },
  'billets-repris': { d: '<rect x="6" y="7" width="12" height="6" rx="1"/>', l: fente() + '<path d="M6 7v5a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7"/><circle cx="12" cy="10" r="1.5"/><path d="M8 21h7.5a3 3 0 0 0 0-6H9"/><path d="M11 13l-2 2 2 2"/>' },
  'coupures': { d: '<rect x="8" y="12" width="14" height="8" rx="1.5"/>', l: '<path d="M2 10V5.5A1.5 1.5 0 0 1 3.5 4h11A1.5 1.5 0 0 1 16 5.5V8"/><path d="M5 14V9.5A1.5 1.5 0 0 1 6.5 8h11A1.5 1.5 0 0 1 19 9.5V12"/><rect x="8" y="12" width="14" height="8" rx="1.5"/><circle cx="15" cy="16" r="1.5"/>' },

  // ---- dépôt
  'depot-billets': { d: '<rect x="5" y="8" width="14" height="9" rx="1"/>', l: fente(3, 18, 17) + '<path d="M5 17V9a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v8"/><circle cx="12" cy="12.5" r="2"/>' + fl(12, 1.5, 6) },
  'depot-verification': { d: '<circle cx="16" cy="15" r="3.5"/>', l: '<path d="M11 15H3.5A1.5 1.5 0 0 1 2 13.5v-7A1.5 1.5 0 0 1 3.5 5h12A1.5 1.5 0 0 1 17 6.5V10"/><circle cx="9.5" cy="10" r="2"/><circle cx="16" cy="15" r="3.5"/><path d="M18.6 17.6 21.5 20.5"/>' },
  'depot-cheque': { d: '<rect x="2" y="6" width="20" height="12" rx="2"/>', l: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M5.5 10h7M5.5 14h4"/><path d="M14 14.5c1-1.5 2-1.5 2.5 0s1.5 1.5 2.5 0"/>' },

  // ---- ticket
  'ticket-prendre': { d: '<path d="M8 7v10l1.33-1 1.34 1 1.33-1 1.33 1 1.34-1 1.33 1V7Z"/>', l: fente(5, 14) + '<path d="M8 7v10l1.33-1 1.34 1 1.33-1 1.33 1 1.34-1 1.33 1V7"/><path d="M10 10h4M10 13h2.5"/>' + fl(12, 18.5, 22) },
  'ticket-choix': { d: '<circle cx="17.5" cy="17" r="4.5"/>', l: '<path d="M13 12.5V2.5H4v18l1.5-1 1.5 1 1.5-1 1.5 1 1-.7"/><path d="M6.5 6.5h4M6.5 10h2.5"/><circle cx="17.5" cy="17" r="4.5"/><path d="M16 15.6a1.6 1.6 0 1 1 2.2 1.5c-.4.2-.7.5-.7 1"/>' + dots([17.5], 19.9, 0.7) },
  'ticket-indisponible': { d: '<path d="M6 3h12v18l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3L6 21Z"/>', l: '<path d="M18 13V3H8M6 6v15l2-1.3 2 1.3 2-1.3 2 1.3 2-1.3 2 1.3v-2"/><path d="M3 3l18 18"/>' },

  // ---- opérations du menu
  'solde': { d: '<rect x="2" y="5" width="20" height="15" rx="2"/>', l: '<path d="M18 5V4a1.5 1.5 0 0 0-1.5-1.5H5A3 3 0 0 0 2 5.5"/><rect x="2" y="5" width="20" height="15" rx="2"/><path d="M22 10.5h-4.5a2 2 0 0 0 0 4H22"/>' + dots([17.5], 12.5, 0.9) },
  'mini-releve': { d: '<rect x="4.5" y="2" width="15" height="20" rx="2"/>', l: '<rect x="4.5" y="2" width="15" height="20" rx="2"/><path d="M8 7h4.5m2.5 0h1M8 11h4.5m2.5 0h1M8 15h4.5m2.5 0h1M8 18.5h3"/>' },
  'virement': { d: '', l: '<path d="M4 8h15M15 4l4 4-4 4"/><path d="M20 16H5M9 12l-4 4 4 4"/>' },
  'facture': { d: '<path d="M5 2h14v20l-2.33-1.5L14.33 22 12 20.5 9.67 22 7.33 20.5 5 22Z"/>', l: '<path d="M5 2h14v20l-2.33-1.5L14.33 22 12 20.5 9.67 22 7.33 20.5 5 22Z"/><path d="M13 6 9.5 11.5h3L11 16l3.5-5.5h-3Z"/>' },
  'recharge-telephone': { d: '<rect x="6" y="2" width="12" height="20" rx="2.5"/>', l: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10.5 5h3"/><path d="M12 10v6M9 13h6"/>' },
  'rib': { d: '<rect x="4" y="2" width="16" height="20" rx="2"/>', l: '<rect x="4" y="2" width="16" height="20" rx="2"/>' + banque(7.5, 6, 9) },

  // ---- sans carte et mobile money
  'retrait-qr': {
    d: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
    l: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>' +
      f([[5.5, 5.5], [16.5, 5.5], [5.5, 16.5]].map(([x, y]) => `<rect x="${x}" y="${y}" width="2" height="2" rx=".4"/>`).join('') +
        [[14, 14], [18.5, 14], [16.2, 16.5], [14, 19], [18.5, 19]].map(([x, y]) => `<rect x="${x}" y="${y}" width="2.5" height="2.5" rx=".5"/>`).join('')),
  },
  'retrait-code-sms': { d: '<path d="M4 3.5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9l-5 4v-4H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z"/>', l: '<path d="M4 3.5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9l-5 4v-4H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z"/>' + dots([7.5, 10.5, 13.5, 16.5], 10) },
  'carte-vers-wallet': { d: '<rect x="16" y="3" width="6" height="18" rx="1.5"/>', l: '<rect x="2" y="8.5" width="9" height="7" rx="1.5"/><path d="M2 11h9"/><path d="M12 12h2.5M13 10l2 2-2 2"/><rect x="16" y="3" width="6" height="18" rx="1.5"/><path d="M18.3 18h1.4"/>' },
  'wallet-vers-compte': { d: '<rect x="2" y="3" width="6" height="18" rx="1.5"/>', l: '<rect x="2" y="3" width="6" height="18" rx="1.5"/><path d="M4.3 18h1.4"/><path d="M9.5 12H12M11 10l2 2-2 2"/>' + banque(14, 6, 8) },
  'numero-telephone': { d: '<rect x="6" y="2" width="12" height="20" rx="2.5"/>', l: '<rect x="6" y="2" width="12" height="20" rx="2.5"/>' + [7, 10.5, 14].map(y => dots([9.5, 12, 14.5], y, 0.95)).join('') + '<path d="M10.5 18.5h3"/>' },

  // ---- bourse et investissement
  'bourse-hausse': { d: '<path d="M7 15l4-4 3 3 6-6V20H7Z"/>', l: '<path d="M3 3v17.5h18"/><path d="M7 15l4-4 3 3 6-6"/><path d="M15.5 8H20v4.5"/>' },
  'bourse-baisse': { d: '<path d="M7 8l4 4 3-3 6 6v5H7Z"/>', l: '<path d="M3 3v17.5h18"/><path d="M7 8l4 4 3-3 6 6"/><path d="M15.5 15H20v-4.5"/>' },
  'cours-action': { d: '<rect x="10" y="8" width="4" height="9" rx="1"/>', l: '<path d="M6 3v4M6 15v5M12 4v4M12 17v4M18 2v3M18 13v4"/><rect x="4" y="7" width="4" height="8" rx="1"/><rect x="10" y="8" width="4" height="9" rx="1"/><rect x="16" y="5" width="4" height="8" rx="1"/>' },
  'ordre-achat': { d: '<rect x="2.5" y="3.5" width="19" height="17" rx="2"/>', l: '<rect x="2.5" y="3.5" width="19" height="17" rx="2"/><path d="M12 16.5v-9M8.5 11 12 7.5l3.5 3.5"/>' },
  'ordre-vente': { d: '<rect x="2.5" y="3.5" width="19" height="17" rx="2"/>', l: '<rect x="2.5" y="3.5" width="19" height="17" rx="2"/><path d="M12 7.5v9M8.5 13 12 16.5l3.5-3.5"/>' },
  'portefeuille-titres': { d: '<path d="M15 2.5A6.5 6.5 0 0 1 21.5 9H15Z"/>', l: '<path d="M12 4a9 9 0 1 0 9 9h-9Z"/><path d="M15 2.5A6.5 6.5 0 0 1 21.5 9H15Z"/>' },
  'dividende': { d: '<ellipse cx="10" cy="6.5" rx="7" ry="3"/>', l: '<ellipse cx="10" cy="6.5" rx="7" ry="3"/><path d="M3 6.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/><path d="M3 11.5v5c0 1.7 3.1 3 7 3 .9 0 1.8-.1 2.6-.2"/><path d="M19 14v7M15.5 17.5h7"/>' },
  'alerte-cours': { d: '<path d="M5.5 16.5V11a6.5 6.5 0 0 1 13 0v5.5l1.5 2H4Z"/>', l: '<path d="M5.5 16.5V11a6.5 6.5 0 0 1 13 0v5.5l1.5 2H4Z"/><path d="M10 21.5h4"/><path d="M8.5 13l2.5-2.5 1.5 1.5 3-3"/>' },

  // ---- application mobile
  'notification': { d: '<circle cx="17.5" cy="6" r="3.5"/>', l: '<path d="M13.5 3H7.5A2.5 2.5 0 0 0 5 5.5v14A2.5 2.5 0 0 0 7.5 22h8a2.5 2.5 0 0 0 2.5-2.5V11"/><path d="M10 18.5h3"/><circle cx="17.5" cy="6" r="3.5"/>' },
  'face-id': { d: '', l: '<path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/><path d="M9 9v1.5M15 9v1.5"/><path d="M12 9v4h-1"/><path d="M9 16a4.2 4.2 0 0 0 6 0"/>' },
  'empreinte': { d: '', l: '<path d="M12 11.5v2.5a8 8 0 0 1-1.6 4.8"/><path d="M8.6 9.6A3.6 3.6 0 0 1 15.5 11v2.5a11 11 0 0 1-.9 4.4"/><path d="M5.6 8.2A7 7 0 0 1 19 11.5V13"/><path d="M8.5 13v1a7 7 0 0 1-1.4 4.2"/><path d="M4.5 12v1.5M18.7 16.5a15 15 0 0 1-.7 2.5"/><path d="M8 4.3A9 9 0 0 1 16.5 4.5"/>' },
  'paiement-qr': { d: '<rect x="6.5" y="6.5" width="11" height="11" rx="1"/>', l: '<path d="M3 7V4.5A1.5 1.5 0 0 1 4.5 3H7M17 3h2.5A1.5 1.5 0 0 1 21 4.5V7M21 17v2.5a1.5 1.5 0 0 1-1.5 1.5H17M7 21H4.5A1.5 1.5 0 0 1 3 19.5V17"/>' + f('<rect x="7" y="7" width="4" height="4" rx=".6"/><rect x="13" y="7" width="4" height="4" rx=".6"/><rect x="7" y="13" width="4" height="4" rx=".6"/><rect x="13.5" y="13.5" width="1.5" height="1.5"/><rect x="15.5" y="15.5" width="1.5" height="1.5"/>') + '<path d="M2 12h20"/>' },
  'paiement-mobile': { d: '<rect x="3" y="3.5" width="10" height="17" rx="2"/>', l: '<rect x="3" y="3.5" width="10" height="17" rx="2"/><path d="M7 17h2"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>' },
  'carte-virtuelle': { d: '<rect x="3" y="9" width="12" height="8" rx="1.5"/>', l: '<path d="M9 6V4.5A2.5 2.5 0 0 1 11.5 2h5A2.5 2.5 0 0 1 19 4.5v15a2.5 2.5 0 0 1-2.5 2.5h-5A2.5 2.5 0 0 1 9 19.5V19"/><path d="M13 18.5h2"/><rect x="3" y="9" width="12" height="8" rx="1.5"/><path d="M3 12h12"/>' },
  'envoi-argent': { d: '<circle cx="8" cy="7.5" r="3.5"/>', l: '<circle cx="8" cy="7.5" r="3.5"/><path d="M2 20.5a6 6 0 0 1 12 0"/><path d="M15 13h7M19 10l3 3-3 3"/>' },
  'objectif-epargne': { d: '<circle cx="11" cy="13" r="8.5"/>', l: '<circle cx="11" cy="13" r="8.5"/><circle cx="11" cy="13" r="4.5"/><path d="M11 13l8.5-8.5"/><path d="M16.5 2.5v4.5H21"/>' },

  // ---- navigation et états
  'langue': { d: '<circle cx="12" cy="12" r="10"/>', l: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20a15 15 0 0 1 0-20"/>' },
  'valider': { d: '<rect x="2.5" y="2.5" width="19" height="19" rx="4"/>', l: '<rect x="2.5" y="2.5" width="19" height="19" rx="4"/><path d="M7.5 12.5l3 3 6-6.5"/>' },
  'corriger': { d: '<path d="M8.5 5H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8.5L2 12Z"/>', l: '<path d="M8.5 5H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8.5L2 12Z"/><path d="M11.5 9.5l5 5M16.5 9.5l-5 5"/>' },
  'annuler': { d: '<rect x="2.5" y="2.5" width="19" height="19" rx="4"/>', l: '<rect x="2.5" y="2.5" width="19" height="19" rx="4"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7"/>' },
  'retour': { d: '', l: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>' },
  'patienter': { d: '<path d="M7 2c0 5 5 6 5 10s-5 5-5 10h10c0-5-5-6-5-10s5-5 5-10Z"/>', l: '<path d="M5.5 2h13M5.5 22h13"/><path d="M7 2c0 5 5 6 5 10s-5 5-5 10M17 2c0 5-5 6-5 10s5 5 5 10"/>' + f('<path d="M9.3 19.8 12 16.2l2.7 3.6Z"/>') },
  'succes': { d: '<circle cx="12" cy="12" r="10"/>', l: '<circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/>' },
  'attention': { d: '<path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>', l: '<path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4.5"/>' + dots([12], 17, 1.1) },
  'hors-service': { d: '<rect x="8" y="5" width="8" height="6.5" rx="1"/>', l: '<rect x="5" y="2" width="14" height="20" rx="2"/><rect x="8" y="5" width="8" height="6.5" rx="1"/><path d="M10.5 7l3 2.5M13.5 7l-3 2.5"/><path d="M9 15h6"/>' + dots([9.5, 12, 14.5], 18.5, 0.9) },
  'delai-depasse': { d: '<circle cx="11" cy="13" r="8"/>', l: '<circle cx="11" cy="13" r="8"/><path d="M11 9v4l2.5 2"/><path d="M19.5 2v5M17 4.5h5"/>' },
  'aide': { d: '<circle cx="12" cy="12" r="10"/>', l: '<circle cx="12" cy="12" r="10"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.4"/>' + dots([12], 17, 1.1) },
  'audio': { d: '<rect x="3" y="14" width="4.5" height="7" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="7" rx="1.5"/>', l: '<path d="M3 17v-4a9 9 0 0 1 18 0v4"/><rect x="3" y="14" width="4.5" height="7" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="7" rx="1.5"/>' },
  'guichet': { d: '<rect x="7" y="5" width="10" height="7" rx="1"/>', l: '<rect x="4" y="2" width="16" height="20" rx="2"/><rect x="7" y="5" width="10" height="7" rx="1"/><path d="M7.5 15.5h4M7.5 19h9"/>' + dots([15, 17], 15.5, 0.8) },
};

// Styles : une forme (arrondie ou nette) × une graisse, plus le duotone de chaque forme.
export const GRAISSES = { fin: 1.25, leger: 1.5, regulier: 2, gras: 2.5, noir: 3 };
export const FORMES = ['arrondi', 'net'];
export const STYLES = [
  ...FORMES.flatMap(f => Object.keys(GRAISSES).map(g => `${f}-${g}`)),
  ...FORMES.map(f => `${f}-duotone`),
];

/** Forme nette : extrémités carrées, angles vifs, rayons des rectangles réduits. */
const nette = corps => corps.replace(/ rx="([\d.]+)"/g, (m, r) => ` rx="${Math.min(+r, 0.75)}"`);

export function svg2d(slug, style = 'arrondi-regulier') {
  const [forme, g] = style.split('-');
  const i = icones2d[slug];
  const duotone = g === 'duotone';
  const graisse = duotone ? GRAISSES.regulier : GRAISSES[g];
  const net = forme === 'net';
  const coins = net ? 'stroke-linecap="square" stroke-linejoin="miter" stroke-miterlimit="4"' : 'stroke-linecap="round" stroke-linejoin="round"';
  let corps = i.l.replace(/ class="f"/g, ' fill="currentColor" stroke="none"');
  let duo = duotone && i.d ? `<g fill="currentColor" fill-opacity=".16" stroke="none">${i.d}</g>` : '';
  if (net) { corps = nette(corps); duo = nette(duo); }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${graisse}" ${coins}>${duo}${corps}</svg>`;
}
