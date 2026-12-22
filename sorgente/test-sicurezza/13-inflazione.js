/* La tua inflazione senza note: prezzi noti, abbonamenti separati, ricorrenti, annuali; fuori le quantità */
const {apri, demo} = require('./comune');
(async () => {
  let male = 0; const ok = (n, v, x) => { console.log((v ? 'ok  ' : 'NO  ') + n + (v ? '' : '  ' + (x || ''))); if (!v) male++; };
  const {b, p} = await apri(); await demo(p); const err = []; p.on('pageerror', e => err.push(String(e)));
  const R = await p.evaluate(() => { const cm = curYM(), out = {}, z = (k, g, c, s, a, n) => ({id:uid(), t:'out', c, s, a, n:n || '', d:addMonths(cm, -k) + '-' + g, p:'liq'}), M = (g, c, s, f, n) => Array.from({length:24}, (_, i) => z(i + 1, g, c, s, f(i + 1), n));
    const T = (nome, L, rec) => { S.rec = rec || []; S.tx = [z(24, '01', 'altro', '', 1)].concat(...L); save(); const I = inflCalc(); out[nome] = {need:I.need, v:I.v, L:I.L && I.L.map(x => [x.n, +x.a.toFixed(2), +x.b.toFixed(2), x.q])}; };
    const up = (a, b) => k => k <= 12 ? b : a;
    T('base', [M('05', 'casa', 'Affitto', up(600, 660)), M('10', 'abbonamenti', 'Streaming', up(10, 11)), M('12', 'sport', 'Palestra', up(40, 44))]);
    T('dueStreaming', [M('05', 'abbonamenti', 'Streaming', up(12.99, 13.99)), M('20', 'abbonamenti', 'Streaming', up(5.99, 5.99))]);
    T('stessoGiorno', [M('10', 'abbonamenti', 'Streaming', up(12.99, 13.99)), M('10', 'abbonamenti', 'Streaming', up(5.99, 6.99))]);
    T('nuovo', [M('05', 'abbonamenti', 'Streaming', up(10, 10)), M('08', 'abbonamenti', 'Streaming', up(0, 17)).filter(x => x.a > 0)]);
    T('metaAnno', [M('05', 'abbonamenti', 'Musica', k => k <= 6 ? 12 : 10)]);
    T('saltato', [M('05', 'abbonamenti', 'Musica', up(10, 11)).filter((x, i) => i !== 4 && i !== 17)]);
    T('quantita', [M('05', 'alimentari', 'Supermercato', up(100, 110)), M('07', 'trasporti', 'Carburante', up(50, 55)), M('09', 'bollette', 'Luce', up(60, 64)), M('11', 'ristoranti', 'Ristorante', up(40, 44)), M('13', 'shopping', '', k => 20 + k * 7 % 50)]);
    T('annuali', [[z(3, '10', 'assicurazioni', 'Auto', 440), z(15, '12', 'assicurazioni', 'Auto', 400), z(8, '10', 'assicurazioni', 'Auto', 210), z(20, '12', 'assicurazioni', 'Auto', 200), z(5, '20', 'tasse', 'Bollo auto', 180), z(17, '20', 'tasse', 'Bollo auto', 180)]]);
    T('barbiere', [[1, 2.4, 4, 5.5, 7, 9, 10, 11.5].map(k => z(Math.floor(k), k % 1 ? '25' : '08', 'cura', 'Parrucchiere', 22)), [13, 14.4, 16, 18, 19.5, 21, 23].map(k => z(Math.floor(k), k % 1 ? '25' : '08', 'cura', 'Parrucchiere', 20))]);
    T('ricorrente', [], [{id:'r1', t:'out', c:'casa', s:'Mutuo', a:500, n:'', day:5, from:addMonths(cm, -24), to:null, skip:[], every:1, unit:'m', p:'liq'}]);
    T('conNota', [M('05', 'casa', 'Affitto', up(600, 660), 'Casa mia'), M('10', 'abbonamenti', 'Streaming', up(10, 11))]);
    T('cenaConNota', [M('05', 'ristoranti', 'Ristorante', k => (k <= 12 ? 44 : 36) + k % 3 * 8, 'Cena'), M('06', 'ristoranti', 'Bar e caffè', up(1.2, 1.3), 'Caffè')]);
    S.rec = []; S.tx = [z(24, '01', 'altro', '', 1)].concat(M('05', 'casa', 'Affitto', up(600, 660)), M('10', 'abbonamenti', 'Streaming', up(10, 11)), M('12', 'sport', 'Palestra', up(40, 44)), M('14', 'viaggi', '', up(900, 300))); save(); nav({screen:'cmp'}); out.giu = document.getElementById('cp-cov').innerText;
    /* due salvataggi nello stesso istante: i conti non restano quelli di prima */
    { const D = Date.now; Date.now = () => 1; S.rec = []; S.tx = [z(1, '10', 'casa', '', 10)]; save(); const a = monthTx(addMonths(cm, -1))[0].a; S.tx = [z(1, '10', 'casa', '', 20)]; save(); out.rev = [a, monthTx(addMonths(cm, -1))[0].a]; Date.now = D; }
    S.rec = []; S.tx = Array.from({length:9000}, (_, i) => ({id:'x' + i, t:'out', c:S.cats.out[i % 20].id, s:'', a:3 + i % 37, n:'', d:dayOffset(today(), -(i % 740)), p:'liq'})); save(); const t = Date.now(); inflCalc(); out.ms = Date.now() - t;
    S.tx = [z(24, '01', 'altro', '', 1)].concat(M('05', 'casa', 'Affitto', up(600, 660)), M('10', 'abbonamenti', 'Streaming', up(10, 11)), M('12', 'sport', 'Palestra', up(40, 44))); save(); nav({screen:'cmp'}); out.txt = document.getElementById('cp-infl').innerText; document.querySelector('#cp-how').open = true; out.how = document.getElementById('cp-how').innerText.replace(/\s+/g, ' '); S.tx = S.tx.slice(0, 26); save(); nav({screen:'cmp'}); out.poco = document.getElementById('cp-infl').innerText; return out; });
  const eq = (k, L) => ok(k, JSON.stringify((R[k].L || []).slice().sort()) === JSON.stringify(L.sort()), JSON.stringify(R[k]));
  eq('base', [['Affitto', 600, 660, 12], ['Streaming', 10, 11, 12], ['Palestra', 40, 44, 12]]); ok('+10% esatto senza note', Math.abs(R.base.v - 10) < .001, R.base.v);
  eq('dueStreaming', [['Streaming', 12.99, 13.99, 12], ['Streaming', 5.99, 5.99, 12]]); eq('stessoGiorno', [['Streaming', 12.99, 13.99, 12], ['Streaming', 5.99, 6.99, 12]]); eq('nuovo', [['Streaming', 10, 10, 12]]); eq('metaAnno', [['Musica', 10, 11, 12]]); eq('saltato', [['Musica', 10, 11, 11]]);
  eq('quantita', []); eq('annuali', [['Auto', 400, 440, 1], ['Auto', 200, 210, 1], ['Bollo auto', 180, 180, 1]]); eq('barbiere', [['Parrucchiere', 20, 22, 7]]); eq('ricorrente', [['Mutuo', 500, 500, 12]]); eq('conNota', [['Casa mia', 600, 660, 12], ['Streaming', 10, 11, 12]]);
  eq('cenaConNota', [['Caffè', 1.2, 1.3, 12]]); ok('prezzi su e spesa totale giù: la scheda lo dice', /3 voci/.test(R.giu) && /sceso del 3[0-9]%/.test(R.giu), R.giu);
  ok('due salvataggi nello stesso istante', R.rev.join() === '10,20', R.rev);
  ok('veloce con 9.000 movimenti', R.ms < 500, R.ms); console.log('ms', R.ms); ok('la scheda mostra il risultato', R.txt.includes('10,0%'), R.txt); ok('il conto è spiegato con i numeri', /7[.]?800 €/.test(R.how) && /8[.]?580 €/.test(R.how) && /780 €/.test(R.how) && /Affitto · 12 volte/.test(R.how), R.how); ok('con poche voci lo spiega', R.poco.includes('La nota non serve') && R.poco.includes('ce n\'è una'), R.poco); ok('nessun errore', !err.length, err.join());
  await b.close(); console.log(male ? male + ' PROVE NON SUPERATE' : 'Tutte le prove superate'); process.exit(male ? 1 : 0);
})();
