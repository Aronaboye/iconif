/** Types, constantes et adresses de l'API, communs au serveur et au navigateur (ADR-016). */

export interface Famille { id: string; nom: string; }
export interface Icone { slug: string; famille: string; nom: string; consigne: string; priorite: number; a3d: boolean; collections: Collection[]; motsCles?: string[]; }
export interface Catalogue { familles: Famille[]; icones: Icone[]; }
export interface Moi { email: string; nom: string; offre: 'LIBRE' | 'PRO' | 'STUDIO'; valableJusquAu: string | null; admin: boolean; }
export type Forme = 'arrondi' | 'net';
export type Graisse = 'fin' | 'leger' | 'regulier' | 'gras' | 'noir' | 'duotone';
export type Style = `${Forme}-${Graisse}`;
export type Collection = 'argile' | 'bloc' | 'satin' | 'verre' | 'reel';

export type Rendu = '2d' | '3d' | 'illu' | 'scene';

/** Scènes illustrées dessinées à la main, offre Studio (ADR-024) ; aperçu public en 320 px. */
export const SCENES = ['carte-inserer', 'billets-prendre', 'code-saisir', 'solde', 'bourse-hausse', 'paiement-qr', 'envoi-argent', 'face-id', 'carte-sans-contact', 'empreinte', 'objectif-epargne', 'notification'] as const;
export const sceneUrl = (slug: string) => `/api/icones/${slug}/scene.png?v=2`; // v : couleurs de marque (ADR-025)

/** Style illustration (ADR-021) : couleurs (fond, forte, claire), trait, fond, ombre, décor, hachures. */
export interface OptionsIllu { f: string; a: string; c: string; trait: 'fin' | 'moyen' | 'epais'; fond: 'plein' | 'cadre' | 'aucun'; ombre: boolean; decor: boolean; hachures: boolean; }
// palette par défaut = couleurs de la marque (ADR-027) ; Lilas reste au choix
export const ILLU_DEFAUT: OptionsIllu = { f: '#13357A', a: '#0B1F4A', c: '#DCEEB1', trait: 'moyen', fond: 'plein', ombre: true, decor: true, hachures: true };
export const PALETTES_ILLU: { nom: string; f: string; a: string; c: string }[] = [
  { nom: 'Bleu et lime', f: '#13357A', a: '#0B1F4A', c: '#DCEEB1' },
  { nom: 'Vert et or', f: '#13805D', a: '#0B4F3A', c: '#F3C64A' },
  { nom: 'Bleu banque', f: '#3F6FD0', a: '#0B3D91', c: '#F2A900' },
  { nom: 'Corail', f: '#F0875F', a: '#A8391A', c: '#FFD6C4' },
  { nom: 'Lilas', f: '#7F78FF', a: '#3D2FD1', c: '#C9C4FF' },
  { nom: 'Rouge', f: '#E8463A', a: '#7A1712', c: '#FFD9A0' },
];

export interface ExportDemande {
  slugs: string[]; rendu: Rendu; style: Style; couleur: string; fond: string | null;
  taille: number; format: 'svg' | 'png' | 'bmp' | 'gif'; gabarit: 'icone' | '800x600' | '1024x768';
  teinte?: string; accent?: string; collection?: Collection; variante?: string; illu?: OptionsIllu;
}

export const FORMES: { id: Forme; nom: string }[] = [{ id: 'arrondi', nom: 'Arrondi' }, { id: 'net', nom: 'Net' }];
export const GRAISSES: { id: Graisse; nom: string; trait?: string }[] = [
  { id: 'fin', nom: 'Fin', trait: '1,25' }, { id: 'leger', nom: 'Léger', trait: '1,5' }, { id: 'regulier', nom: 'Régulier', trait: '2' },
  { id: 'gras', nom: 'Gras', trait: '2,5' }, { id: 'noir', nom: 'Noir', trait: '3' }, { id: 'duotone', nom: 'Duotone' },
];
export const STYLES: { id: Style; nom: string }[] = FORMES.flatMap(f => GRAISSES.map(g => ({ id: `${f.id}-${g.id}` as Style, nom: `${f.nom} ${g.nom.toLowerCase()}` })));

/** Collections 3D : même icône, plusieurs traitements. */
export const COLLECTIONS: { id: Collection; nom: string; description: string }[] = [
  { id: 'argile', nom: 'Argile', description: 'Pâte mate, formes douces. La collection de référence.' },
  { id: 'bloc', nom: 'Bloc', description: 'Gras et gonflé, lisible de loin sur les petits écrans.' },
  { id: 'satin', nom: 'Satin', description: 'Arêtes nettes, proportions fines, finition satinée.' },
  { id: 'verre', nom: 'Verre', description: 'Verre teinté et métal brossé, le rendu le plus premium.' },
  { id: 'reel', nom: 'Réel', description: 'Rendu photoréaliste du vrai matériel, matières d’origine.' },
];

