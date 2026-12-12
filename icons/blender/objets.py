"""Pièces du guichet, modélisées une fois et réutilisées par toutes les icônes (ADR-013).

Dimensions réelles en cm : carte ISO/CEI 7810 ID-1 (8,56 × 5,398 × 0,076).
Aucune marque : la carte porte des chiffres factices, pas de logo de réseau.
"""
import math
from commun import boite, carte_motif, creuser, matiere, metal_brosse, texte

CARTE = (8.56, 5.398, 0.076)


# Designs de carte (ADR-013) : des dessins différents, dans la même palette neutre (graphite et argent).
# motif, fond, trait (couleur du motif), couleur des chiffres, mise en page
GRAPHITE, ARGENT, CLAIR = (0.03, 0.032, 0.036), (0.5, 0.52, 0.55), (0.78, 0.79, 0.81)
DESIGNS = {
    'sobre':       {'nom': 'Sobre',       'motif': 'sobre',       'fond': ARGENT,   'trait': ARGENT, 'relief': (0.05, 0.055, 0.06), 'page': 'horizontale'},
    'guilloche':   {'nom': 'Guilloché',   'motif': 'guilloche',   'fond': GRAPHITE, 'trait': (0.22, 0.23, 0.25), 'relief': CLAIR, 'page': 'horizontale'},
    'ondes':       {'nom': 'Ondes',       'motif': 'ondes',       'fond': GRAPHITE, 'trait': (0.075, 0.08, 0.09), 'relief': CLAIR, 'page': 'horizontale'},
    'bande':       {'nom': 'Bicolore',    'motif': 'bande',       'fond': ARGENT,   'trait': GRAPHITE, 'relief': (0.05, 0.055, 0.06), 'page': 'horizontale'},
    'facettes':    {'nom': 'Losanges',    'motif': 'facettes',    'fond': GRAPHITE, 'trait': (0.07, 0.075, 0.085), 'relief': CLAIR, 'page': 'horizontale'},
    'transparent': {'nom': 'Transparente', 'motif': 'transparent', 'fond': (0.82, 0.9, 0.95), 'trait': CLAIR, 'relief': (0.95, 0.96, 0.97), 'page': 'horizontale'},
    'vertical':    {'nom': 'Verticale',   'motif': 'sobre',       'fond': GRAPHITE, 'trait': GRAPHITE, 'relief': CLAIR, 'page': 'verticale'},
}


class Matieres:
    """Palette neutre commune : argent, graphite, noir satiné (ADR-013) ; la carte suit le design choisi."""

    def __init__(self, design='sobre'):
        self.design = DESIGNS[design]
        self.page = self.design['page']
        self.alu = metal_brosse('alu brossé', (0.74, 0.75, 0.77), sens='X')
        self.graphite = matiere('graphite', (0.035, 0.037, 0.04), metal=0.0, rugosite=0.32, vernis=0.4)
        self.noir = matiere('noir mat', (0.008, 0.008, 0.009), rugosite=0.6)
        d = self.design
        self.carte = carte_motif('carte', d['motif'], d['fond'], d['trait'], metal=0.85 if d['fond'] == ARGENT else 0.35)
        self.relief = matiere('chiffres', d['relief'], metal=0.5, rugosite=0.3, vernis=0.5)
        self.puce = matiere('puce', (0.86, 0.74, 0.5), metal=1.0, rugosite=0.22)
        self.voyant = matiere('voyant', (0.1, 0.9, 0.45), emission=(0.15, 1.0, 0.5), force=6)


def facade(m, largeur=12, hauteur=6.5, epaisseur=1.2):
    """Plaque de façade en aluminium brossé, face avant à y = -epaisseur/2."""
    return boite('façade', (largeur, epaisseur, hauteur), rayon=1.0, axe='Y', chanfrein=0.06, mat=m.alu)


