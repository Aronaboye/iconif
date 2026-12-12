/**
 * Générateur d'écrans de GAB : modèles d'écrans numérotés (PIC…), dessinés sur un canevas à la
 * taille de l'écran du guichet, puis encodés en PNG ou BMP. Disposition inspirée des écrans réels
 * conçus par Arona pour BSIC et Afrika Banque : bandeau à la couleur de la banque, filigrane,
 * « ATTENTION » / icône / message / question, touches de fonction sur les bords (FDK), alignées
 * sur les touches physiques du guichet.
 */
import { type Collection, type OptionsIllu, type Style, illuUrl, svgUrl, webpUrl } from './api';
import { imageRecoloree } from './recolor';

export type Mise = 'message' | 'code' | 'montants' | 'langue';
export type Langue = 'fr' | 'en';

interface Texte { titre?: string; message: string; question?: string; }

export interface Ecran {
  id: string;            // numéro d'écran (configuration NDC de la banque : modifiable)
  nom: string;           // libellé dans la liste
  mise: Mise;
  icone: string;
  fr: Texte;
  en: Texte;
  /** touches de fonction : 4 emplacements par côté, de haut en bas ('' = vide) */
  gauche?: [string, string][];  // [fr, en]
  droite?: [string, string][];
}

const NON: [string, string] = ['NON', 'NO'];
const OUI: [string, string] = ['OUI', 'YES'];
const V: [string, string] = ['', ''];
const ouiNon = { gauche: [V, V, V, NON], droite: [V, V, V, OUI] };

