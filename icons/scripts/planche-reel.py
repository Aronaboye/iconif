"""Planches de revue de la collection « Réel » (ADR-013) : chaque rendu posé sur un écran de guichet 800 × 600.

Usage (depuis icons/) : python -I scripts/planche-reel.py <slug> "<consigne FR>" "<consigne EN>"
Produit sources/blender/ecrans/<slug>--designs.png, <slug>--positions.png et <slug>--mises.png.
Banque fictive, aucune marque réelle. Outil de revue interne : ces écrans ne sont pas livrés.
"""
import os
import sys
from PIL import Image, ImageDraw, ImageFont

POLICES = 'C:/Windows/Fonts/'
FOND, MARQUE = (70, 80, 100), (31, 78, 85)

DESIGNS = [('sobre', 'Sobre'), ('guilloche', 'Guilloché'), ('ondes', 'Ondes'), ('bande', 'Bicolore'),
           ('facettes', 'Losanges'), ('transparent', 'Transparente'), ('vertical', 'Verticale')]
MISES = [('engagee', 'Carte engagée'), ('deux-fleches', 'Deux flèches'), ('chevrons', 'Chevrons'),
         ('trajectoire', 'Trajectoire'), ('fente-lumineuse', 'Fente lumineuse'), ('fleche-courbe', 'Flèche courbe')]
POSES = [('trois-quarts-gauche', 'Trois-quarts gauche'), ('trois-quarts-droite', 'Trois-quarts droite'), ('face', 'De face'),
         ('plongee', 'Plongée'), ('profil', 'Profil'), ('fente-verticale', 'Fente verticale')]


def police(nom, taille):
    return ImageFont.truetype(POLICES + nom, taille)


def ecran(icone, fr, en):
    W, H = 800, 600
    im = Image.new('RGBA', (W, H), FOND + (255,))
    d = ImageDraw.Draw(im)
    for y in range(80, H):
        t = (y - 80) / (H - 80)
        d.line([(0, y), (W, y)], fill=tuple(int(c * (1 - .18 * t)) for c in FOND))
    d.rectangle([0, 0, W, 80], fill='white')
    d.rounded_rectangle([24, 18, 68, 62], radius=10, fill=MARQUE)
    d.rounded_rectangle([34, 34, 58, 40], radius=3, fill='white')
    d.text((80, 22), 'Banque Démo', font=police('segoeuib.ttf', 30), fill=MARQUE)
    d.text((W - 24, 24), 'Service client', font=police('segoeui.ttf', 16), fill=(110, 118, 130), anchor='ra')
    d.text((W - 24, 44), '+221 33 000 00 00', font=police('segoeuib.ttf', 18), fill=(60, 68, 80), anchor='ra')
    d.text((40, 122), fr, font=police('segoeuib.ttf', 40), fill='white')
    d.text((40, 186), en, font=police('segoeui.ttf', 26), fill=(222, 228, 236))
    ic = Image.open(icone).convert('RGBA').resize((420, 420), Image.LANCZOS)
    im.alpha_composite(ic, (390, 95))
    for x0, txt, gauche in [(16, '‹  Opérations sans carte', True), (W / 2 + 8, 'Choisir la langue  ›', False)]:
        x1 = x0 + W / 2 - 24
        d.rounded_rectangle([x0, H - 86, x1, H - 16], radius=10, fill='white')
        d.text((x0 + 22 if gauche else x1 - 22, H - 51), txt, font=police('segoeuib.ttf', 22), fill=(40, 48, 60), anchor='lm' if gauche else 'rm')
    return im.convert('RGB')


def planche(titre, sous_titre, ecrans, sortie, colonnes=3):
    lignes = (len(ecrans) + colonnes - 1) // colonnes
    pw, ph = colonnes * 840 + 40, lignes * 700 + 140
    pl = Image.new('RGB', (pw, ph), (245, 244, 242))
    d = ImageDraw.Draw(pl)
    d.text((40, 30), titre, font=police('segoeuib.ttf', 36), fill=(31, 31, 31))
    d.text((40, 80), sous_titre, font=police('segoeui.ttf', 22), fill=(68, 71, 70))
    for i, (e, nom) in enumerate(ecrans):
        x, y = 40 + (i % colonnes) * 840, 140 + (i // colonnes) * 700
        d.rounded_rectangle([x, y, x + 820, y + 620], radius=22, fill=(28, 28, 30))
        pl.paste(e, (x + 10, y + 10))
        d.text((x + 10, y + 636), f'{i + 1}. {nom}', font=police('segoeuib.ttf', 28), fill=(31, 31, 31))
    pl.save(sortie)
    print(sortie)


if __name__ == '__main__':
    slug, fr, en = sys.argv[1], sys.argv[2], sys.argv[3]
    src = 'sources/blender/variantes'
    os.makedirs('sources/blender/ecrans', exist_ok=True)
    chemin = lambda d, p: f'{src}/{slug}--{d}--{p}.png'
    designs = [(ecran(chemin(d, 'trois-quarts-gauche'), fr, en), n) for d, n in DESIGNS if os.path.exists(chemin(d, 'trois-quarts-gauche'))]
    poses = [(ecran(chemin('sobre', p), fr, en), n) for p, n in POSES if os.path.exists(chemin('sobre', p))]
    note = 'Rendu Blender 1024 px sur un écran de guichet 800 × 600. Banque fictive, numéro de carte factice, aucune marque réelle.'
    planche(f'« {fr} » — {len(designs)} designs de carte (même palette, dessins différents)', note, designs, f'sources/blender/ecrans/{slug}--designs.png', colonnes=4)
    planche(f'« {fr} » — {len(poses)} positions de l\'icône', note, poses, f'sources/blender/ecrans/{slug}--positions.png')
    mise = lambda m: chemin('sobre', 'trois-quarts-gauche') if m == 'engagee' else f'sources/blender/mises/{slug}--{m}--sobre--naturelle.png'
    mises = [(ecran(mise(m), fr, en), n) for m, n in MISES if os.path.exists(mise(m))]
    planche(f'« {fr} » — {len(mises)} mises en scène (ce que l\'icône raconte)', note, mises, f'sources/blender/ecrans/{slug}--mises.png')
    # chaque mise en scène sous trois vues (aperçus 512 px suffisants pour la revue)
    VUES = [('face', 'de face'), ('gauche', 'trois-quarts gauche'), ('droite', 'trois-quarts droite')]
    vue = lambda m, v: f'sources/blender/mises/{slug}--{m}--sobre--{v}-apercu.png'
    vues = [(ecran(vue(m, v), fr, en), f'{n} — {nv}') for m, n in MISES for v, nv in VUES if os.path.exists(vue(m, v))]
    if vues:
        planche(f'« {fr} » — {len(MISES)} mises en scène × 3 vues', note.replace('1024 px', '512 px (aperçu)'), vues, f'sources/blender/ecrans/{slug}--mises-vues.png')
