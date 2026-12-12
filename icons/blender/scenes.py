"""Compositions : une fonction par icône et par mise en scène, qui assemble les pièces d'objets.py (ADR-013).
Chaque fonction renvoie (objets, direction_camera) ; la caméra cadre ensuite automatiquement.
Une mise en scène change ce que l'icône raconte (flèches, trajectoire, lumière), pas seulement l'angle de vue."""
import math
import os

import bpy
from mathutils import Matrix, Vector

from commun import boite, chevron, fantome, fleche, matiere, pointe, tube_courbe
from objets import BILLET, CARTE, Matieres, carte, clavier, distributeur, facade, lecteur_carte, liasse

Z_FENTE = 0.25  # hauteur de la fente au-dessus du centre du lecteur


def _signal():
    """Vert du voyant, en matière pleine : flèches et chevrons."""
    return matiere('signal', (0.0, 0.3, 0.1), rugosite=0.25, vernis=0.8, emission=(0.02, 0.8, 0.28), force=0.12)


def _base(m, enfoncement):
    plaque = facade(m)
    lecteur, y_avant = lecteur_carte(m, z=0.0)
    c = carte(m, y_entree=y_avant, z=Z_FENTE, enfoncement=enfoncement)
    return [plaque, *lecteur, *c], y_avant


def _centre_carte(y_avant, enfoncement):
    lg = CARTE[0]
    return y_avant - lg / 2 + lg * enfoncement


def engagee(m: Matieres):
    """La carte est à moitié engagée dans la fente, voyant allumé."""
    objets, _ = _base(m, 0.3)
    return objets, (-0.75, -1.0, 0.85)


def deux_fleches(m: Matieres):
    """Vue de dessus : la carte attend devant la fente, une flèche de chaque côté indique le sens."""
    enf = -0.22
    objets, y_avant = _base(m, enf)
    yc = _centre_carte(y_avant, enf)
    s = _signal()
    x = CARTE[1] / 2 + 1.1
    objets += [fleche(f'flèche {i}', longueur=2.6, largeur=0.55, tete=1.0, pos=(sx * x, yc + 0.3, Z_FENTE), mat=s) for i, sx in enumerate((-1, 1))]
    return objets, (0.0, -0.55, 1.0)


def chevrons(m: Matieres):
    """Trois chevrons lumineux au-dessus de la carte, de plus en plus nets vers la fente."""
    enf = 0.15
    objets, y_avant = _base(m, enf)
    yc = _centre_carte(y_avant, enf)
    for i, force in enumerate((0.03, 0.1, 0.2)):
        mat = matiere(f'chevron {i}', (0.0, 0.3, 0.1), rugosite=0.25, vernis=0.8, emission=(0.02, 0.8, 0.28), force=force)
        objets.append(chevron(f'chevron {i}', taille=0.9, trait=0.34, pos=(0, yc - 2.2 + i * 1.25, Z_FENTE + 1.3), mat=mat))
    return objets, (-0.75, -1.0, 0.85)


def trajectoire(m: Matieres):
    """La carte entre dans la fente, deux copies translucides derrière elle montrent le mouvement."""
    enf = 0.08
    objets, y_avant = _base(m, enf)
    lg, la, ep = CARTE
    for i, (recul, opacite) in enumerate(((2.3, 0.35), (4.6, 0.15))):
        yc = _centre_carte(y_avant, enf) - recul
        objets.append(boite(f'trace {i}', (la, lg, ep), (0, yc, Z_FENTE), rayon=0.318, axe='Z', chanfrein=0.012,
                            mat=fantome(f'trace {i}', (0.6, 0.62, 0.66), opacite)))
    return objets, (-0.75, -1.0, 0.85)


def fente_lumineuse(m: Matieres):
    """Le lecteur s'entoure d'un halo vert et la fente s'éclaire : la carte approche."""
    enf = -0.12
    objets, y_avant = _base(m, enf)
    halo = matiere('halo', (0.1, 0.9, 0.45), emission=(0.15, 1.0, 0.5), force=5)
    objets.append(boite('halo', (8.8, 0.08, 3.2), (0, -0.62, 0.0), rayon=0.95, axe='Y', chanfrein=0, mat=halo))
    for o in objets:
        if o.name == 'fente-fond':
            o.data.materials.clear()
            o.data.materials.append(halo)
    return objets, (-0.7, -1.0, 0.6)


