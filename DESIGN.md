# DESIGN.md — ATM Studio (v7, 2026-12-12) — direction « Figma »

> Fait foi : `frontend-next/src/app/globals.css` et ADR-017. Source : `docs/design-figma.md` (getdesign.md « figma »), adaptée sans les marques Figma.

- **Cadre** : rail de navigation à gauche (gardé), toile blanche, encre noire. Pas de gris moyen pour le texte : la graisse porte la hiérarchie.
- **Actions** : rectangles (ADR-018). Principale noire (texte blanc), secondaire `#f7f7f5`. État choisi (filtres, segments) = noir. Magenta `#ff3d8b` : une seule action promotionnelle par page au plus.
- **Profondeur** : aucune ombre ; filets 1 px `#e6e6e6` (cartes, champs), `#f1f1f1` entre lignes de tableau. Ombre `0 4px 16px rgba(0,0,0,.06)` pour les menus flottants seulement.
- **Aplats pastel** (classe `.bloc lime|lilas|creme|menthe|rose|corail|marine`) : sections de récit, rayon 24, marge 48, un seul visible à la fois, blanc entre deux. Utilisés : parcours de l'accueil (lime), tickets (crème), questions des tarifs (lime), demande Studio (lilas).
- **Typographie** : Inter variable ; affiche de l'accueil jusqu'à 86 px, h1 40–64 px, h2 30–44 px en 340 avec approche négative ; h3 18 px en 540 ; chapô 20 px en 330 ; texte 16 px en 330 ; boutons 16 px en 480. JetBrains Mono en majuscules (approche +0,54 px) pour les étiquettes ; le ticket des tarifs aussi.
- **Angles** : droits partout, aucun bord arrondi (ADR-018) : boutons, champs, cartes, aplats, molette carrée à aiguille.
- **Focus** : contour 2 px noir ; champs : bordure noire + anneau 1 px.
- **Marque** (ADR-020, ADR-022) : lime `#dceeb1` (rail actif, étiquettes, aplats, promo, boutons sur marine, focus) et bleu banque `#13357a` (action, liens, logo et offres ; ADR-025, ADR-027 ; ex-marine `#1f1d3d`). Lilas et autres pastels retirés. Interrupteurs en pilule, seule exception aux angles droits.
- **Thème sombre** (ADR-019) : interrupteur dans le rail ; toile `#0d0d0e`, panneaux `#141415`, filets `#2b2b2e`, encre `#f4f4f5`, accent jaune-vert `#d6ff3a` (texte noir) pour l'action principale, l'état choisi et les étiquettes surlignées ; h1/h2 en capitales 800. Les aplats pastel et le ticket restent clairs.
- **Contenu** : icônes 3D et chartes des banques sur l'écran du GAB gardent leurs couleurs.

---

## Archive — v6 « Gemini » (remplacée par ADR-017)

### v6 — design « Gemini »

> Fait foi : `frontend-next/src/app/globals.css`, `frontend-next/src/components/Cadre.tsx` et ADR-011 (site en Next.js depuis ADR-016). Source : `docs/design-gemini.md` (analyse getdesign.md), appliquée telle quelle à la demande d'Arona.

