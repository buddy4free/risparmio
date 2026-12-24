#!/usr/bin/env python3
"""Aggiorna i prezzi medi italiani mostrati come paragone in Statistiche -> Confronta (riga `const ISTATC` in fin-app.html).

Fonte: indice armonizzato IPCA per l'Italia (Istat), distribuito da Eurostat (prc_hicp_minr, base 2025=100). I codici dei gruppi si leggono dalla riga `const CARR`.
L'app non si collega a nessun sito: i numeri si scrivono qui e arrivano con la pubblicazione.
Uso: python3 sorgente/prezzi.py   -> scrive "aggiornato" o "niente di nuovo"; se i dati non convincono esce con errore senza toccare nulla.
"""
import json, os, re, sys, urllib.request
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fin-app.html')
BASE = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_hicp_minr?geo=IT&unit=I25&unit=RCH_MV12MAVR&sinceTimePeriod=2022-01'
s = open(F, encoding='utf-8').read(); n = lambda m: int(m[:4]) * 12 + int(m[5:])
carr = re.findall(r"^const CARR = (.*);$", s, re.M); assert len(carr) == 1, 'riga CARR non trovata'
codici = sorted(set(re.findall(r"'(CP\d+)'", carr[0]))); assert len(codici) >= 2, 'codici mancanti'
riga = re.compile(r"const ISTATC = \{to:'(\d{4}-\d{2})', s:\{[^}]*\}\};"); vecchia = riga.findall(s); assert len(vecchia) == 1, 'riga ISTATC non trovata'
k = json.load(urllib.request.urlopen(BASE + ''.join('&coicop18=' + c for c in codici), timeout=60)); D = k['dimension']; N = k['size'][-1]
assert k['id'] == ['freq', 'unit', 'coicop18', 'geo', 'time'] and k['size'][0] == k['size'][3] == 1, 'formato cambiato'
ku, kc, kt = D['unit']['category']['index'], D['coicop18']['category']['index'], D['time']['category']['index']
val = lambda u, c, m: k['value'].get(str((ku[u] * k['size'][2] + kc[c]) * N + kt[m]))
mesi = [m for m in sorted(kt) if all(val('I25', c, m) is not None for c in codici)][-30:]
assert len(mesi) == 30 and n(mesi[-1]) - n(mesi[0]) == 29, 'mesi mancanti'; assert n(mesi[-1]) >= n(vecchia[0]), 'i dati scaricati sono più vecchi'
gruppi = {}
for c in codici:
    w = [val('I25', c, m) for m in mesi]
    assert all(20 < x < 400 for x in w) and all(abs(b / a - 1) < .5 for a, b in zip(w, w[1:])), 'valori fuori misura per ' + c
    a12, uff = (sum(w[-12:]) / sum(w[-24:-12]) - 1) * 100, val('RCH_MV12MAVR', c, mesi[-1])
    assert uff is None or abs(a12 - uff) < .16, 'la media di %s non torna con quella ufficiale (%.2f, %s)' % (c, a12, uff)
    gruppi[c] = w
s2 = riga.sub(lambda _: "const ISTATC = {to:'%s', s:{%s}};" % (mesi[-1], ', '.join('%s:[%s]' % (c, ','.join('%g' % x for x in w)) for c, w in gruppi.items())), s)
if s2 == s: print('niente di nuovo'); sys.exit(0)
open(F, 'w', encoding='utf-8').write(s2)
print('aggiornato: fino a ' + mesi[-1])