def fleche_courbe(m: Matieres):
    """Une flèche en arc passe au-dessus de la carte et plonge dans la fente."""
    enf = -0.18
    objets, y_avant = _base(m, enf)
    yc = _centre_carte(y_avant, enf)
    s = _signal()
    # arc de Bézier quadratique : départ au-dessus de la carte, sommet, arrivée devant la fente
    p0, p1, p2 = (0, yc - 2.6, Z_FENTE + 0.8), (0, yc + 0.5, Z_FENTE + 5.0), (0, y_avant - 1.0, Z_FENTE + 1.1)
    pts = []
    for k in range(25):
        t = k / 24
        pts.append(tuple((1 - t) ** 2 * a + 2 * (1 - t) * t * b + t ** 2 * c for a, b, c in zip(p0, p1, p2)))
    tangente = [c - b for b, c in zip(p1, p2)]
    objets += [tube_courbe('arc', pts, rayon=0.24, mat=s), pointe('pointe', p2, tangente, rayon=0.62, longueur=1.2, mat=s)]
    return objets, (-1.4, -0.75, 0.55)



# ---- billets-prendre : la liasse sort du distributeur vers le client
def _billets(m, sortie):
    plaque = facade(m, largeur=23, hauteur=9)
    dist, y_avant = distributeur(m)
    return [plaque, *dist, *liasse(y_avant, 0.3, sortie=sortie)], y_avant


def billets_presentes(m: Matieres):
    objets, _ = _billets(m, 0.55)
    return objets, (-0.75, -1.0, 0.85)


def billets_chevrons(m: Matieres):
    """Trois chevrons au-dessus de la liasse, pointés vers le client, de plus en plus nets en s'éloignant."""
    objets, y_avant = _billets(m, 0.5)
    for i, force in enumerate((0.03, 0.1, 0.2)):
        mat = matiere(f'chevron {i}', (0.0, 0.3, 0.1), rugosite=0.25, vernis=0.8, emission=(0.02, 0.8, 0.28), force=force)
        objets.append(chevron(f'chevron {i}', taille=1.8, trait=0.62, pos=(0, y_avant - 2.6 - i * 2.0, 3.8), rot=(0, 0, math.pi), mat=mat))
    return objets, (-0.75, -1.0, 0.85)


def billets_lumineux(m: Matieres):
    """La fente s'éclaire en vert autour des billets présentés."""
    objets, _ = _billets(m, 0.4)
    halo = matiere('halo', (0.1, 0.9, 0.45), emission=(0.15, 1.0, 0.5), force=5)
    objets.append(boite('halo', (20.2, 0.08, 4.4), (0, -0.62, 0.0), rayon=1.1, axe='Y', chanfrein=0, mat=halo))
    for o in objets:
        if o.name == 'fente-fond':
            o.data.materials.clear()
            o.data.materials.append(halo)
    return objets, (-0.7, -1.0, 0.6)


# ---- code-saisir : clavier du guichet, quatre points saisis à l'écran
def code_clavier(m: Matieres):
    return [facade(m, largeur=13, hauteur=18), *clavier(m)], (-0.75, -1.0, 0.85)


def code_chevrons(m: Matieres):
    """Trois chevrons descendent vers le clavier : c'est à vous de saisir."""
    objets, d = code_clavier(m)
    for i, force in enumerate((0.03, 0.1, 0.2)):
        mat = matiere(f'chevron {i}', (0.0, 0.3, 0.1), rugosite=0.25, vernis=0.8, emission=(0.02, 0.8, 0.28), force=force)
        objets.append(chevron(f'chevron {i}', taille=0.9, trait=0.34, pos=(0, -2.6, 9.6 - i * 1.3), rot=(math.radians(-90), 0, 0), mat=mat))
    return objets, d


def code_lumineux(m: Matieres):
    """Le clavier s'entoure d'un halo vert : la saisie est attendue."""
    objets, d = code_clavier(m)
    halo = matiere('halo', (0.1, 0.9, 0.45), emission=(0.15, 1.0, 0.5), force=5)
    objets.append(boite('halo', (10.4, 0.08, 14.4), (0, -0.62, -1.0), rayon=0.9, axe='Y', chanfrein=0, mat=halo))
    return objets, d


