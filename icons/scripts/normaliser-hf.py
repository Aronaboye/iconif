"""Images 3D générées sur Higgsfield (déjà à fond transparent) : sources/hf/<collection>-<slug>.png
→ recadrées en carré sur le contenu (marge 6 %) → dist/3d/<collection>/<slug>.png (1024) et .webp (512).
Usage : python -I scripts/normaliser-hf.py   (depuis icons/)"""
import glob, os
import numpy as np
from PIL import Image

COLLECTIONS = ('argile', 'bloc', 'satin', 'verre')
for f in sorted(glob.glob('sources/hf/*.png')):
    nom = os.path.basename(f)[:-4]
    col, slug = nom.split('-', 1)
    assert col in COLLECTIONS, nom
    im = Image.open(f).convert('RGBA')
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 12)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    c = int(max(x1 - x0, y1 - y0) * 1.12)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    carre = Image.new('RGBA', (c, c), (0, 0, 0, 0))
    carre.paste(im.crop((cx - c // 2, cy - c // 2, cx - c // 2 + c, cy - c // 2 + c)), (0, 0))
    os.makedirs(f'dist/3d/{col}', exist_ok=True)
    carre.resize((1024, 1024), Image.LANCZOS).save(f'dist/3d/{col}/{slug}.png', optimize=True)
    carre.resize((512, 512), Image.LANCZOS).save(f'dist/3d/{col}/{slug}.webp', quality=88)
    print('ok', col, slug)