/** Collection « Réel » (ADR-015) : mise en scène, vue et design de carte. `pre` = pré-rendu ; le reste se commande (Studio). */
export const MISES_REEL = [
  { id: 'engagee', nom: 'Carte engagée' }, { id: 'deux-fleches', nom: 'Deux flèches' }, { id: 'chevrons', nom: 'Chevrons' },
  { id: 'trajectoire', nom: 'Trajectoire' }, { id: 'fente-lumineuse', nom: 'Fente lumineuse' }, { id: 'fleche-courbe', nom: 'Flèche courbe' },
] as const;
/** Mises en scène rendues pour chaque icône Réel, avec leur libellé ; `carte` : le design de carte s'applique. */
export const REEL_PAR_ICONE: Record<string, { mises: { id: MiseReel; nom: string }[]; carte: boolean }> = {
  'carte-inserer': { mises: [...MISES_REEL], carte: true },
  'billets-prendre': { mises: [{ id: 'engagee', nom: 'Billets présentés' }, { id: 'chevrons', nom: 'Chevrons' }, { id: 'fente-lumineuse', nom: 'Fente lumineuse' }], carte: false },
  'code-saisir': { mises: [{ id: 'engagee', nom: 'Clavier' }, { id: 'chevrons', nom: 'Chevrons' }, { id: 'fente-lumineuse', nom: 'Clavier lumineux' }], carte: false },
  'carte-retirer': { mises: [{ id: 'engagee', nom: 'Carte rendue' }, { id: 'chevrons', nom: 'Chevrons' }, { id: 'fente-lumineuse', nom: 'Fente lumineuse' }], carte: false },
  'carte-sans-contact': { mises: [{ id: 'engagee', nom: 'Carte approchée' }, { id: 'chevrons', nom: 'Ondes' }, { id: 'fente-lumineuse', nom: 'Lecteur lumineux' }], carte: false },
};
/** Toutes les autres icônes : la plaque du guichet, gravée ou rétroéclairée (ADR-031). */
export const REEL_PLAQUE: { mises: { id: MiseReel; nom: string }[]; carte: boolean } = {
  mises: [{ id: 'engagee', nom: 'Plaque' }, { id: 'fente-lumineuse', nom: 'Rétroéclairée' }], carte: false,
};
export const reelDe = (slug: string) => REEL_PAR_ICONE[slug] ?? REEL_PLAQUE;
/** Perspective (ADR-031) : 5 angles × 3 hauteurs, rendus pour la mise par défaut et la carte « Sobre ». */
export const ANGLES_REEL = [
  { id: 'gauche-fort', nom: 'Gauche +', long: 'très à gauche' }, { id: 'gauche', nom: 'Gauche', long: 'trois-quarts gauche' },
  { id: 'face', nom: 'Face', long: 'de face' },
  { id: 'droite', nom: 'Droite', long: 'trois-quarts droite' }, { id: 'droite-fort', nom: 'Droite +', long: 'très à droite' },
] as const;
export const HAUTEURS_REEL = [{ id: 'bas', nom: 'Basse' }, { id: '', nom: 'Normale' }, { id: 'haut', nom: 'Plongée' }] as const;
export type AngleReel = typeof ANGLES_REEL[number]['id'];
export type HauteurReel = typeof HAUTEURS_REEL[number]['id'];
export const vueDe = (a: AngleReel, h: HauteurReel) => (h ? `${a}-${h}` : a);
export const VUES_REEL = [
  { id: 'gauche', nom: 'Gauche', long: 'trois-quarts gauche' },
  { id: 'face', nom: 'Face', long: 'de face' },
  { id: 'droite', nom: 'Droite', long: 'trois-quarts droite' },
] as const;
export const DESIGNS_REEL = [
  { id: 'sobre', nom: 'Sobre', pre: true }, { id: 'guilloche', nom: 'Guilloché', pre: true },
  { id: 'bande', nom: 'Bicolore', pre: true }, { id: 'transparent', nom: 'Transparente', pre: true },
  { id: 'ondes', nom: 'Ondes', pre: false }, { id: 'facettes', nom: 'Losanges', pre: false }, { id: 'vertical', nom: 'Verticale', pre: false },
] as const;
export type MiseReel = typeof MISES_REEL[number]['id'];
export type VueReel = string;
export type DesignReel = typeof DESIGNS_REEL[number]['id'];
export const VARIANTE_REEL_DEFAUT = 'engagee--gauche--sobre';
export const varianteReel = (m: MiseReel, v: VueReel, d: DesignReel) => `${m}--${v}--${d}`;

export const API = '/api';
export const svgUrl = (slug: string, style: Style = 'arrondi-regulier') => `${API}/icones/${slug}/2d/${style}.svg`;
export const webpUrl = (slug: string, collection: Collection = 'argile', variante?: string) =>
  collection === 'reel' && variante && variante !== VARIANTE_REEL_DEFAUT
    ? `${API}/icones/${slug}/3d/reel/${variante}.webp`
    : `${API}/icones/${slug}/3d/${collection}.webp`;
export const illuUrl = (slug: string, o: OptionsIllu = ILLU_DEFAUT) => `${API}/icones/${slug}/illu.svg?` + new URLSearchParams({
  f: o.f.slice(1), a: o.a.slice(1), c: o.c.slice(1), trait: o.trait, fond: o.fond, ombre: String(o.ombre), decor: String(o.decor), hachures: String(o.hachures),
});
export const masque = (slug: string, style: Style = 'arrondi-regulier') => `url("${svgUrl(slug, style)}")`;
