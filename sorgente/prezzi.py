#!/usr/bin/env python3
"""Aggiorna i prezzi al consumo italiani usati da "La tua inflazione" (riga `const ISTAT = ...` in fin-app.html).

Fonte: indice armonizzato IPCA per l'Italia (Istat), distribuito da Eurostat (prc_hicp_minr, base 2025=100).
L'app non si collega a nessun sito: i numeri si scrivono qui e arrivano con la pubblicazione.
Uso: python3 sorgente/prezzi.py   → scrive "aggiornato" o "niente di nuovo"; se i dati non convincono esce con errore senza toccare nulla.
"""
import json, os, re, sys, urllib.request
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fin-app.html')
URL = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_hicp_minr?geo=IT&coicop18=TOTAL&unit=I25&unit=RCH_MV12MAVR&sinceTimePeriod=2022-01'
j = json.load(urllib.request.urlopen(URL, timeout=60))
T = sorted(j['dimension']['time']['category']['index'].items(), key=lambda q: q[1]); U = j['dimension']['unit']['category']['index']
assert j['id'][-1] == 'time' and j['id'][1] == 'unit' and j['size'][0] == j['size'][2] == j['size'][3] == 1, 'formato cambiato'
serie = lambda u: {m: j['value'].get(str(U[u] * j['size'][-1] + i)) for m, i in T}
I, R = serie('I25'), serie('RCH_MV12MAVR')
mesi = [m for m, _ in T if I[m] is not None][-48:]
n = lambda m: int(m[:4]) * 12 + int(m[5:])
assert len(mesi) >= 24 and n(mesi[-1]) - n(mesi[0]) == len(mesi) - 1, 'mesi mancanti'
v = [float(I[m]) for m in mesi]
assert all(50 < x < 250 for x in v) and all(abs(b / a - 1) < .06 for a, b in zip(v, v[1:])), 'valori fuori misura'
m12 = (sum(v[-12:]) / sum(v[-24:-12]) - 1) * 100
assert R[mesi[-1]] is None or abs(m12 - R[mesi[-1]]) < .16, 'la media calcolata non torna con quella ufficiale'
s = open(F, encoding='utf-8').read(); riga = re.compile(r"const ISTAT = \{from:'(\d{4}-\d{2})', v:\[([^\]]*)\]\};")
vecchia = riga.findall(s); assert len(vecchia) == 1, 'riga ISTAT non trovata'
ult = n(vecchia[0][0]) + len(vecchia[0][1].split(',')) - 1 if vecchia[0][1] else 0
assert n(mesi[-1]) >= ult, 'i dati scaricati sono più vecchi'
nuova = "const ISTAT = {from:'%s', v:[%s]};" % (mesi[0], ','.join('%g' % x for x in v))
s2 = riga.sub(lambda _: nuova, s)
if s2 == s: print('niente di nuovo'); sys.exit(0)
open(F, 'w', encoding='utf-8').write(s2)
print('aggiornato: fino a %s, media 12 mesi %.2f%% (ufficiale %s%%)' % (mesi[-1], m12, R[mesi[-1]]))