# ---- carte-retirer : la carte ressort de la fente, vers le client
def carte_rendue(m: Matieres):
    """La carte est presque entièrement sortie, voyant allumé : reprenez-la."""
    objets, _ = _base(m, 0.12)
    return objets, (-0.75, -1.0, 0.85)


def carte_rendue_chevrons(m: Matieres):
    """Trois chevrons pointés vers le client, au-dessus de la carte qui sort."""
    enf = 0.12
    objets, y_avant = _base(m, enf)
    yc = _centre_carte(y_avant, enf)
    for i, force in enumerate((0.2, 0.1, 0.03)):
        mat = matiere(f'chevron {i}', (0.0, 0.3, 0.1), rugosite=0.25, vernis=0.8, emission=(0.02, 0.8, 0.28), force=force)
        objets.append(chevron(f'chevron {i}', taille=0.9, trait=0.34, pos=(0, yc + 1.2 - i * 1.25, Z_FENTE + 1.3), rot=(0, 0, math.pi), mat=mat))
    return objets, (-0.75, -1.0, 0.85)


def carte_rendue_lumineuse(m: Matieres):
    """La fente s'éclaire autour de la carte rendue."""
    objets, y_avant = _base(m, 0.12)
    halo = matiere('halo', (0.1, 0.9, 0.45), emission=(0.15, 1.0, 0.5), force=5)
    objets.append(boite('halo', (8.8, 0.08, 3.2), (0, -0.62, 0.0), rayon=0.95, axe='Y', chanfrein=0, mat=halo))
    for o in objets:
        if o.name == 'fente-fond':
            o.data.materials.clear()
            o.data.materials.append(halo)
    return objets, (-0.7, -1.0, 0.6)


# ---- carte-sans-contact : la carte approchée du lecteur sans contact
Y_PAVE = -1.5  # face avant du pavé sans contact


def _arcs(nom, cx, y, rayons, mat, ouverture=48, epaisseur=0.17, cz=0.0, angles=None):
    """Ondes du sans-contact : arcs de cercle verticaux (plan de la façade) ; par défaut ouverts vers la droite."""
    a0, a1 = angles or (-ouverture, ouverture)
    objets = []
    for i, r in enumerate(rayons):
        pts = [(cx + r * math.cos(math.radians(a)), y, cz + r * math.sin(math.radians(a))) for a in range(a0, a1 + 1, 3)]
        objets.append(tube_courbe(f'{nom} {i}', pts, rayon=epaisseur, mat=mat))
    return objets


def _sans_contact(m, pave_mat=None):
    plaque = facade(m, largeur=13, hauteur=11)
    pave = boite('pavé', (8.0, 0.9, 7.4), (0, Y_PAVE + 0.45, 0), rayon=1.0, axe='Y', chanfrein=0.08, mat=pave_mat or m.graphite)
    blanc = matiere('symbole', (0.85, 0.86, 0.88), metal=0.3, rugosite=0.3)
    symbole = _arcs('symbole', -1.9, Y_PAVE - 0.05, (0.9, 1.6, 2.3, 3.0), blanc, epaisseur=0.16)
    # carte tenue devant le pavé, parallèle à la façade, légèrement inclinée
    c = carte(m, y_entree=0, z=0, enfoncement=0.5)
    pose = (Matrix.Translation((4.6, Y_PAVE - 2.6, -2.4)) @ Matrix.Rotation(math.radians(-10), 4, 'Y')
            @ Matrix.Rotation(math.radians(90), 4, 'Y') @ Matrix.Rotation(math.radians(90), 4, 'X'))
    for o in c:
        o.matrix_world = pose @ o.matrix_world
    return [plaque, pave, *symbole, *c]


def sans_contact(m: Matieres):
    return _sans_contact(m), (-0.75, -1.0, 0.5)


