"""Télécharge les variantes 3D terminées depuis une réponse ElevenLabs sauvegardée (JSON).
Usage : python -I recuperer-3d.py <reponse.json> <dossier sources/3d>"""
import json, sys, os, subprocess

SESSIONS = {
    'carte-inserer': ['3L5PuWD8py9SWI5bwh9c', 'a2nlpJMAuuPZe09zZb3C', '7U5tgTw0C3OUQDgC47wQ', 'mUPcBKmuOvn80hNdRaQ4'],
    'carte-retenue': ['UV7W22mfydg2iyxrA8Xq', 'flnjgfBAmU2TzRYs7SUe', 'iyWZ71WrELGh7V302Jd4', 'eAGCP0XzNRnWLKOqRkgH'],
    'carte-sans-contact': ['sDUjjHdkfZLGVFYfK9O4', 'V3n4cf1VqFdViighy9Kq', 'Mv8aX9NP0xjfoHh8txyM', 'mydh5rwt8mrmHQzSiVC4'],
    'code-saisir': ['sgGvo5W0gXDgd2aBOvR6', 'Nf2ugRFqffOIcmHcu3eu', 'Y3EGC5VPgbbNqzP7nziN', 'gnlXcKurJ3XruFSPsa8S'],
    'clavier-cacher': ['faBEGmM0aEyZKDMEE9eU', '3zatdEQIRvLJ6drVfSHt', 'WseHYUGxUZ4BrIqnOeDX', 'r1Iy78CHPJtelziXnPjw'],
    'billets-prendre': ['nMOPvlabRvC0MosNqB9B', 'gOjSNeSfmYMAOSr8RUOJ', '7zjTHzddHrgrY18BPvk8', 'lBL8zEktzrTl9NYXQCBz'],
    'ticket-prendre': ['O2k436oLZT3oDV3GCuSG', 'KuG9Z7fZprXV2P1qliZq', 'FzRvn9J01lKApIHzfFDl', 'tlaBt3iErXow9NXswQqh'],
    'depot-billets': ['rMeO2LJLRParHwMf3grr', 'GuyrnLvjVa6kLh9jwEL2', 'wfkfZVuiuaKufxPGy9J4', 'wfpy9M20yuk6Yvksvegl'],
    'retrait-qr': ['JauDRbFhiXaa1oGbAzBb', 'oR7BN1T09kCBTpkGaOyi', 'AVNPquockvDP0xEMYSDB', 'xlFTIOIjzTgakPkaXirg'],
    'patienter': ['0CzPfyj3TrLAzUHUl8T2', 'Me8h0rwkbcGfat1tyUxI', 'aeMxXBr2Khu8vXLDSAKe', 'XoO1GhwitJC7joYDtRGR'],
    'hors-service': ['zkqycDi1KUrEeMH84ZtO', 'SeqMmEK145iDh7z1ywcc', 'Z3h2BlgI8EaQIeqVyHpI', 'ow6YRNY4KCUaW2BZHKxM'],
}
par_session = {s: (slug, i + 1) for slug, ss in SESSIONS.items() for i, s in enumerate(ss)}

racine = sys.argv[-1]
data = {'media': [], 'generations': []}
for f in sys.argv[1:-1]:
    d = json.load(open(f, encoding='utf-8'))
    data['media'] += [{'master_url': g.get('content_url')} for g in d.get('generations', [])]
    data['generations'] += d.get('generations', [])
# chaque élément de media correspond à une génération ; on retrouve la session dans l'URL
for m in data.get('media', []):
    url = m.get('master_url') or ''
    sess = next((s for s in par_session if f'/{s}/' in url), None)
    if not sess:
        continue
    slug, n = par_session[sess]
    dest = os.path.join(racine, slug, f'v{n}.png')
    if os.path.exists(dest):
        continue
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    subprocess.run(['curl', '-s', '--retry', '3', '-o', dest, url], check=True)
    print('ok', slug, n)
etat = [(g['id'], g['status']) for g in data.get('generations', [])]
print('terminées :', sum(1 for _, s in etat if s == 'completed'), '/', len(etat))
