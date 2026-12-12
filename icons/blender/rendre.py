"""Rend une ou plusieurs icônes de la collection « Réel » (ADR-013).

Usage (depuis icons/) :
  blender -b -P blender/rendre.py -- carte-inserer [billets-prendre ...] [--apercu]
--apercu : 512 px et 48 échantillons, pour itérer vite.
--carte=<design> : dessin de la carte (voir objets.DESIGNS ; défaut sobre).
--pose=<pose>     : position de l'objet et angle de vue (voir POSES ; défaut : celui de la mise en scène).
--vue=<vue>       : vue propre à la mise en scène (face, gauche, droite ; voir scenes.VUES).
--mise=<mise>     : mise en scène (voir scenes.MISES : flèches, trajectoire, halo… ; défaut engagee).
Sortie : sources/blender/variantes/<slug>--<design>--<pose>.png (1024 px, fond transparent) ;
         autre mise en scène : sources/blender/mises/<slug>--<mise>--<design>--<pose>.png.
"""
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)

import math  # noqa: E402

import bpy  # noqa: E402
import commun  # noqa: E402
import scenes  # noqa: E402
from objets import DESIGNS, Matieres  # noqa: E402

# Positions (ADR-013) : direction de la caméra et rotation de tout l'ensemble autour de l'axe Y (fente verticale).
POSES = {
    'trois-quarts-gauche': {'camera': (-0.75, -1.0, 0.85), 'rotation': 0},
    'trois-quarts-droite': {'camera': (0.75, -1.0, 0.85), 'rotation': 0},
    'face':                {'camera': (0.0, -1.0, 0.3), 'rotation': 0},
    'plongee':             {'camera': (-0.35, -0.7, 1.6), 'rotation': 0},
    'profil':              {'camera': (-1.5, -0.45, 0.45), 'rotation': 0},
    'fente-verticale':     {'camera': (-0.8, -1.0, 0.45), 'rotation': 90},
}

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
apercu = '--apercu' in args
design = next((a.split('=', 1)[1] for a in args if a.startswith('--carte=')), 'sobre')
pose = next((a.split('=', 1)[1] for a in args if a.startswith('--pose=')), None)
mise = next((a.split('=', 1)[1] for a in args if a.startswith('--mise=')), 'engagee')
vue = next((a.split('=', 1)[1] for a in args if a.startswith('--vue=')), None)
# --echantillons=<n> : moins d'échantillons pour les plaques (géométrie simple, débruitage) ; défaut 160
sauter = '--sauter-existants' in args  # reprise d'un lot interrompu : ne refait pas une image déjà rendue
echantillons = int(next((a.split('=', 1)[1] for a in args if a.startswith('--echantillons=')), 160))
assert design in DESIGNS, f'design inconnu : {design}'
assert pose is None or pose in POSES, f'pose inconnue : {pose}'
slugs = [a for a in args if not a.startswith('--')] or list(scenes.SCENES)
sortie = os.path.normpath(os.path.join(ICI, '..', 'sources', 'blender', 'variantes'))
os.makedirs(sortie, exist_ok=True)

for slug in slugs:
    if mise not in scenes.MISES.get(slug, {}):
        print(f'[reel] scène inconnue : {slug} / {mise}')
        continue
    if sauter and (mise != 'engagee' or vue):
        deja = os.path.normpath(os.path.join(sortie, '..', 'mises', f'{slug}--{mise}--{design}--{pose or vue or "naturelle"}.png'))
        if os.path.exists(deja):
            continue
    sc = commun.scene_vide()
    commun.reglages_rendu(sc, taille=512 if apercu else 1024, echantillons=48 if apercu else echantillons)
    objets, direction = scenes.MISES[slug][mise](Matieres(design))
    p = POSES[pose] if pose else {'camera': scenes.VUES[mise][vue] if vue else direction, 'rotation': 0}
    if p['rotation']:
        # tout tourne ensemble, outils de découpe compris, pour que les fentes restent en place
        pivot = bpy.data.objects.new('pivot', None)
        bpy.context.collection.objects.link(pivot)
        for o in list(bpy.context.scene.objects):
            if o.type in {'MESH', 'FONT'} and o.parent is None:
                o.parent = pivot
        pivot.rotation_euler = (0, math.radians(p['rotation']), 0)
    cam, centre = commun.camera(objets, direction=p['camera'])
    commun.studio(centre)
    fin = '-apercu' if apercu else ''
    if mise == 'engagee' and not vue:
        chemin = os.path.join(sortie, f'{slug}--{design}--{pose or "trois-quarts-gauche"}{fin}.png')
    else:
        dossier = os.path.join(sortie, '..', 'mises')
        os.makedirs(dossier, exist_ok=True)
        chemin = os.path.normpath(os.path.join(dossier, f'{slug}--{mise}--{design}--{pose or vue or "naturelle"}{fin}.png'))
    commun.rendre(sc, chemin)
    print(f'[reel] {slug} -> {chemin}')