/** Le parcours d'un guichet, dans l'ordre où le client le rencontre. */
export const ECRANS: Ecran[] = [
  { id: 'PIC071', nom: 'Accueil', mise: 'message', icone: 'carte-inserer',
    fr: { titre: 'Bienvenue', message: 'Des services bancaires simples et rapides, 24 h/24 et 7 j/7', question: 'Veuillez insérer votre carte' },
    en: { titre: 'Welcome', message: 'Simple and fast banking services, available 24/7', question: 'Please insert your card' } },
  { id: 'PIC200', nom: 'Choix de la langue', mise: 'langue', icone: 'langue',
    fr: { message: 'Veuillez sélectionner la langue de votre choix', question: 'Please select your language' },
    en: { message: 'Please select your language', question: 'Veuillez sélectionner la langue de votre choix' },
    droite: [V, V, ['Français', 'Français'], ['English', 'English']] },
  { id: 'PIC025', nom: 'Code confidentiel', mise: 'code', icone: 'code-saisir',
    fr: { message: 'Veuillez saisir votre code confidentiel', question: 'Cachez le clavier avec votre main' },
    en: { message: 'Please enter your PIN', question: 'Cover the keypad with your hand' },
    gauche: [V, V, V, ['Annuler', 'Cancel']], droite: [V, V, V, ['Valider', 'Confirm']] },
  { id: 'PIC117', nom: 'Retrait : montants', mise: 'montants', icone: 'billets-prendre',
    fr: { titre: 'Retrait', message: 'Faites votre choix' },
    en: { titre: 'Withdrawal', message: 'Make your choice' },
    gauche: [['5 000 FCFA', '5,000 FCFA'], ['10 000 FCFA', '10,000 FCFA'], ['20 000 FCFA', '20,000 FCFA'], ['30 000 FCFA', '30,000 FCFA']],
    droite: [['40 000 FCFA', '40,000 FCFA'], ['50 000 FCFA', '50,000 FCFA'], ['Autres montants', 'Other amount'], ['Solde', 'Balance']] },
  { id: 'PIC036', nom: 'Veuillez patienter', mise: 'message', icone: 'patienter',
    fr: { message: 'Veuillez patienter, nous traitons votre transaction' },
    en: { message: 'Please wait, we are processing your transaction' } },
  { id: 'PIC046', nom: 'Transaction approuvée', mise: 'message', icone: 'carte-retirer',
    fr: { titre: 'Transaction approuvée', message: 'Veuillez retirer votre carte', question: 'et attendre vos billets' },
    en: { titre: 'Transaction approved', message: 'Please take your card', question: 'and wait for your cash' } },
  { id: 'PIC065', nom: 'Prendre les billets', mise: 'message', icone: 'billets-prendre',
    fr: { message: 'Veuillez prendre vos billets', question: 'Voulez-vous continuer ?' },
    en: { message: 'Please take your cash', question: 'Do you want to continue?' }, ...ouiNon },
  { id: 'PIC150', nom: 'Ticket ou non', mise: 'message', icone: 'ticket-choix',
    fr: { message: 'Voulez-vous un ticket ?' },
    en: { message: 'Would you like a receipt?' }, ...ouiNon },
  { id: 'PIC014', nom: 'Prendre le ticket', mise: 'message', icone: 'ticket-prendre',
    fr: { message: 'Votre demande a été traitée avec succès', question: 'Veuillez prendre votre ticket' },
    en: { message: 'Your request has been processed', question: 'Please take your receipt' } },
  { id: 'PIC016', nom: 'Opération terminée', mise: 'message', icone: 'succes',
    fr: { message: 'Opération terminée avec succès', question: 'Voulez-vous effectuer une autre opération ?' },
    en: { message: 'Transaction completed successfully', question: 'Would you like another transaction?' }, ...ouiNon },
  { id: 'PIC110', nom: 'Merci de votre visite', mise: 'message', icone: 'succes',
    fr: { message: 'Merci de votre visite', question: 'Veuillez récupérer votre carte' },
    en: { message: 'Thank you for your visit', question: 'Please take your card' } },
  { id: 'PIC000', nom: 'Délai dépassé', mise: 'message', icone: 'delai-depasse',
    fr: { titre: 'Attention', message: 'Délai dépassé', question: 'Voulez-vous plus de temps ?' },
    en: { titre: 'Attention', message: 'Time out', question: 'Do you need more time?' }, ...ouiNon },
  { id: 'PIC012', nom: 'Transaction annulée', mise: 'message', icone: 'carte-retirer',
    fr: { titre: 'Attention', message: 'Transaction annulée', question: 'Veuillez retirer votre carte' },
    en: { titre: 'Attention', message: 'Transaction cancelled', question: 'Please take your card' } },
  { id: 'PIC017', nom: 'Opération non acceptée', mise: 'message', icone: 'annuler',
    fr: { message: 'Opération non acceptée', question: 'Voulez-vous continuer ?' },
    en: { message: 'Transaction declined', question: 'Do you want to continue?' }, ...ouiNon },
  { id: 'PIC082', nom: 'Carte illisible', mise: 'message', icone: 'carte-invalide',
    fr: { titre: 'Attention', message: 'Votre carte est illisible', question: 'Veuillez retirer votre carte et contacter votre agence' },
    en: { titre: 'Attention', message: 'Your card cannot be read', question: 'Please take your card and contact your branch' } },
  { id: 'PIC103', nom: 'Carte capturée', mise: 'message', icone: 'carte-retenue',
    fr: { titre: 'Attention', message: 'Votre carte est capturée', question: 'Merci de vous adresser à votre agence' },
    en: { titre: 'Attention', message: 'Your card has been retained', question: 'Please contact your branch' } },
  { id: 'PIC037', nom: 'Réseau indisponible', mise: 'message', icone: 'attention',
    fr: { titre: 'Attention', message: 'Réseau temporairement indisponible', question: 'Veuillez réessayer plus tard' },
    en: { titre: 'Attention', message: 'Network temporarily unavailable', question: 'Please try again later' } },
  { id: 'PIC098', nom: 'Maintenance', mise: 'message', icone: 'hors-service',
    fr: { message: 'Guichet automatique en mode maintenance', question: 'Veuillez patienter' },
    en: { message: 'This ATM is under maintenance', question: 'Please wait' } },
];