def lecteur_carte(m, y_facade=-0.6, z=0.0, largeur=8.2, hauteur=2.6, saillie=1.1):
    """Module de lecteur de carte en relief sur la façade, avec sa fente et le voyant vert sous la fente.
    Renvoie (objets, y_avant) : y_avant = plan avant du module, où la carte entre."""
    y = y_facade - saillie / 2
    corps = boite('lecteur', (largeur, saillie, hauteur), (0, y, z), rayon=0.7, axe='Y', chanfrein=0.08, mat=m.graphite)
    fente = boite('fente-outil', (6.0, saillie * 3, 0.32), (0, y, z + 0.25), chanfrein=0)
    creuser(corps, fente)
    fond = boite('fente-fond', (5.9, 0.2, 0.3), (0, y + saillie / 2 - 0.15, z + 0.25), chanfrein=0, mat=m.noir)
    voyant = boite('voyant', (5.6, 0.06, 0.12), (0, y - saillie / 2 - 0.01, z - 0.55), rayon=0.05, axe='Y', chanfrein=0, mat=m.voyant)
    return [corps, fond, voyant], y - saillie / 2


def carte(m, y_entree, z, enfoncement=0.42):
    """Carte bancaire générique couchée, qui entre dans la fente par son petit côté (puce en premier).
    `enfoncement` : part de la longueur déjà dans la fente (0 à 1)."""
    lg, la, ep = CARTE
    y_centre = y_entree - lg / 2 + lg * enfoncement
    corps = boite('carte', (la, lg, ep), (0, y_centre, z), rayon=0.318, axe='Z', chanfrein=0.012, mat=m.carte)
    dessus = z + ep / 2
    # puce EMV, côté qui entre en premier (donc déjà dans la fente)
    puce = boite('puce', (1.05, 0.85, 0.01), (-la / 2 + 1.55, y_centre + lg / 2 - 2.0, dessus + 0.004), rayon=0.12, axe='Z', chanfrein=0, mat=m.puce)
    if m.page == 'verticale':
        # carte verticale : texte en travers de la carte, près du bord sorti, numéro abrégé
        bord = y_centre - lg / 2
        nom = texte('titulaire', 'ATM STUDIO', (0, bord + 1.2, dessus), taille=0.42, relief=0.01, mat=m.relief)
        numero = texte('numéro', '•••• 1880', (0, bord + 2.0, dessus), taille=0.5, relief=0.012, mat=m.relief)
        return [corps, puce, numero, nom]
    # chiffres factices en relief, lisibles par la caméra, sur la partie sortie de la carte
    numero = texte('numéro', '0000 1234 5678 1880', (-0.55, y_centre - lg / 2 + 3.1, dessus), rot=(0, 0, math.radians(-90)), taille=0.6, relief=0.014, mat=m.relief)
    nom = texte('titulaire', 'ATM STUDIO', (0.9, y_centre - lg / 2 + 2.6, dessus), rot=(0, 0, math.radians(-90)), taille=0.36, relief=0.01, mat=m.relief)
    return [corps, puce, numero, nom]


# ---- distributeur de billets et clavier (billets-prendre, code-saisir)
# Billets génériques : papier vert-gris, bande et médaillon neutres, aucune devise ni chiffre réel.
BILLET = (15.0, 7.0, 0.02)


def matieres_billets():
    papier = matiere('papier billet', (0.16, 0.3, 0.2), rugosite=0.7)
    bande = matiere('bande billet', (0.06, 0.14, 0.09), rugosite=0.6)
    medaillon = matiere('médaillon', (0.62, 0.66, 0.52), metal=0.4, rugosite=0.35)
    return papier, bande, medaillon