def sans_contact_ondes(m: Matieres):
    """Le symbole se prolonge en ondes vertes : le lecteur cherche la carte."""
    objets = _sans_contact(m)
    for i, force in enumerate((0.22, 0.12, 0.05)):
        mat = matiere(f'onde {i}', (0.0, 0.3, 0.1), rugosite=0.25, vernis=0.8, emission=(0.02, 0.8, 0.28), force=force)
        objets += _arcs(f'onde {i}', -1.9, Y_PAVE - 0.3, (3.9 + i * 0.75,), mat, epaisseur=0.18, angles=(-34, 34))
    return objets, (-0.75, -1.0, 0.5)


def sans_contact_lumineux(m: Matieres):
    """Le pavé s'entoure d'un halo vert : la carte est lue."""
    objets = _sans_contact(m)
    halo = matiere('halo', (0.1, 0.9, 0.45), emission=(0.15, 1.0, 0.5), force=5)
    objets.append(boite('halo', (8.8, 0.08, 8.2), (0, -0.62, 0), rayon=1.3, axe='Y', chanfrein=0, mat=halo))
    return objets, (-0.75, -1.0, 0.5)


# ---- plaque : toute icône sans objet de guichet propre devient un bouton de la façade (ADR-031)
# La 2D sert de plan : traits en relief métal clair, geste (dernier trait) et points en vert signal, aplats en verre fumé.
SVG = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sources', 'blender', 'svg'))
PX = 3543.307          # l'importeur SVG compte 1 px = 1/3543,3 m
K = 0.36               # 1 unité de la 2D (grille 24) = 0,36 cm : l'icône fait 8,6 cm sur une plaque de 13 cm
R_TRAIT = 0.3          # rayon du trait en relief (cm)


def _glyphe(slug, y_avant, mat_trait, mat_geste, mat_aplat):
    avant = set(bpy.data.objects)
    bpy.ops.import_curve.svg(filepath=os.path.join(SVG, f'{slug}.svg'))
    courbes = [o for o in bpy.data.objects if o not in avant and o.type == 'CURVE']
    traits = sorted((o for o in courbes if o.name[0] == 'l'), key=lambda o: int(o.name[1:].split('.')[0]))
    geste = traits[-1] if len(traits) > 1 else None
    pose = (Matrix.Translation((0, y_avant, 0)) @ Matrix.Rotation(math.radians(90), 4, 'X') @ Matrix.Scale(K, 4)
            @ Matrix.Translation((-12, -12, 0)) @ Matrix.Scale(PX, 4))
    echelle = PX * K
    objets = []
    for o in courbes:
        o.matrix_world = pose @ o.matrix_world
        c = o.data
        c.resolution_u = 24
        role = o.name[0]
        if role == 'l':
            m = mat_geste if o is geste else mat_trait
            c.dimensions = '3D'
            c.fill_mode = 'FULL'
            c.bevel_depth = R_TRAIT / echelle
            c.bevel_resolution = 6
            c.use_fill_caps = True
            c.materials.clear(); c.materials.append(m)
            # bouts ronds, comme le trait de la 2D
            for sp in c.splines:
                if sp.use_cyclic_u:
                    continue
                pts = [p.co for p in sp.bezier_points] if sp.type == 'BEZIER' else [p.co.to_3d() for p in sp.points]
                for co in (pts[0], pts[-1]):
                    bpy.ops.mesh.primitive_uv_sphere_add(radius=R_TRAIT, segments=20, ring_count=10, location=o.matrix_world @ Vector(co[:3]))
                    b = bpy.context.active_object
                    b.data.materials.append(m)
                    bpy.ops.object.shade_smooth()
                    objets.append(b)
        else:
            c.dimensions = '2D'
            c.fill_mode = 'BOTH'
            ep = 0.06 if role == 'd' else R_TRAIT
            c.extrude = ep / echelle
            c.bevel_depth = min(0.04, ep / 2.5) / echelle
            c.materials.clear(); c.materials.append(mat_aplat if role == 'd' else mat_geste)
            if role == 'd':
                o.location.y += R_TRAIT * 0.6   # le verre fumé reste sous le relief
        objets.append(o)
    return objets