- **Cadre** : rail blanc de 288 px à gauche (logo, navigation en pilules de 36 px, élément actif sur puce `#f2f0f0` en 540 ; en bas « Se connecter » / « Mon compte » et « Parcourir les icônes » sur toute la largeur). Zone principale `#faf9f9`, une tâche centrée par écran, ligne légale en pied. Sous 960 px : barre haute de 56 px et rail en tiroir.
- **Couleurs** : bleu ciel `#9dd2ff` (libellé noir) = seule couleur de remplissage, pour l'action principale ; survol `#86c6fb`. Bleu `#0b57d0` pour les liens texte. Encre `#1f1f1f`, gris `#444746`, gris calme `#737373`, puce `#f2f0f0` / `#e8e6e6` (survol). Erreurs `#b3261e`. La couleur du contenu (icônes, chartes de banque) reste libre.
- **Aucun contour** : blanc sur blanc cassé, ombres `0 0 20px rgba(0,0,0,.04)` (cartes) et `0 2px 8px -2px rgba(0,0,0,.16)` (champ principal, segment actif). Séparateurs `#ecebeb` seulement entre lignes de tableau.
- **Formes** : pilules partout (boutons, filtres, segments, éléments du rail) ; rayons de cartes 20 · 28 · 32 · 40 px ; champs blancs rayon 20.
- **Halo** : un seul, bleu `#c2e2fd` flou, derrière la tâche de l'accueil ; jamais derrière le rail.
- **Typographie** : Google Sans Flex seule. Affiche 36/44 en 320, titres 28/36 en 350, chapô 17/24, texte 15/20, boutons 14/20 en 500, étiquettes 13/17. Pas de majuscules, pas d'approche, chiffres tabulaires pour les données.
- **Focus** : contour 2 px `#0b57d0` ; champs : anneau halo 2 px.
- **Composants métier** : pavé de démonstration, tarifs en tickets, outil 2D, générateur d'écrans — inchangés sur le fond, habillés en pilules et cartes arrondies.
- **Mouvement** (ADR-012) : seulement fonctionnel. L'icône voyage de la grille à sa fiche (View Transitions, 380 ms), fondu de page 180 ms, touches du pavé sur ressort (Motion `press`), couleurs en 150 ms. Interrupteur « Animations » en bas du rail ; tout s'arrête aussi avec `prefers-reduced-motion`. Jamais de révélation au défilement ni de décor animé.
- **Code** : bloc « Intégrer » à onglets (SVG, React, Angular, URL ; HTML et URL en 3D), seul endroit en monospace. Actions au survol des cartes du catalogue : pastilles blanches de 32 px en haut à droite (copier, télécharger).
- **Pavé** : chiffres 1–9, *, 0, # dans le coin des touches ; raccourcis `Échap` / `⌫` / `Entrée` affichés en `kbd` sur les touches de fonction.

---

## Annexe : v5 (monochrome, ADR-010, remplacée)

_DESIGN.md — ATM Studio (v5, 2026-12-11) — monochrome, sans contours_

> Fait foi : `frontend/src/styles.css` et ADR-010. Demande d'Arona : « enlève les contours, ça fait trop IA, et les couleurs vert, jaune, rouge ; je veux un branding pro ».

- **Couleurs** : encre `#0B0B0C`, encre 2 `#2A2A2C`, gris `#6B6B6E`, blanc ; aplats `#F4F4F2` et `#EBEBE8` (survol). Aucune couleur d'interface : la couleur vient des icônes et des chartes de banque.
- **Aucun contour** : cartes, champs, listes déroulantes, boutons secondaires = aplats gris. Séparateurs `#ECECEA` seulement entre lignes de tableau.
- **Boutons** : pleins, rayon 10 px, noir (principal) ou gris (secondaire), sans relief.
- **Focus** : anneau noir de 2 px.
- **Logo** : carré noir arrondi, fente et carte blanches ; mot-marque Cabinet Grotesk 700.
- **Typographie** : Cabinet Grotesk 700 (titres), General Sans (texte), JetBrains Mono (données seulement).
- **Composants métier** : pavé de démonstration (touches neutres), tarifs en tickets, outil 2D, générateur d'écrans.
- **Mouvement** : aucun effet décoratif.

---

## Annexe : v4 et antérieures


