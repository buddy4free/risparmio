/* Abbonamenti da riconoscere: anche senza nota, con prezzi che cambiano, una volta all'anno; e niente falsi allarmi */
const {apri, demo} = require('./comune');
(async () => {
  let male = 0; const ok = (n, v, x) => { console.log((v ? 'ok  ' : 'NO  ') + n + (v ? '' : '  ' + (x || ''))); if (!v) male++; };
  const {b, p} = await apri(); await demo(p); const err = []; p.on('pageerror', e => err.push(String(e)));
  const R = await p.evaluate(() => { const cm = curYM(), out = {}, tx0 = S.tx, r0 = S.rec, d0 = S.dues, no0 = S.subNo;
    /* giorni sempre passati: si parte dal mese scorso se il giorno di questo mese deve ancora arrivare */
    const back = (k, g) => { const ym = addMonths(cm, -k - (cm + '-' + g > today() ? 1 : 0)); return ym + '-' + g; };
    const T = (nome, righe, o) => { o = o || {}; S.rec = o.rec || []; S.dues = o.dues || []; S.subNo = o.no || []; S.tx = righe.map(([k, g, a, n, c, s]) => ({id:uid(), t:'out', c:c || 'abbonamenti', s:s === undefined ? 'Streaming' : s, a, n:n || '', d:back(k, g), p:'liq'})); out[nome] = subFind().map(q => [q.x.a, q.n, !!q.yr, q.k]); };
    const m = (N, g, a, n, c, s) => Array.from({length:N}, (_, k) => [k, g, a, n, c, s]), rec = (a, day, s, c) => ({id:uid(), t:'out', c:c || 'abbonamenti', s:s || '', a, n:'', day, from:cm, to:null, skip:[], every:1, unit:'m', start:back(0, '10')});
    T('nota', m(3, '10', 9.99, 'Netflix')); T('senza', m(3, '10', 9.99)); T('due', m(2, '10', 9.99)); T('uno', m(1, '10', 9.99)); T('senzasotto', m(2, '10', 9.99, '', '', ''));
    T('diversi', [...m(3, '10', 13.99), ...m(3, '18', 5.99), ...m(3, '10', 10.99, '', '', 'Musica')]);
    T('prezzo', [[0, '10', 12.99], [1, '10', 9.99], [2, '10', 9.99]]); T('mesi', [[0, '10', 9.99, 'Netflix dicembre'], [1, '10', 9.99, 'Netflix novembre'], [2, '10', 9.99, 'Netflix 10']]); T('dimenticata', [[0, '10', 9.99, 'Netflix'], [1, '10', 9.99], [2, '10', 9.99, 'Netflix']]);
    T('palestra2', m(2, '10', 45, '', 'sport', 'Palestra')); T('palestra3', m(3, '10', 45, '', 'sport', 'Palestra')); T('luce', [[0, '10', 60, '', 'bollette', 'Luce'], [1, '10', 85, '', 'bollette', 'Luce'], [2, '10', 71, '', 'bollette', 'Luce']]);
    T('spesa', m(5, '10', 50, '', 'alimentari', 'Supermercato')); T('benzina', m(5, '10', 50, '', 'trasporti', 'Carburante')); T('bar', [].concat(...['04', '09', '14', '19', '24'].map(g => m(4, g, 10, '', 'svago', 'Hobby'))));
    T('anno', [[0, '10', 49.9], [12, '10', 45]]); T('annoGiaMensile', [...m(1, '10', 9.99), [11, '10', 9.99], [12, '10', 9.99]]); T('assicurazione', [[2, '10', 420, '', 'assicurazioni', 'Auto'], [14, '10', 400, '', 'assicurazioni', 'Auto']]); T('regalo', [[0, '10', 50, '', 'regali_out', 'Regali'], [12, '10', 50, '', 'regali_out', 'Regali']]);
    T('gia', m(4, '10', 9.99), {rec:[rec(9.99, 10, 'Streaming')]}); T('giaAltra', m(4, '10', 9.99, '', '', 'Musica'), {rec:[rec(13.99, 12, 'Streaming')]}); T('giaScadenza', [[0, '10', 49.9], [12, '10', 49.9]], {dues:[{id:'d', n:'Cloud', c:'abbonamenti', a:49.9, freq:'y', date:'2027-12-01'}]});
    T('disdetto', m(4, '10', 9.99).map(q => [q[0] + 3, ...q.slice(1)])); T('noVecchio', m(4, '10', 9.99, 'Rivista Prova'), {no:['rivista prova|abbonamenti']});
    const t = Date.now(); S.tx = Array.from({length:6000}, (_, i) => ({id:'x' + i, t:'out', c:S.cats.out[i % 20].id, s:'', a:3 + i % 37, n:'', d:dayOffset(today(), -(i % 720)), p:'liq'})); S.rec = []; subFind(); out.ms = Date.now() - t;
    S.tx = tx0; S.rec = r0; S.dues = d0; S.subNo = no0; return out; });
  const uno = (k, a, n, y) => ok(k, R[k].length === 1 && R[k][0][0] === a && R[k][0][1] === n && R[k][0][2] === !!y, JSON.stringify(R[k])), zero = k => ok(k + ': niente', !R[k].length, JSON.stringify(R[k]));
  uno('nota', 9.99, 3); uno('senza', 9.99, 3); uno('due', 9.99, 2); uno('senzasotto', 9.99, 2); uno('prezzo', 12.99, 3); uno('mesi', 9.99, 3); uno('dimenticata', 9.99, 3); uno('palestra3', 45, 3); uno('anno', 49.9, 2, 1); uno('assicurazione', 420, 2, 1); uno('giaAltra', 9.99, 4);
  ok('tre abbonamenti senza nota restano tre', R.diversi.length === 3 && R.diversi.every(q => q[1] === 3), JSON.stringify(R.diversi));
  ['uno', 'palestra2', 'luce', 'spesa', 'benzina', 'bar', 'annoGiaMensile', 'regalo', 'gia', 'giaScadenza', 'disdetto', 'noVecchio'].forEach(zero);
  ok('veloce con 6.000 movimenti', R.ms < 400, R.ms + ' ms'); console.log('ms', R.ms);
  /* nella schermata: esito sempre scritto, Sì (mese e anno) e No */
  const V = await p.evaluate(() => { const o = {}, cm = curYM(), bk = (k, g) => addMonths(cm, -k - (cm + '-' + g > today() ? 1 : 0)) + '-' + g, add = (k, g, a, s) => S.tx.push({id:uid(), t:'out', c:'abbonamenti', s, a, n:'', d:bk(k, g), p:'liq'}), txt = () => document.getElementById('rec-sub').innerText;
    S.tx = S.tx.filter(x => x.t === 'in'); S.rec = []; S.tx.push({id:uid(), t:'out', c:'svago', s:'', a:12, n:'', d:today(), p:'liq'}); save(); nav({screen:'rec'}); o.vuoto = txt();
    add(0, '10', 9.99, 'Streaming'); add(1, '10', 9.99, 'Streaming'); add(0, '11', 49, 'Cloud'); add(12, '11', 49, 'Cloud'); add(0, '12', 4, 'Giornali'); add(1, '12', 4, 'Giornali'); save(); const n0 = S.tx.length; renderRec(); o.tre = subFind().length; o.testo = txt();
    const cl = (a, s) => { const q = subFind().find(z => z.x.s === s); [...document.querySelectorAll('[data-' + a + ']')].find(b => b.dataset[a] === q.k).click(); }; cl('suby', 'Streaming'); cl('suby', 'Cloud'); cl('subn', 'Giornali');
    o.rec = S.rec.map(r => [r.s, r.a, r.every, r.start > today()]); o.fine = subFind().length; o.same = S.tx.length === n0; return o; });
  ok('se non trova niente lo dice', /niente di nuovo/.test(V.vuoto), V.vuoto); ok('tre proposte senza nota', V.tre === 3 && /una volta all'anno/.test(V.testo) && /al mese/.test(V.testo), V.testo);
  ok('Sì crea la ricorrenza mensile e annuale, No non la ripete', JSON.stringify(V.rec) === '[["Streaming",9.99,1,true],["Cloud",49,12,true]]' && !V.fine && V.same, JSON.stringify(V)); ok('nessun errore', !err.length, err.join());
  await b.close(); console.log(male ? male + ' PROVE NON SUPERATE' : 'Tutte le prove superate'); process.exit(male ? 1 : 0);
})();
