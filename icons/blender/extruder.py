"""3D des collections Argile, Bloc, Satin et Verre rendue sous Blender depuis la 2D (ADR-028).

Chaque icône 2D (sources/blender/svg/<slug>.svg, produit par scripts/svg-blender.mjs) devient un objet en volume :
  l<k> : trait    -> tube arrondi (bouts en demi-sphère), couleur principale (sarcelle) ;
  d<k> : aplat    -> plaque en retrait, couleur claire (crème) ;
  p<k> : point    -> plot plein, couleur d'accent (terracotta).
La palette est celle des collections IA (ADR-007) : la recoloration (ADR-006) remplace ces teintes.

Usage (depuis icons/) :
  blender -b -P blender/extruder.py -- <collection> <slug> [<slug> ...] [--apercu]
Sortie : sources/blender/extrude/<collection>/<slug>.png (1024 px, fond transparent).
"""
import math
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)

import bpy  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402
import commun  # noqa: E402
from commun import matiere  # noqa: E402

SARCELLE, TERRACOTTA, CREME = (0.0137, 0.0762, 0.0908), (0.644, 0.117, 0.0423), (0.896, 0.768, 0.571)  # #1F4E55, #D2603A, #F3E3C8 en linéaire
PX = 3543.307  # l'importeur SVG compte 1 px = 1/3543,3 m : on remet l'icône à 24 unités


def verre(nom, couleur, rugosite=0.06):
    m = matiere(nom, couleur, rugosite=rugosite)
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Transmission Weight'].default_value = 0.92
    b.inputs['IOR'].default_value = 1.45
    return m


# rayon du tube (le trait 2D fait 2 unités), épaisseur des plaques, matières
COLLECTIONS = {
    'argile': {'rayon': 1.05, 'plaque': 1.4, 'bord': 0.35,
               'mats': lambda: (matiere('argile trait', SARCELLE, rugosite=0.62), matiere('argile aplat', CREME, rugosite=0.7),
                                matiere('argile point', TERRACOTTA, rugosite=0.6))},
    'bloc': {'rayon': 1.55, 'plaque': 2.4, 'bord': 0.6,
             'mats': lambda: (matiere('bloc trait', SARCELLE, rugosite=0.5), matiere('bloc aplat', CREME, rugosite=0.55),
                              matiere('bloc point', TERRACOTTA, rugosite=0.5))},
    'satin': {'rayon': 0.9, 'plaque': 1.1, 'bord': 0.25,
              'mats': lambda: (matiere('satin trait', SARCELLE, rugosite=0.22, vernis=0.7), matiere('satin aplat', CREME, metal=0.15, rugosite=0.28, vernis=0.5),
                               matiere('satin point', TERRACOTTA, rugosite=0.2, vernis=0.8))},
    'verre': {'rayon': 1.0, 'plaque': 1.2, 'bord': 0.3,
              'mats': lambda: (verre('verre trait', (0.03, 0.18, 0.2)), verre('verre aplat', CREME, rugosite=0.35),
                               matiere('verre point', TERRACOTTA, metal=0.2, rugosite=0.15, vernis=1.0))},
}

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
apercu = '--apercu' in args
mots = [a for a in args if not a.startswith('--')]
collection, slugs = mots[0], mots[1:]
assert collection in COLLECTIONS, f'collection inconnue : {collection}'
reglage = COLLECTIONS[collection]
racine = os.path.normpath(os.path.join(ICI, '..'))
sortie = os.path.join(racine, 'sources', 'blender', 'extrude', collection)
os.makedirs(sortie, exist_ok=True)


def bouts(o, rayon, mat):
    """Demi-sphères aux deux bouts de chaque trait ouvert : le tube a les bouts ronds du trait 2D."""
    objets = []
    for sp in o.data.splines:
        if sp.use_cyclic_u:
            continue
        pts = [p.co for p in sp.bezier_points] if sp.type == 'BEZIER' else [p.co.to_3d() for p in sp.points]
        for co in (pts[0], pts[-1]):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=rayon, segments=24, ring_count=12, location=o.matrix_world @ Vector(co[:3]))
            s = bpy.context.active_object
            s.data.materials.append(mat)
            bpy.ops.object.shade_smooth()
            objets.append(s)
    return objets


for slug in slugs:
    svg = os.path.join(racine, 'sources', 'blender', 'svg', f'{slug}.svg')
    if not os.path.exists(svg):
        print(f'[extrude] SVG absent : {slug}')
        continue
    sc = commun.scene_vide()
    commun.reglages_rendu(sc, taille=512 if apercu else 1024, echantillons=24 if apercu else 64)
    trait, aplat, point = reglage['mats']()
    bpy.ops.import_curve.svg(filepath=svg)
    courbes = [o for o in sc.objects if o.type == 'CURVE']
    objets = []
    # l'importeur pose l'icône en (0..0,0068) ; on la ramène à 24 unités centrées sur l'origine, debout face à -Y
    pose = Matrix.Rotation(math.radians(90), 4, "X") @ Matrix.Translation((-12, -12, 0)) @ Matrix.Scale(PX, 4)
    # le dernier trait est le plus souvent le geste (flèche, sourire, coche) : il prend l'accent terracotta
    traits = sorted((o for o in courbes if o.name[0] == 'l'), key=lambda o: int(o.name[1:].split('.')[0]))
    geste = traits[-1] if len(traits) > 1 else None
    for o in courbes:
        o.matrix_world = pose @ o.matrix_world
        c = o.data
        role = o.name[0]
        c.resolution_u = 24
        if role == 'l':
            c.dimensions = '3D'
            c.fill_mode = 'FULL'
            c.bevel_depth = reglage['rayon'] / PX
            c.bevel_resolution = 8
            c.use_fill_caps = True
            m = point if o is geste else trait
            c.materials.clear(); c.materials.append(m)
            objets += bouts(o, reglage['rayon'], m)
        else:
            c.dimensions = '2D'
            c.fill_mode = 'BOTH'
            epais = reglage['plaque'] if role == 'd' else reglage['rayon'] * 1.1
            c.extrude = epais / 2 / PX
            c.bevel_depth = min(reglage['bord'], epais / 2.2) / PX
            c.bevel_resolution = 6
            c.offset = -reglage['bord'] / PX * 0.6
            c.materials.clear(); c.materials.append(aplat if role == 'd' else point)
            if role == 'd':
                o.location.y += reglage['rayon'] * 0.9  # en retrait, derrière les traits
        objets.append(o)
    # caméra trois-quarts à distance fixe : l'icône fait 24 unités, centrée sur l'origine
    centre = Vector((0, 0, 0))
    cam = bpy.data.cameras.new('camera'); cam.lens = 85; cam.sensor_width = 36
    oc = bpy.data.objects.new('camera', cam); sc.collection.objects.link(oc)
    d = Vector((-0.55, -1.0, 0.42)).normalized()
    oc.location = centre + d * 118
    oc.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = oc
    commun.studio(centre)
    chemin = os.path.join(sortie, f'{slug}{"-apercu" if apercu else ""}.png')
    commun.rendre(sc, chemin)
    print(f'[extrude] {collection} {slug} -> {chemin}')
