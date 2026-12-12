"""3D Blender des collections Argile, Bloc, Satin, Verre (ADR-028) → fichiers servis par l'API.

sources/blender/extrude/<collection>/<slug>.png (1024, fond transparent)
→ recadré en carré sur le contenu (marge 12 %) → dist/3d/<collection>/<slug>.png (1024) et .webp (512).
Ne remplace jamais une 3D déjà publiée (rendus IA, ADR-002/007) : ne comble que les icônes « à venir ».
Usage : python -I scripts/publier-extrude.py   (depuis icons/)
"""
import glob
import os
import numpy as np
from PIL import Image


def carre(im):
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 12)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    c = int(max(x1 - x0, y1 - y0) * 1.24)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    out = Image.new('RGBA', (c, c), (0, 0, 0, 0))
    out.paste(im.crop((cx - c // 2, cy - c // 2, cx - c // 2 + c, cy - c // 2 + c)), (0, 0))
    return out


n = 0
for f in sorted(glob.glob('sources/blender/extrude/*/*.png')):
    if f.endswith('-apercu.png'):
        continue
    collection = os.path.basename(os.path.dirname(f))
    slug = os.path.basename(f)[:-4]
    base = f'dist/3d/{collection}/{slug}'
    if os.path.exists(base + '.png') and not os.path.exists(base + '.blender'):
        continue  # 3D existante (IA) : on n'y touche pas
    os.makedirs(os.path.dirname(base), exist_ok=True)
    im = carre(Image.open(f).convert('RGBA'))
    im.resize((1024, 1024), Image.LANCZOS).save(base + '.png', optimize=True)
    im.resize((512, 512), Image.LANCZOS).save(base + '.webp', quality=88)
    open(base + '.blender', 'w').close()  # marque : rendu Blender, republiable
    n += 1
print(f'{n} rendus Blender publiés')