> Fait foi : `frontend/src/styles.css`. Les versions précédentes (v1 à v3) sont gardées en annexe pour l'historique.
> Inspiration : iconoir.com (noir et blanc, outil d'abord, données en monospace). Demande d'Arona : original, propre, rien qui fasse IA.

## Principe
Tout vient du guichet. Noir et blanc comme une notice ; la seule couleur de marque est celle des **trois touches de fonction d'un pavé de GAB**, utilisées pour ce qu'elles signifient :
- **Valider** `#1E8E3E` : action principale (bouton « Parcourir », « Passer en Pro », connexion).
- **Corriger** `#F2B705` : modifier, essayer autre chose ; couleur de la sélection de texte.
- **Annuler** `#D93025` : erreurs, retour à zéro.
Le vert canard et le terracotta n'existent plus que **dans** les icônes 3D (contenu, recolorable).

## Marque
Les trois touches empilées (rouge, jaune, vert) + « ATM Studio » en Cabinet Grotesk 700. Favicon : les trois touches sur fond noir.

## Couleurs
Encre `#0B0B0C`, encre 2 `#2A2A2C`, gris `#6B6B6E`, filet `#E7E7E4`, surface `#F4F4F2`, blanc. Pied de page noir. Aucun dégradé, aucune lueur, aucun grain.

## Typographie
- Cabinet Grotesk 700 (titres, -0,03 em, sans point final) ; chiffres en 500.
- General Sans (texte).
- JetBrains Mono **réservée aux données** : noms de fichiers (`carte-retirer`), tailles, codes couleur, tickets.

## Composants signature
- **Bouton = touche** : rayon 10 px, rebord bas de 3 px plus foncé qui disparaît à l'appui.
- **Pavé de démonstration** (accueil) : 12 touches-icônes + Annuler / Corriger / Valider qui agissent (couleurs d'origine, palette suivante, ouvrir le catalogue).
- **Ticket** (`app-recu`) : les offres imprimées comme un reçu de GAB (bord dentelé, pointillés, total, code-barres), posé sur une bande `surface`.
- **Outil 2D** (accueil) : forme, curseur de graisse, taille, duotone, couleur ; grille d'icônes avec leur nom en monospace, comme iconoir.

## Mouvement
Aucune animation décorative (plus de révélation au défilement, de défilement doux, d'effets au pointeur). Restent : touche qui s'enfonce, parcours joué sur l'écran du GAB, transition de recoloration. Tout s'arrête avec `prefers-reduced-motion`.

---

## Annexe : versions précédentes


> v3 : typographie Cabinet Grotesk 800 (titres) + General Sans (texte) ; bandes « nuit » à plat (plus de lueurs ni de taches de couleur), étiquettes sans trait décoratif ; accueil = clavier de GAB dont les touches sont les icônes 3D, collections, spécimen 2D (matrice formes × graisses), tableau des formats. Objectif d'Arona : épuré, professionnel, rien qui « fasse IA ».

## Typographie (v3)
Cabinet Grotesk 800, approche -0,035 em, interligne 0,9–0,95 pour les titres (h1 jusqu'à ~104 px). General Sans 400/500/600 pour le texte. Chiffres en Cabinet Grotesk 800.

---


> v2 : Arona a jugé la v1 trop plate (« pas d'ambiance, pas d'animation »). La base Tailwind CSS de getdesign.md reste pour les zones de travail ; on ajoute une ambiance « nuit », un accent terracotta et du mouvement. Le code source fait foi : `frontend/src/styles.css`, `frontend/src/app/core/motion.ts`.

## Deux ambiances
- **Nuit** (`.nuit`) : fond `#082023`, lueurs vert d'eau et terracotta qui respirent (14 s), grain SVG à 12 %. Pour les moments forts : héros, styles 2D, pied de page, page d'icône, connexion Keycloak. La navigation y est transparente.
- **Jour** : blanc pur, filets `#E3EAEB`, scènes d'icônes `#F1F6F6`. Pour lire, chercher, exporter.

## Couleurs
Vert canard en 6 tons (`--t50` → `--t900`), **accent terracotta `#D2603A`** (bouton principal, étiquettes, progression), crème `#F3E3C8` dans les icônes seulement. Le terracotta est la seule couleur d'action.

## Typographie
Inter seule. Affiche `clamp(46px, 7.2vw, 104px)` / 500 / -0.045em ; titres de section `clamp(34px, 4.4vw, 60px)`. Étiquette = trait + texte 13/500 terracotta.

## Mouvement (skill motion-stack)
- Garde unique `motionOK()` : rien si `prefers-reduced-motion` ou navigateur piloté. Sans JS, tout est visible.
- Défilement doux Lenis (sauf Compte), révélations GSAP au défilement (`revele`, `devoile`), intro du héros mot par mot (SplitText, annulé à la fin), parallaxe des icônes flottantes, inclinaison 3D de l'écran au pointeur, boutons magnétiques, bandeau défilant.
- Le parcours du retrait est joué comme une vidéo sur l'écran du guichet (lecture, pause, étapes).

## Composants maison
- `app-choix` : liste déroulante (clavier, Échap, clic extérieur) — plus aucun `<select>`.
- `app-nuancier` : pastille + code, panneau de teintes, sélecteur système, saisie hexadécimale.
- `app-ecran-gab` : borne + écran 4:3, bandeau et bouton à la teinte de la banque, reflet qui passe.
- Boutons pilule 48 px : `accent` (terracotta), `noir`, `verre` (sur nuit), secondaire blanc.
- Cartes rayon 20–24 px, levée de 4–6 px au survol, sans ombre (ombre portée seulement sous les objets flottants).

---

## Annexe : v1 (base)


Base : l'analyse « Tailwind CSS » de getdesign.md (feuille blanche de dessinateur, filets fins, titres Inter serrés, interface plate). Adaptée à ATM Studio et aux règles d'Arona : blanc pur, **une seule teinte en 5 tons**, **une seule police**, bordures fines sans ombre, responsive vérifié de 360 à 1440 px.

Ce qu'on a retiré de la base : la deuxième police (IBM Plex Mono), les accents ciel/rose/fuchsia, les ombres de démonstration, les gouttières hachurées. Ce qu'on a ajouté : la teinte vert canard des icônes 3D, l'écran de GAB comme objet de démonstration.

## Couleurs

Une teinte, cinq tons. Le terracotta, le crème et l'or n'existent que **dans** les icônes 3D, jamais dans l'interface.

| Jeton | Hex | Usage |
|---|---|---|
| `--t50` | `#EEF4F5` | Fonds de scène (aperçus d'icônes), puces |
| `--t200` | `#B9D0D3` | Anneaux de focus, filet actif |
| `--t500` | `#1F4E55` | Teinte de marque : liens, icônes 2D, état sélectionné |
| `--t700` | `#163A3F` | Survol du bouton principal |
| `--t900` | `#0B1F22` | Encre : titres, bouton principal, texte fort |
| `--gris` | `#5B6B6E` | Texte courant secondaire |
| `--filet` | `#E6ECED` | Filets de grille et cadres (1 px) |
| `--blanc` | `#FFFFFF` | Page, cartes. La page ne change jamais de couleur entre les sections |

Thème sombre : mêmes rôles, `--blanc` → `#0B1415`, `--t900` → `#F1F6F6`, `--filet` → `#1C2B2D`. Les scènes d'icônes restent claires (`--t50`) : une icône se juge sur l'écran du guichet, qui est clair.

## Typographie

Inter seule, chiffres tabulaires pour les prix.

| Rôle | Taille | Graisse | Interligne | Approche |
|---|---|---|---|---|
| Affiche (accueil) | clamp(44px, 6vw, 80px) | 500 | 1 | -0.04em |
| Titre de section | clamp(30px, 3.6vw, 44px) | 500 | 1.05 | -0.03em |
| Titre de carte | 18px | 600 | 1.4 | 0 |
| Chapô | 18px | 400 | 1.6 | 0 |
| Corps | 16px | 400 | 1.7 | 0 |
| Navigation, boutons | 14px | 500 | 1.4 | 0 |
| Étiquette, légende | 13px | 500 | 1.4 | 0 |

Les grands titres finissent par un point. Le texte est aligné à gauche, jamais centré en bloc.

## Espaces, rayons, filets

- Espaces : 4 · 8 · 12 · 16 · 24 · 32 · 48 · 96 (section).
- Rayons : 6 (champs, filtres) · 10 (cartes) · 16 (scènes) · 999 (boutons pilules).
- Filet : 1 px `--filet`, sur toute la largeur de la fenêtre entre les sections.
- Cadre : les objets lourds (écran de GAB, grilles d'icônes) sont posés sur une « feuille » `--filet` de 8 px de marge.
- Aucune ombre. Le relief vient des icônes 3D elles-mêmes.

## Composants

- **Bouton principal** : pilule `--t900`, texte blanc 14/500, hauteur 44, un seul par vue.
- **Bouton secondaire** : pilule blanche, filet `--filet`, texte `--t900`.
- **Filtre** : hauteur 32, rayon 6, filet ; actif = fond `--t900`, texte blanc.
- **Champ** : hauteur 44, rayon 6, filet `--filet`, focus anneau 2 px `--t200`, texte 16 px.
- **Carte d'icône** : scène `--t50` carrée, rayon 10, nom 13/500 dessous ; survol = filet `--t500`.
- **Écran de GAB** : 4:3, bandeau haut à la teinte de la banque, message à gauche, icône à droite, pied « Annuler / Valider » ; c'est l'objet de démonstration du site.
- **Barre de navigation** : 64 px, blanche, filet dessous, logo à gauche, liens 14/500, bouton à droite.
- **Pied de page** : trois colonnes séparées par des filets.

## Mise en page

- Colonne de 1200 px, gouttières de 20 px (16 px sous 640 px).
- Points de rupture : 1024 (navigation complète), 768 (deux colonnes), 640 (une colonne).
- Grille d'icônes : `repeat(auto-fill, minmax(140px, 1fr))`, 96 px sur mobile.
- Cibles tactiles : 44 px minimum.

## À faire / à ne pas faire

À faire : titres en graisse moyenne et serrés ; un seul bouton noir par vue ; l'icône comme image principale ; les prix en FCFA d'abord.
À ne pas faire : ombre, dégradé, deuxième police, couleur d'accent hors de la teinte, texte centré en bloc, emoji, chiffres-arguments (« 10 000 téléchargements »).