export interface Reglages {
  banque: string;
  slogan: string;
  couleur: string;       // couleur de la banque : bandeau, titres, touches, teinte des icônes 3D
  accent: string;        // accent des icônes 3D
  langue: Langue;
  rendu: '2d' | '3d' | 'illu';
  collection: Collection;
  illu?: OptionsIllu;   // style illustration (ADR-021), options appliquées par l'API
  style: Style;
  largeur: number;       // 800 ou 1024
  dispo3d: (slug: string, c: Collection) => boolean;
  filigrane?: string;    // texte de démonstration (offre Libre)
}

// ---- dessin -------------------------------------------------------------------------------

const charger = (src: string) => new Promise<HTMLImageElement>((ok, ko) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = ko;
  i.src = src;
});

const cacheSvg = new Map<string, Promise<string>>();
async function imageIcone(slug: string, r: Reglages): Promise<HTMLImageElement> {
  if (r.rendu === '3d' && r.dispo3d(slug, r.collection)) {
    // la collection Réel garde ses matières d'origine (ADR-015) : pas de recoloration
    if (r.collection === 'reel') return charger(webpUrl(slug, 'reel'));
    return charger(await imageRecoloree(webpUrl(slug, r.collection), r.couleur, r.accent));
  }
  if (r.rendu === 'illu') {
    const u = illuUrl(slug, r.illu);
    if (!cacheSvg.has(u)) cacheSvg.set(u, fetch(u).then(x => x.text()));
    const svg = (await cacheSvg.get(u)!).replace('width="200" height="200"', 'width="480" height="480"');
    return charger('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
  }
  const url = svgUrl(slug, r.style);
  if (!cacheSvg.has(url)) cacheSvg.set(url, fetch(url).then(x => x.text()));
  const corps = await cacheSvg.get(url)!;
  const svg = corps.replace('width="24" height="24"', 'width="480" height="480"').replaceAll('currentColor', r.couleur);
  return charger('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
}

function lignes(ctx: CanvasRenderingContext2D, texte: string, largeur: number): string[] {
  const mots = texte.split(' '), out: string[] = [];
  let l = '';
  for (const m of mots) {
    const essai = l ? l + ' ' + m : m;
    if (ctx.measureText(essai).width > largeur && l) { out.push(l); l = m; } else l = essai;
  }
  if (l) out.push(l);
  return out;
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[]) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

const TITRE = '"Cabinet Grotesk", "General Sans", Arial, sans-serif';
const TEXTE = '"General Sans", Arial, sans-serif';

/** Dessine l'écran sur un canevas de r.largeur × (r.largeur × 3/4). */
export async function dessiner(canvas: HTMLCanvasElement, e: Ecran, r: Reglages) {
  await Promise.all([
    document.fonts.load(`700 40px ${TITRE}`), document.fonts.load(`600 20px ${TEXTE}`), document.fonts.load(`500 14px ${TEXTE}`),
  ]).catch(() => undefined);
  const icone = await imageIcone(e.icone, r).catch(() => null);

  const W = r.largeur, H = Math.round(W * 3 / 4), k = W / 800;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(k, 0, 0, k, 0, 0);       // on dessine en coordonnées 800 × 600
  const t = e[r.langue];
  const c = r.couleur;

  // fond + filigrane (losange arrondi, comme le logo en filigrane des écrans réels)
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 800, 600);
  ctx.save();
  ctx.translate(400, 345); ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = c; ctx.globalAlpha = 0.06; ctx.lineWidth = 46;
  rr(ctx, -170, -170, 340, 340, 70); ctx.stroke();
  ctx.lineWidth = 22; rr(ctx, -95, -95, 190, 190, 36); ctx.stroke();
  ctx.restore();

  // bandeau
  ctx.fillStyle = c;
  ctx.fillRect(0, 0, 800, 78);
  ctx.fillStyle = '#FFFFFF';
  rr(ctx, 24, 17, 44, 44, 10); ctx.fill();
  ctx.fillStyle = c; ctx.font = `700 26px ${TITRE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText((r.banque.trim()[0] || 'B').toUpperCase(), 46, 40);
  ctx.textAlign = 'left'; ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 22px ${TITRE}`; ctx.fillText(r.banque.toUpperCase().slice(0, 40), 84, r.slogan ? 32 : 40);
  if (r.slogan) { ctx.globalAlpha = 0.82; ctx.font = `500 13px ${TEXTE}`; ctx.fillText(r.slogan.toUpperCase().slice(0, 70), 84, 54); ctx.globalAlpha = 1; }

  // touches de fonction (FDK) : 4 par côté, à hauteur des touches physiques
  const fdkY = [150, 252, 354, 456];
  const avecGauche = e.gauche?.some(g => g[0]), avecDroite = e.droite?.some(g => g[0]);
  const touche = (libelle: string, y: number, cote: 'g' | 'd') => {
    if (!libelle) return;
    const w = 214, h = 60, x = cote === 'g' ? 0 : 800 - w;
    ctx.fillStyle = c;
    rr(ctx, x, y, w, h, cote === 'g' ? [0, 12, 12, 0] : [12, 0, 0, 12]);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle';
    let fs = 19;
    do { ctx.font = `700 ${fs}px ${TEXTE}`; } while (ctx.measureText(libelle.toUpperCase() + '  »').width > w - 36 && --fs > 11);
    if (cote === 'g') { ctx.textAlign = 'left'; ctx.fillText('«  ' + libelle.toUpperCase(), 20, y + h / 2 + 1); }
    else { ctx.textAlign = 'right'; ctx.fillText(libelle.toUpperCase() + '  »', 780, y + h / 2 + 1); }
  };
  e.gauche?.forEach((g, i) => touche(g[r.langue === 'fr' ? 0 : 1], fdkY[i], 'g'));
  e.droite?.forEach((g, i) => touche(g[r.langue === 'fr' ? 0 : 1], fdkY[i], 'd'));

  // zone centrale
  const x0 = avecGauche ? 230 : 70, x1 = avecDroite ? 570 : 730, cx = (x0 + x1) / 2, larg = x1 - x0;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';

  if (e.mise === 'montants') {
    ctx.fillStyle = c; ctx.font = `700 38px ${TITRE}`; ctx.fillText((t.titre ?? '').toUpperCase(), 400, 128);
    ctx.fillStyle = '#1C1C1E'; ctx.font = `600 22px ${TEXTE}`; ctx.fillText(t.message, 400, 160);
    if (icone) ctx.drawImage(icone, 400 - 75, 250, 150, 150);
  } else {
    // pile : titre, icône, message, question — centrée verticalement entre le bandeau et le bas
    ctx.font = `700 34px ${TITRE}`;
    const mMsg = lignes(ctx, t.message.toUpperCase(), larg);
    ctx.font = `700 24px ${TEXTE}`;
    const mQ = t.question ? lignes(ctx, t.question, larg) : [];
    const tailleIcone = e.mise === 'code' ? 120 : 150;
    const hChamp = e.mise === 'code' ? 74 : 0;
    const h = (t.titre ? 48 : 0) + tailleIcone + 24 + mMsg.length * 40 + hChamp + (mQ.length ? 14 + mQ.length * 32 : 0);
    let y = 78 + (522 - h) / 2;
    if (t.titre) { ctx.fillStyle = c; ctx.font = `700 34px ${TITRE}`; ctx.fillText(t.titre.toUpperCase(), cx, y + 32); y += 48; }
    if (icone) ctx.drawImage(icone, cx - tailleIcone / 2, y, tailleIcone, tailleIcone);
    y += tailleIcone + 24;
    ctx.fillStyle = '#1C1C1E'; ctx.font = `700 30px ${TITRE}`;
    for (const l of mMsg) { ctx.fillText(l, cx, y + 30); y += 40; }
    if (e.mise === 'code') {
      const w = 260; ctx.fillStyle = '#EEF0F4';
      rr(ctx, cx - w / 2, y + 10, w, 54, 10); ctx.fill();
      ctx.fillStyle = c; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx - 66 + i * 44, y + 37, 9, 0, Math.PI * 2); ctx.fill(); }
      y += hChamp;
    }
    if (mQ.length) { y += 14; ctx.fillStyle = c; ctx.font = `700 24px ${TEXTE}`; for (const l of mQ) { ctx.fillText(l, cx, y + 24); y += 32; } }
  }

  // démonstration (offre Libre) : bande en bas
  if (r.filigrane) {
    ctx.globalAlpha = 0.9; ctx.fillStyle = '#0B0B0C'; ctx.fillRect(0, 572, 800, 28); ctx.globalAlpha = 1;
    ctx.fillStyle = '#FFFFFF'; ctx.font = `500 13px ${TEXTE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(r.filigrane, 400, 586);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// ---- encodage -----------------------------------------------------------------------------

/** BMP 24 bits (lignes de bas en haut, complétées à 4 octets) : le format que lisent les GAB. */
export function versBmp(canvas: HTMLCanvasElement): Blob {
  const w = canvas.width, h = canvas.height;
  const px = canvas.getContext('2d')!.getImageData(0, 0, w, h).data;
  const ligne = Math.ceil((w * 3) / 4) * 4, taille = 54 + ligne * h;
  const b = new DataView(new ArrayBuffer(taille));
  b.setUint8(0, 0x42); b.setUint8(1, 0x4d); b.setUint32(2, taille, true); b.setUint32(10, 54, true);
  b.setUint32(14, 40, true); b.setInt32(18, w, true); b.setInt32(22, h, true); b.setUint16(26, 1, true); b.setUint16(28, 24, true);
  b.setUint32(34, ligne * h, true); b.setInt32(38, 2835, true); b.setInt32(42, 2835, true);
  for (let y = 0; y < h; y++) {
    const o = 54 + (h - 1 - y) * ligne;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      b.setUint8(o + x * 3, px[i + 2]); b.setUint8(o + x * 3 + 1, px[i + 1]); b.setUint8(o + x * 3 + 2, px[i]);
    }
  }
  return new Blob([b.buffer], { type: 'image/bmp' });
}

export const versPng = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((ok, ko) => canvas.toBlob(x => (x ? ok(x) : ko(new Error('png'))), 'image/png'));

// ZIP sans compression (méthode « stored ») : assez pour livrer tout le parcours d'un coup.
const TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (d: Uint8Array) => { let c = 0xffffffff; for (const o of d) c = TABLE[(c ^ o) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

export async function versZip(fichiers: { nom: string; blob: Blob }[]): Promise<Blob> {
  const enc = new TextEncoder(), morceaux: BlobPart[] = [], central: Uint8Array<ArrayBuffer>[] = [];
  let decalage = 0;
  for (const f of fichiers) {
    const data = new Uint8Array(await f.blob.arrayBuffer()), nom = new Uint8Array(enc.encode(f.nom)), crc = crc32(data);
    const tete = new DataView(new ArrayBuffer(30));
    tete.setUint32(0, 0x04034b50, true); tete.setUint16(4, 20, true); tete.setUint32(14, crc, true);
    tete.setUint32(18, data.length, true); tete.setUint32(22, data.length, true); tete.setUint16(26, nom.length, true);
    morceaux.push(tete.buffer, nom, data);
    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true); cd.setUint16(4, 20, true); cd.setUint16(6, 20, true); cd.setUint32(16, crc, true);
    cd.setUint32(20, data.length, true); cd.setUint32(24, data.length, true); cd.setUint16(28, nom.length, true); cd.setUint32(42, decalage, true);
    const entree = new Uint8Array(46 + nom.length); entree.set(new Uint8Array(cd.buffer)); entree.set(nom, 46);
    central.push(entree);
    decalage += 30 + nom.length + data.length;
  }
  const tailleCd = central.reduce((s, x) => s + x.length, 0);
  const fin = new DataView(new ArrayBuffer(22));
  fin.setUint32(0, 0x06054b50, true); fin.setUint16(8, fichiers.length, true); fin.setUint16(10, fichiers.length, true);
  fin.setUint32(12, tailleCd, true); fin.setUint32(16, decalage, true);
  return new Blob([...morceaux, ...central, fin.buffer], { type: 'application/zip' });
}

export function telecharger(blob: Blob, nom: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nom; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