def _plaque(m, slug, lumineuse=False):
    plaque = facade(m, largeur=13, hauteur=13)
    panneau = boite('panneau', (11.0, 0.3, 11.0), (0, -0.75, 0), rayon=0.8, axe='Y', chanfrein=0.05, mat=m.graphite)
    y_avant = -0.9 - 0.05   # le relief est à moitié pris dans le panneau
    if lumineuse:
        trait = matiere('trait rétroéclairé', (0.85, 0.95, 0.9), emission=(0.75, 1.0, 0.85), force=2.2)
        geste = m.voyant
    else:
        trait = matiere('trait métal', (0.82, 0.83, 0.85), metal=0.85, rugosite=0.22)
        geste = _signal()
    verre = matiere('verre fumé', (0.06, 0.065, 0.075), metal=0.0, rugosite=0.12, vernis=1.0)
    _glyphe(slug, y_avant, trait, geste, verre)
    # la caméra se cadre sur la plaque, qui contient l'icône (les courbes importées faussent le cadrage)
    return [plaque, panneau]


def plaque_factory(slug):
    return {
        'engagee': lambda m: (_plaque(m, slug), (-0.75, -1.0, 0.85)),
        'fente-lumineuse': lambda m: (_plaque(m, slug, lumineuse=True), (-0.7, -1.0, 0.6)),
    }


MISES = {
    'carte-inserer': {
        'engagee': engagee,
        'deux-fleches': deux_fleches,
        'chevrons': chevrons,
        'trajectoire': trajectoire,
        'fente-lumineuse': fente_lumineuse,
        'fleche-courbe': fleche_courbe,
    },
    # mêmes identifiants de mise que la carte, pour garder les URL et l'API ; libellés propres sur le site
    'billets-prendre': {'engagee': billets_presentes, 'chevrons': billets_chevrons, 'fente-lumineuse': billets_lumineux},
    'code-saisir': {'engagee': code_clavier, 'chevrons': code_chevrons, 'fente-lumineuse': code_lumineux},
    'carte-retirer': {'engagee': carte_rendue, 'chevrons': carte_rendue_chevrons, 'fente-lumineuse': carte_rendue_lumineuse},
    'carte-sans-contact': {'engagee': sans_contact, 'chevrons': sans_contact_ondes, 'fente-lumineuse': sans_contact_lumineux},
}
# toutes les autres icônes : la plaque du guichet (ADR-031)
if os.path.isdir(SVG):
    for _f in sorted(os.listdir(SVG)):
        _slug = _f[:-4]
        if _f.endswith('.svg') and _slug not in MISES:
            MISES[_slug] = plaque_factory(_slug)

# mise en scène par défaut de chaque icône (celle des variantes déjà publiées)
SCENES = {slug: mises['engagee'] for slug, mises in MISES.items()}

# Trois vues par mise en scène (de face, trois-quarts gauche, trois-quarts droite), réglées pour que
# le signe reste lisible : les flèches posées à plat demandent une vue plongeante, l'arc une vue de biais.
_VUES = {'face': (0.0, -1.0, 0.8), 'gauche': (-0.75, -1.0, 0.85), 'droite': (0.75, -1.0, 0.85)}
# Perspective réglable (ADR-031) : 5 angles × 3 hauteurs pour la mise par défaut.
# La rangée « normale » garde les identifiants historiques (gauche, face, droite).
ANGLES = {'gauche-fort': -55, 'gauche': -35, 'face': 0, 'droite': 35, 'droite-fort': 55}
HAUTEURS = {'bas': 10, '': 34, 'haut': 52}


def direction(azimut, elevation):
    a, e = math.radians(azimut), math.radians(elevation)
    return (math.sin(a), -math.cos(a), math.tan(e))


PERSPECTIVES = {f'{a}-{h}' if h else a: direction(az, el) for a, az in ANGLES.items() for h, el in HAUTEURS.items()}

VUES = {
    'engagee': PERSPECTIVES,
    'chevrons': _VUES,
    'trajectoire': _VUES,
    'fente-lumineuse': {**_VUES, 'face': (0.0, -1.0, 0.5)},
    'deux-fleches': {'face': (0.0, -0.55, 1.0), 'gauche': (-0.45, -0.6, 1.0), 'droite': (0.45, -0.6, 1.0)},
    'fleche-courbe': {'face': (-0.35, -1.0, 1.0), 'gauche': (-1.4, -0.75, 0.55), 'droite': (1.4, -0.75, 0.55)},
}
