"""Détoure les variantes 3D retenues : le fond blanc devient transparent, l'ombre de contact
reste en noir semi-transparent (elle se pose sur n'importe quel fond). Recadre en carré.
Usage : python -I scripts/detourer-3d.py   (depuis icons/)"""
import json, os
import numpy as np
from PIL import Image, ImageDraw

CHOIX = json.load(open('src/choix-3d.json', encoding='utf-8'))
os.makedirs('dist/3d/argile', exist_ok=True)

for slug, v in CHOIX.items():
    im = Image.open(f'sources/3d/{slug}/v{v}.png').convert('RGB')
    a = np.asarray(im).astype(np.int16)
    mx, mn = a.max(2), a.min(2)
    # fond ou ombre = gris (peu saturé) et assez clair
    gris = ((mx - mn) < 14) & (mn > 120)
    m = Image.fromarray((gris * 255).astype(np.uint8)).copy()
    h, w = gris.shape
    # remplissage depuis les bords : seul le gris relié au bord est du fond
    for x, y in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]:
        if m.getpixel((x, y)) == 255:
            ImageDraw.floodfill(m, (x, y), 128)
    # + les poches très claires enfermées (sous les objets, entre les billets)
    fond = (np.asarray(m) == 128) | (gris & (mn > 228))
    lum = a.mean(2)
    blanc = np.percentile(lum[fond], 95)            # blanc réel du fond (légèrement cassé)
    alpha = np.where(fond, np.clip((blanc - lum) / blanc * 1.6, 0, 1), 1.0)
    alpha[fond & (alpha < 0.04)] = 0
    rgb = np.where(fond[..., None], 0, a).astype(np.uint8)
    out = np.dstack([rgb, (alpha * 255).astype(np.uint8)])
    img = Image.fromarray(out, 'RGBA')
    # carré centré sur le contenu, 6 % de marge
    ys, xs = np.where(alpha > 0.05)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    c = int(max(x1 - x0, y1 - y0) * 1.12)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    carre = Image.new('RGBA', (c, c), (0, 0, 0, 0))
    carre.paste(img.crop((cx - c // 2, cy - c // 2, cx - c // 2 + c, cy - c // 2 + c)), (0, 0))
    carre.resize((1024, 1024), Image.LANCZOS).save(f'dist/3d/argile/{slug}.png', optimize=True)
    carre.resize((512, 512), Image.LANCZOS).save(f'dist/3d/argile/{slug}.webp', quality=88)
    print('ok', slug)
