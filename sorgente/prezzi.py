#!/usr/bin/env python3
"""Aggiorna i prezzi al consumo italiani usati da "La tua inflazione" (righe `const ISTAT` e `const ISTATC` in fin-app.html).

Fonte: indice armonizzato IPCA per l'Italia (Istat), distribuito da Eurostat (prc_hicp_minr, base 2025=100).
Il totale serve per la media italiana, i singoli gruppi (codici presi dalla riga `const PRZ`) per pesare i prezzi sulle spese di ognuno.
L'app non si collega a nessun sito: i numeri si scrivono qui e arrivano con la pubblicazione.
Uso: python3 sorgente/prezzi.py   → scrive "aggiornato" o "niente di nuovo"; se i dati non convincono esce con errore senza toccare nulla.
"""
import json, os, re, sys, urllib.request
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fin-app.html')
BASE = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_hicp_minr?geo=IT&unit=I25&unit=RCH_MV12MAVR&sinceTimePeriod=2022-01'
j = json.load(urllib.request.urlopen(BASE + '&coicop18=TOTAL', timeout=60))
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
# ---- un indice per tipo di spesa, stessi ultimi 30 mesi
prz = re.findall(r"^const PRZ = (.*);$", s, re.M); assert len(prz) == 1, 'riga PRZ non trovata'
codici = sorted(set(re.findall(r"'(CP\d+|IGD_NNRG)'", prz[0]))); assert len(codici) > 30, 'codici mancanti'
k = json.load(urllib.request.urlopen(BASE + ''.join('&coicop18=' + c for c in codici), timeout=60)); D = k['dimension']; N = k['size'][-1]
assert k['id'] == ['freq', 'unit', 'coicop18', 'geo', 'time'] and k['size'][0] == k['size'][3] == 1, 'formato cambiato (gruppi)'
ku, kc, kt = D['unit']['category']['index'], D['coicop18']['category']['index'], D['time']['category']['index']
val = lambda u, c, m: k['value'].get(str((ku[u] * k['size'][2] + kc[c]) * N + kt[m]))
gruppi = {}
for c in codici:
    w = [val('I25', c, m) for m in mesi[-30:]]
    assert all(x is not None and 20 < x < 400 for x in w), 'dati mancanti per ' + c
    assert all(abs(b / a - 1) < .5 for a, b in zip(w, w[1:])), 'salto anomalo per ' + c
    a12, uff = (sum(w[-12:]) / sum(w[-24:-12]) - 1) * 100, val('RCH_MV12MAVR', c, mesi[-1])
    assert uff is None or abs(a12 - uff) < .16, 'la media di %s non torna con quella ufficiale (%.2f, %s)' % (c, a12, uff)
    gruppi[c] = w
rigac = re.compile(r"const ISTATC = \{to:'\d{4}-\d{2}', s:\{[^}]*\}\};"); assert len(rigac.findall(s)) == 1, 'riga ISTATC non trovata'
nuovac = "const ISTATC = {to:'%s', s:{%s}};" % (mesi[-1], ', '.join('%s:[%s]' % (c, ','.join('%g' % x for x in w)) for c, w in gruppi.items()))
s2 = rigac.sub(lambda _: nuovac, riga.sub(lambda _: nuova, s))
if s2 == s: print('niente di nuovo'); sys.exit(0)
open(F, 'w', encoding='utf-8').write(s2)
print('aggiornato: fino a %s, media 12 mesi %.2f%% (ufficiale %s%%)' % (mesi[-1], m12, R[mesi[-1]]))
