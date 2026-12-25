"""Converte i PNG di immagini_guida.js in WebP: python3 sorgente/immagini_guida.py <cartella dei PNG>"""
import sys, glob, os
from PIL import Image
qui = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*-*.png'))):
    tema, nome = os.path.basename(f)[:-4].split('-', 1)
    if tema not in ('dark', 'light'): continue
    i = Image.open(f).convert('RGB'); i.save(os.path.join(qui, 'guida', 'chiaro' if tema == 'light' else '', nome + '.webp'), 'WEBP', quality=82, method=6)
