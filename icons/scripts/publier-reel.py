"""Collection « Réel » (ADR-013, ADR-015) : rendus Blender → fichiers servis par l'API.

sources/blender/mises/<slug>--<mise>--<design>--<vue>.png (1024, fond transparent)
→ recadrés en carré sur le contenu (marge 6 %)
→ dist/3d/reel/<slug>/<mise>--<vue>--<design>.png (1024) et .webp (512)
→ et la variante par défaut (engagee, gauche, sobre) aussi en dist/3d/reel/<slug>.png / .webp,
  pour que le site et l'API la traitent comme les autres collections.
Seuls les designs pré-rendus (PRE_DESIGNS) sont publiés ; les autres se rendent à la demande (offre Studio).
Usage : python -I scripts/publier-reel.py   (depuis icons/)
"""
import glob
import os
import shutil
import numpy as np
from PIL import Image

DEFAUT = ('engagee', 'gauche', 'sobre')
PRE_DESIGNS = ('sobre', 'guilloche', 'bande', 'transparent')
# perspectives (ADR-031) : 5 angles × 3 hauteurs ; la rangée normale garde gauche, face, droite
VUES = tuple(f'{a}-{h}' if h else a for a in ('gauche-fort', 'gauche', 'face', 'droite', 'droite-fort') for h in ('bas', '', 'haut'))


def carre(im):
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 12)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    c = int(max(x1 - x0, y1 - y0) * 1.12)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    out = Image.new('RGBA', (c, c), (0, 0, 0, 0))
    out.paste(im.crop((cx - c // 2, cy - c // 2, cx - c // 2 + c, cy - c // 2 + c)), (0, 0))
    return out


def ecrire(im, base):
    im.resize((1024, 1024), Image.LANCZOS).save(base + '.png', optimize=True)
    im.resize((512, 512), Image.LANCZOS).save(base + '.webp', quality=88)


n, vus = 0, set()
for f in sorted(glob.glob('sources/blender/mises/*.png')):
    nom = os.path.basename(f)[:-4]
    if nom.endswith('-apercu'):
        continue
    slug, mise, design, vue = nom.split('--')
    if design not in PRE_DESIGNS or vue not in VUES:
        continue
    if slug not in vus:  # on repart de zéro pour chaque icône publiée
        shutil.rmtree(f'dist/3d/reel/{slug}', ignore_errors=True)
        os.makedirs(f'dist/3d/reel/{slug}')
        vus.add(slug)
    im = carre(Image.open(f).convert('RGBA'))
    ecrire(im, f'dist/3d/reel/{slug}/{mise}--{vue}--{design}')
    if (mise, vue, design) == DEFAUT:
        ecrire(im, f'dist/3d/reel/{slug}')
    n += 1
print(f'{n} variantes publiées')
