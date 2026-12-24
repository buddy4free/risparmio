/* La tua inflazione senza note: prezzi noti, abbonamenti separati, ricorrenti, annuali; fuori le quantità */
const {apri, demo} = require('./comune');
(async () => {
  let male = 0; const ok = (n, v, x) => { console.log((v ? 'ok  ' : 'NO  ') + n + (v ? '' : '  ' + (x || ''))); if (!v) male++; };
  const {b, p} = await apri(); await demo(p); const err = []; p.on('pageerror', e => err.push(String(e)));
  const R = await p.evaluate(() => { const cm = curYM(), out = {}, z = (k, g, c, s, a, n) => ({id:uid(), t:'out', c, s, a, n:n || '', d:addMonths(cm, -k) + '-' + g, p:'liq'}), M = (g, c, s, f, n) => Array.from({length:24}, (_, i) => z(i + 1, g, c, s, f(i + 1), n));
    const T = (nome, L, rec) => { S.rec = rec || []; S.tx = [z(24, '01', 'altro', '', 1)].concat(...L); save(); const I = inflVoci(); out[nome] = {need:I.need, v:I.v, L:I.L && I.L.map(x => [x.n, +x.a.toFixed(2), +x.b.toFixed(2), x.q])}; };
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
    /* due salvataggi nello stesso istante: i conti non restano quelli di prima */
    { const D = Date.now; Date.now = () => 1; S.rec = []; S.tx = [z(1, '10', 'casa', '', 10)]; save(); const a = monthTx(addMonths(cm, -1))[0].a; S.tx = [z(1, '10', 'casa', '', 20)]; save(); out.rev = [a, monthTx(addMonths(cm, -1))[0].a]; Date.now = D; }
    S.rec = []; S.tx = Array.from({length:9000}, (_, i) => ({id:'x' + i, t:'out', c:S.cats.out[i % 20].id, s:'', a:3 + i % 37, n:'', d:dayOffset(today(), -(i % 740)), p:'liq'})); save(); const t = Date.now(); inflCalc(); inflVoci(); out.ms = Date.now() - t;
    /* tutto il paniere, con indici finti ma facili: carburante +20%, cibo +10%, il resto come l'Italia +5% */
    const V0 = ISTAT.v.slice(), F0 = ISTAT.from, C0 = ISTATC.s, T0 = ISTATC.to, due = r => Array.from({length:30}, (_, i) => i < 18 ? 100 : 100 * r), W = () => { const I = inflCalc(); return I.need ? {need:1, mesi:I.mesi} : {v:I.v, A:I.A, N:I.N, B:I.B, full:I.full, exA:I.exA, out:I.out, tuoi:I.tuoi, it:I.IT.v}; };
    ISTAT.from = addMonths(cm, -30); ISTAT.v = due(1.05); ISTATC.to = addMonths(cm, -1); ISTATC.s = {CP0722:due(1.2), CP01:due(1.1)};
    S.rec = []; S.tx = [].concat(M('05', 'trasporti', 'Carburante', up(100, 60)), M('07', 'alimentari', '', up(200, 210)), M('09', 'altro', '', up(100, 50)), M('11', 'casa', 'Mutuo', up(500, 500))); save(); out.tutto = W(); nav({screen:'cmp'}); view.querySelectorAll('#cp-infl details').forEach(d => d.open = true); out.testo = document.getElementById('cp-infl').innerText.replace(/\s+/g, ' ');
    /* il mese più nuovo non c'è ancora: totale e gruppi usano gli stessi mesi */
    ISTAT.from = addMonths(cm, -32); ISTATC.to = addMonths(cm, -3); out.tardi = W(); ISTAT.from = addMonths(cm, -40); ISTATC.to = addMonths(cm, -11); out.vecchi = W(); nav({screen:'cmp'}); out.vecchiT = document.getElementById('cp-infl').innerText; ISTAT.from = addMonths(cm, -30); ISTATC.to = addMonths(cm, -1);
    /* rimborso: toglie dalla spesa; ricorrente: conta */
    S.tx = S.tx.concat(M('20', 'alimentari', '', up(-50, 0)).filter(x => x.a)); S.rec = [{id:'r1', t:'out', c:'altro', s:'', a:10, n:'', day:5, from:addMonths(cm, -24), to:null, skip:[], every:1, unit:'m', p:'liq'}]; save(); out.rimb = W(); S.rec = [];
    /* prezzo proprio dove si legge (palestra +10%), cambio di piano oltre il 25% = Istat, viaggi sempre dentro con l'Istat */
    S.tx = [].concat(M('05', 'sport', 'Palestra', up(40, 44)), M('10', 'abbonamenti', 'Streaming', up(10, 13.4)), M('14', 'viaggi', '', up(100, 170))); save(); out.miei = W(); nav({screen:'cmp'}); out.mieiT = document.getElementById('cp-infl').innerText.replace(/\s+/g, ' ');
    /* 5 mesi: solo la percentuale; 2 mesi: niente */
    S.tx = M('05', 'trasporti', 'Carburante', () => 120).slice(0, 5); save(); out.cinque = W(); nav({screen:'cmp'}); out.cinqueT = document.getElementById('cp-infl').innerText; S.tx = S.tx.slice(0, 2); save(); out.due = W(); nav({screen:'cmp'}); out.dueT = document.getElementById('cp-infl').innerText;
    S.tx = M('05', 'casa', '', () => 500); save(); nav({screen:'cmp'}); out.casaT = document.getElementById('cp-infl').innerText;
    ISTAT.v = V0; ISTAT.from = F0; ISTATC.s = C0; ISTATC.to = T0;
    /* ogni codice usato ha i suoi prezzi, lungo quanto serve e fino allo stesso mese del totale; ogni categoria di partenza è prevista */
    const cod = [...new Set(Object.values(PRZ).flatMap(m => Object.values(m)))].filter(k => k && k !== 'TOTAL'); out.manca = cod.filter(k => !(ISTATC.s[k] || []).length || ISTATC.s[k].length < 30).concat(DEF_OUT.filter(c => !PRZ[c.id]).map(c => c.id), DEF_OUT.flatMap(c => Object.keys(PRZ[c.id]).filter(k => k !== '_' && !c.subs.some(q => plainName(q) === k)))); out.fine = addMonths(ISTAT.from, ISTAT.v.length - 1) === ISTATC.to; return out; });
  const eq = (k, L) => ok(k, JSON.stringify((R[k].L || []).slice().sort()) === JSON.stringify(L.sort()), JSON.stringify(R[k]));
  eq('base', [['Affitto', 600, 660, 12], ['Streaming', 10, 11, 12], ['Palestra', 40, 44, 12]]); ok('+10% esatto senza note', Math.abs(R.base.v - 10) < .001, R.base.v);
  eq('dueStreaming', [['Streaming', 12.99, 13.99, 12], ['Streaming', 5.99, 5.99, 12]]); eq('stessoGiorno', [['Streaming', 12.99, 13.99, 12], ['Streaming', 5.99, 6.99, 12]]); eq('nuovo', [['Streaming', 10, 10, 12]]); eq('metaAnno', [['Musica', 10, 11, 12]]); eq('saltato', [['Musica', 10, 11, 11]]);
  eq('quantita', []); eq('annuali', [['Auto', 400, 440, 1], ['Auto', 200, 210, 1], ['Bollo auto', 180, 180, 1]]); eq('barbiere', [['Parrucchiere', 20, 22, 7]]); eq('ricorrente', [['Mutuo', 500, 500, 12]]); eq('conNota', [['Casa mia', 600, 660, 12], ['Streaming', 10, 11, 12]]);
  eq('cenaConNota', [['Caffè', 1.2, 1.3, 12]]);
  const X = R.tutto, vic = (a, b) => Math.abs(a - b) < .01; ok('tutto il paniere: spesa di prima, stessa spesa ai prezzi di oggi, spesa di adesso', vic(X.A, 4800) && vic(X.N, 1440 + 2640 + 1260) && vic(X.B, 3840) && X.full, JSON.stringify(X)); ok('percentuale pesata sulle proprie spese', vic(X.v, 11.25) && vic(X.it, 5), X.v); ok('il mutuo resta fuori ed è scritto', vic(X.exA, 6000) && /Mutuo \(6[.]?000 €\)/.test(R.testo), R.testo);
  ok('la scheda: prezzi e acquisti sommano alla differenza', /I prezzi salgono, ma hai speso meno/.test(R.testo) && /Per i prezzi \+540 €/.test(R.testo) && /−1[.]?500 €/.test(R.testo) && /In tutto −960 €/.test(R.testo) && /\+11,3%/.test(R.testo) && /più della media italiana/.test(R.testo), R.testo);
  ok('mesi Istat in ritardo: stesso conto; troppo vecchi: lo dice', vic(R.tardi.v, 11.25) && R.vecchi.need && /troppo vecchi/.test(R.vecchiT), JSON.stringify([R.tardi, R.vecchi, R.vecchiT])); ok('rimborsi e ricorrenti', vic(R.rimb.A, 4800 - 600 + 120), JSON.stringify(R.rimb));
  ok('prezzi propri dove si leggono, Istat per viaggi e cambi di piano', vic(R.miei.N, 480 * 1.1 + 120 * 1.05 + 1200 * 1.05) && vic(R.miei.tuoi, 480 / 18) && /27% con i prezzi che paghi tu/.test(R.mieiT), JSON.stringify([R.miei, R.mieiT]));
  ok('con 5 mesi solo la percentuale, con 2 spiega cosa manca', vic(R.cinque.v, 20) && !R.cinque.full && /ultimi 5 mesi/.test(R.cinqueT) && !/In tutto/.test(R.cinqueT) && R.due.need && /almeno 3 mesi/.test(R.dueT), JSON.stringify([R.cinque, R.cinqueT, R.dueT])); ok('solo spese senza prezzo: lo spiega', /serve la sottocategoria/.test(R.casaT), R.casaT); ok('prezzi Istat presenti per ogni categoria', !R.manca.length && R.fine, R.manca.join());
  ok('due salvataggi nello stesso istante', R.rev.join() === '10,20', R.rev);
  ok('veloce con 9.000 movimenti', R.ms < 500, R.ms); console.log('ms', R.ms); ok('nessun errore', !err.length, err.join());
  await b.close(); console.log(male ? male + ' PROVE NON SUPERATE' : 'Tutte le prove superate'); process.exit(male ? 1 : 0);
})();