def distributeur(m, y_facade=-0.6, z=0.0, largeur=19.0, hauteur=3.4, saillie=1.3):
    """Module de distribution en relief, fente large, voyant vert dessous. Renvoie (objets, y_avant)."""
    y = y_facade - saillie / 2
    corps = boite('distributeur', (largeur, saillie, hauteur), (0, y, z), rayon=0.8, axe='Y', chanfrein=0.08, mat=m.graphite)
    creuser(corps, boite('fente-outil', (16.2, saillie * 3, 0.6), (0, y, z + 0.3), chanfrein=0))
    fond = boite('fente-fond', (16.0, 0.2, 0.55), (0, y + saillie / 2 - 0.15, z + 0.3), chanfrein=0, mat=m.noir)
    voyant = boite('voyant', (14.0, 0.06, 0.14), (0, y - saillie / 2 - 0.01, z - 0.85), rayon=0.05, axe='Y', chanfrein=0, mat=m.voyant)
    return [corps, fond, voyant], y - saillie / 2


def liasse(y_entree, z, sortie=0.55, n=5):
    """Liasse de billets couchés qui sort de la fente par le grand côté ; `sortie` : part visible (0 à 1)."""
    lg, la, ep = BILLET
    papier, bande, medaillon = matieres_billets()
    objets = []
    for i in range(n):
        dx, dy = (i - n // 2) * 0.35, -i * 0.45
        yc = y_entree + la / 2 - la * sortie + dy
        zc = z - 0.12 + i * 0.05
        b = boite(f'billet {i}', (lg, la, ep), (dx, yc, zc), rayon=0.08, axe='Z', chanfrein=0.004, mat=papier)
        b.rotation_euler = (0, 0, math.radians((i - n // 2) * 1.5))
        objets.append(b)
        if i == n - 1:  # seul le billet du dessus porte son dessin
            dessus = zc + ep / 2 + 0.003
            objets.append(boite('bande', (1.6, la * 0.9, 0.004), (dx - lg / 2 + 2.2, yc, dessus), chanfrein=0, mat=bande))
            objets.append(boite('médaillon', (2.4, 2.4, 0.004), (dx + lg / 4, yc - la * 0.12, dessus), rayon=1.2, axe='Z', chanfrein=0, mat=medaillon))
            objets.append(boite('filet', (lg * 0.9, 0.08, 0.004), (dx, yc - la / 2 + 0.6, dessus), chanfrein=0, mat=bande))
    return objets


def clavier(m, y_facade=-0.6, valider=None):
    """Clavier de guichet vertical (3 × 4 touches, chiffres gravés) et petit écran à quatre points."""
    plaque = boite('clavier', (9.6, 0.9, 13.6), (0, y_facade - 0.45, -1.0), rayon=0.6, axe='Y', chanfrein=0.06, mat=m.graphite)
    yk = y_facade - 0.9 - 0.25
    objets = [plaque]
    grave = matiere('gravure', (0.04, 0.042, 0.046), rugosite=0.5)
    vert = valider or matiere('valider', (0.0, 0.3, 0.1), rugosite=0.25, vernis=0.8, emission=(0.02, 0.8, 0.28), force=0.15)
    noms = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '']
    for k, t in enumerate(noms):
        col, lig = k % 3, k // 3
        x, zz = (col - 1) * 2.7, 1.6 - lig * 2.2 - 1.0
        mat = vert if k == 11 else m.alu
        objets.append(boite(f'touche {k}', (2.3, 0.5, 1.8), (x, yk, zz), rayon=0.25, axe='Y', chanfrein=0.07, mat=mat))
        if t:
            objets.append(texte(f'chiffre {t}', t, (x, yk - 0.26, zz), rot=(math.radians(90), 0, 0), taille=0.95, relief=0.02, mat=grave))
    ecran = boite('écran', (7.8, 0.3, 2.0), (0, y_facade - 0.95, 4.2), rayon=0.2, axe='Y', chanfrein=0.03, mat=m.noir)
    objets.append(ecran)
    for i in range(4):
        objets.append(boite(f'point {i}', (0.5, 0.05, 0.5), (-2.4 + i * 1.6, y_facade - 1.12, 4.2), rayon=0.25, axe='Y', chanfrein=0, mat=m.voyant))
    return objets
