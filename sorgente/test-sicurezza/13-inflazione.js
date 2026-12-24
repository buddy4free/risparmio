/* Cosa ti è aumentato (solo prezzi letti nei pagamenti) e quanto/quante volte/ogni volta per alimentari, carburante, ristoranti. Senza note */
const {apri, demo} = require('./comune');
(async () => {
  let male = 0; const ok = (n, v, x) => { console.log((v ? 'ok  ' : 'NO  ') + n + (v ? '' : '  ' + (x || ''))); if (!v) male++; };
  const {b, p} = await apri(); await demo(p); const err = []; p.on('pageerror', e => err.push(String(e)));
  const R = await p.evaluate(() => { const cm = curYM(), out = {}, z = (k, g, c, s, a, n) => ({id:uid(), t:'out', c, s, a, n:n || '', d:addMonths(cm, -k) + '-' + g, p:'liq'}), M = (g, c, s, f, n) => Array.from({length:n || 24}, (_, i) => z(i + 1, g, c, s, f(i + 1))).filter(x => x.a);
    const up = (a, b, q) => k => k <= (q || 12) ? b : a, set = (L, rec) => { S.rec = rec || []; S.tx = [].concat(...L); S.priceNo = []; save(); };
    const T = (nome, L, rec) => { set(L, rec); const A = aumenti(); out[nome] = A.L.map(u => u.nm + ' ' + u.was + '>' + u.now + '=' + Math.round(u.y)).sort().join() + '|' + A.viste; };
    T('mensili', [M('05', 'casa', 'Affitto', up(600, 660, 6)), M('10', 'abbonamenti', 'Streaming', up(10, 11, 3)), M('12', 'sport', 'Palestra', () => 40)]);
    T('due', [M('05', 'abbonamenti', 'Streaming', up(12.99, 13.99, 5)), M('20', 'abbonamenti', 'Streaming', () => 5.99)]);
    T('dueCambi', [M('05', 'abbonamenti', 'Musica', k => k > 10 ? 10 : k > 4 ? 11 : 12)]);
    T('vecchio', [M('05', 'abbonamenti', 'Musica', up(10, 11, 18))]);
    T('quasiAnno', [M('05', 'abbonamenti', 'Musica', up(10, 11, 12))]);
    T('sceso', [M('05', 'bollette', 'Internet', up(30, 25, 4))]);
    T('pochi', [M('05', 'bollette', 'Internet', up(28, 30, 1), 5)]);
    T('finito', [M('05', 'bollette', 'Internet', up(28, 30, 6)).filter(x => x.d < addMonths(cm, -3))]);
    T('ballerino', [M('05', 'bollette', 'Telefono', k => 20 + k * 7 % 5)]);
    T('quantita', [M('05', 'alimentari', 'Supermercato', up(100, 110)), M('07', 'trasporti', 'Carburante', up(50, 55)), M('09', 'bollette', 'Luce', up(60, 64)), M('11', 'viaggi', '', up(40, 44))]);
    T('annuali', [[z(3, '10', 'assicurazioni', 'Auto', 470), z(15, '12', 'assicurazioni', 'Auto', 420), z(8, '10', 'assicurazioni', 'Auto', 210), z(20, '12', 'assicurazioni', 'Auto', 200), z(5, '20', 'tasse', 'Bollo auto', 180), z(17, '20', 'tasse', 'Bollo auto', 180), z(4, '20', 'salute', 'Visite mediche', 120), z(16, '20', 'salute', 'Visite mediche', 100)]]);
    set([M('05', 'bollette', 'Internet', up(28, 30, 6))]); S.priceNo = ['bollette|internet']; out.no = aumenti().L.length; 
    /* scheda: totale, voci, chi scende a parte */
    const sch = id => { nav({screen:'cmp'}); view.querySelectorAll('details').forEach(d => d.open = true); const e = document.getElementById(id); return e ? [...e.querySelectorAll('*')].reduce((t, q) => t + [...q.childNodes].filter(n => n.nodeType === 3).map(n => ' ' + n.data).join(''), '').replace(/\s+/g, ' ') : ''; };
    set([M('05', 'casa', 'Affitto', up(600, 610, 6)), M('10', 'abbonamenti', 'Streaming', up(10, 11, 3)), M('12', 'bollette', 'Internet', up(30, 25, 4))]); out.scheda = sch('cp-aum'); out.prima = !!(document.getElementById('cp-aum').compareDocumentPosition(document.getElementById('cp-cat') || document.body) & 4); document.querySelector('#cp-aum .item').click(); out.apre = !!document.querySelector('.dnpop, .dnp, [role=dialog]') || document.body.innerText.includes('610');
    history.length; document.querySelectorAll('.catpop, .dialog').forEach(e => e.remove());
    set([M('12', 'sport', 'Palestra', () => 40)]); out.nessuno = sch('cp-aum'); set([M('12', 'sport', 'Palestra', () => 40, 2)]); out.vuota = sch('cp-aum'); out.vuotaC = sch('cp-carr');
    /* carrello: 8 volte da 50 contro 7 da 56 al mese; l'Istat solo con due anni */
    const C0 = ISTATC.s, T0 = ISTATC.to, volte = (n, a, k0, m, c, s) => [].concat(...Array.from({length:m}, (_, i) => Array.from({length:n}, (_, q) => z(k0 + i, pad(1 + q * 3), c, s, a)))), due = r => Array.from({length:30}, (_, i) => i < 18 ? 100 : 100 * r);
    ISTATC.to = addMonths(cm, -1); ISTATC.s = {CP01:due(1.1), CP0722:due(1.2), CP111:due(1.05)};
    set([volte(8, 50, 13, 12, 'alimentari', 'Supermercato'), volte(7, 56, 1, 12, 'alimentari', 'Discount'), volte(2, 60, 1, 24, 'trasporti', 'Carburante'), M('02', 'trasporti', 'Taxi', () => 30)]); const c = carrDati(CARR[0]), g = carrDati(CARR[1]); out.c = [c.mese, c.volte, c.ogni].map(v => v.map(x => +x.toFixed(2)).join('>')).join(' ') + ' ' + c.it.toFixed(1); out.g = g.ogni.join('>') + ' ' + g.volte.join('>'); CARRI = 0; out.ct = sch('cp-carr'); document.querySelector('[data-carr="1"]').click(); out.cb = document.getElementById('cp-carr').innerText.replace(/\s+/g, ' ');
    ISTATC.to = addMonths(cm, -8); out.vecchi = carrDati(CARR[0]).it; ISTATC.to = addMonths(cm, -2); out.tardi = carrDati(CARR[0]).it.toFixed(1); ISTATC.s = C0; ISTATC.to = T0;
    set([volte(4, 50, 4, 3, 'alimentari', ''), volte(4, 55, 1, 3, 'alimentari', '')]); const t = carrDati(CARR[0]); out.tre = t.n + ' ' + t.ogni.join('>') + ' ' + t.it; CARRI = 0; out.treT = sch('cp-carr');
    set([volte(4, 50, 1, 24, 'alimentari', ''), M('20', 'alimentari', '', () => -20)]); out.rimb = carrDati(CARR[0]).mese.join('>') + ' ' + carrDati(CARR[0]).volte.join('>');
    out.istat = CARR.every(k => (ISTATC.s[k[2]] || []).length === 30) && CARR.every(k => S.cats.out.some(q => q.id === k[0])); out.reali = CARR.map(k => istatGr(k[2])); 
    /* due salvataggi nello stesso istante: i conti non restano quelli di prima */
    { const D = Date.now; Date.now = () => 1; S.rec = []; S.tx = [z(1, '10', 'casa', '', 10)]; save(); const a = monthTx(addMonths(cm, -1))[0].a; S.tx = [z(1, '10', 'casa', '', 20)]; save(); out.rev = [a, monthTx(addMonths(cm, -1))[0].a]; Date.now = D; }
    S.rec = []; S.tx = Array.from({length:9000}, (_, i) => ({id:'x' + i, t:'out', c:S.cats.out[i % 20].id, s:'', a:3 + i % 37, n:'', d:dayOffset(today(), -(i % 740)), p:'liq'})); save(); const t1 = Date.now(); aumHTML(); carrHTML(); out.ms = Date.now() - t1; return out; });
  const eq = (k, v) => ok(k + ': ' + (v || 'niente'), R[k] === v, R[k]);
  eq('mensili', 'Affitto 600>660=720,Streaming 10>11=12|3'); eq('due', 'Streaming 12.99>13.99=12|2'); eq('dueCambi', 'Musica 10>12=24|1'); eq('vecchio', '|1'); eq('quasiAnno', 'Musica 10>11=12|1'); eq('sceso', 'Internet 30>25=-60|1'); eq('pochi', 'Internet 28>30=24|1'); eq('finito', '|0'); eq('ballerino', '|0'); eq('quantita', '|0'); eq('annuali', 'Assicurazione auto 200>210=10,Assicurazione auto 420>470=50|3');
  ok('«Non è un aumento» vale anche qui', R.no === 0); ok('la scheda: solo gli aumenti nel totale, chi scende a parte', /\+132 € all'anno/.test(R.scheda) && /Affitto 600\s€ → 610\s€ al mese/.test(R.scheda) && /Costano meno Internet/.test(R.scheda) && /−60 €/.test(R.scheda) && R.prima, R.scheda); ok('toccando si vedono i pagamenti', R.apre);
  ok('nessun aumento e pochi dati: lo dice', /Nessun aumento/.test(R.nessuno) && /ne servono almeno 4/.test(R.vuota) && !R.vuotaC, R.nessuno + R.vuota + R.vuotaC);
  ok('alimentari: al mese, volte, ogni volta, Istat', R.c === '400>392 8>7 50>56 10.0', R.c); ok('carburante senza taxi', R.g === '60>60 2>2', R.g); ok('la scheda del carrello', /400 € 392 €/.test(R.ct) && /−8 €/.test(R.ct) && /\+12,0%/.test(R.ct) && /i prezzi del cibo.*\+10,0%/.test(R.ct) && /440 € al mese/.test(R.ct), R.ct); ok('si passa al carburante', /carburanti.*\+20,0%/.test(R.cb), R.cb);
  ok('Istat in ritardo sì, troppo vecchio no', R.vecchi === null && +R.tardi > 5, R.vecchi + ' ' + R.tardi); ok('con 6 mesi: 3 contro 3, senza Istat', R.tre === '3 50>55 null' && /Ultimi 3 mesi/.test(R.treT) && !/Istat,/.test(R.treT), R.tre + R.treT); ok('i rimborsi tolgono spesa, non contano come volte', R.rimb === '180>180 4>4', R.rimb);
  ok('prezzi Istat presenti', R.istat && R.reali.every(v => v === null || Math.abs(v) < 40), R.reali.join()); ok('due salvataggi nello stesso istante', R.rev.join() === '10,20', R.rev); ok('veloce con 9.000 movimenti', R.ms < 500, R.ms); console.log('ms', R.ms); ok('nessun errore', !err.length, err.join());
  await b.close(); console.log(male ? male + ' PROVE NON SUPERATE' : 'Tutte le prove superate'); process.exit(male ? 1 : 0);
})();
