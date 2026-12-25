#!/usr/bin/env python3
"""Costruisce l'anteprima per l'artifact di Lorenzo (non per i tester): loghi dentro la pagina e
lezioni, tappe e domande del giorno tutte aperte. Uso: python3 sorgente/anteprima.py /percorso/uscita.html
Poi si pubblica sull'artifact https://claude.ai/artifact/SKGYXcdzEhsYz7Btngm8hq (slug cd016ef5-7c8d-4056-a471-679ff234f26c)."""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)) + '/'
L = json.load(open(D + 'logo.json')); s = open(D + 'fin-app.html').read()
# Vita virtuale: se è in stand-by (GIOCO = false) al posto del gioco va un segnaposto, così nessuno lo scarica
VUOTO="const VITA={KEY:'b4f-vita-1',smonta(){},monta(){},copertina(){},stato:()=>null,sa:()=>false};"
assert s.count('/*__VITA__*/')==1 and s.count('const GIOCO = ')==1; s=s.replace('/*__VITA__*/',open(D+'vita-virtuale/gioco.js').read() if 'const GIOCO = true;' in s else VUOTO)
for k, v in [('__ENSO__', L.get('enso', '')), ('__WORD__', L.get('word', '')), ('__FULL__', L.get('full', ''))]: s = s.replace(k, v)
assert s.count('const PREVIEW = false;') == 1; s = s.replace('const PREVIEW = false;', 'const PREVIEW = true;')
open(sys.argv[1], 'w').write(s); print('anteprima scritta in', sys.argv[1])
