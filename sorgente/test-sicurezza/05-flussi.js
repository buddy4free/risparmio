// Flussi principali, come li usa un tester: aggiungere un movimento, backup protetto e ripristino, import CSV, tutte le schermate senza errori
const {OUT, ok, fine, apri, demo, fs} = require('./comune');
(async () => { const {b, p, errs, hits} = await apri();
  await demo(p); await p.evaluate(() => { S.newsSeen = NEWS.map(n => n.k); save(); nav({screen:'home'}); }); await p.waitForTimeout(500);
  const close = () => p.evaluate(() => { document.querySelectorAll('.psheet, #dial').forEach(x => x.remove()); });

  // 1. aggiungere un'uscita dal tasto +, passo per passo
  await close(); const n0 = await p.evaluate(() => S.tx.length);
  await p.click('#fab'); await p.waitForTimeout(300); await p.click('[data-dial="out"]'); await p.waitForTimeout(400);
  await p.click('[data-cl="alimentari"]'); await p.waitForTimeout(300);
  const sub = await p.$('[data-cs="Supermercato"]'); if (sub) { await sub.click(); await p.waitForTimeout(300); }
  const dst = await p.$('[data-p="liq"]'); if (dst) { await dst.click(); await p.waitForTimeout(400); }
  for (const k of ['1', '2', ',', '5', '0']) await p.click('[data-k2="' + k + '"]');
  await p.click('[data-k2="ok"]'); await p.waitForTimeout(400);
  await p.fill('#f-n', 'Prova automatica'); await p.click('[data-savebig]'); await p.waitForTimeout(600);
  const nuovo = await p.evaluate(() => S.tx.find(x => x.n === 'Prova automatica'));
  ok('movimento aggiunto dal tasto +', await p.evaluate(() => S.tx.length) === n0 + 1 && !!nuovo, JSON.stringify(nuovo));
  ok('importo, categoria e data giusti', nuovo && nuovo.a === 12.5 && nuovo.t === 'out' && nuovo.c === 'alimentari' && nuovo.d === (await p.evaluate(() => today())), JSON.stringify(nuovo));
  await p.evaluate(() => nav({screen:'tx'})); await p.waitForTimeout(500);
  ok('il movimento compare nei Movimenti', await p.evaluate(() => document.getElementById('view').innerText.includes('Prova automatica')), await p.evaluate(() => document.getElementById('view').innerText.slice(0, 300)));

  // 1b. etichetta e nota scritte prima dell'importo non si perdono
  await p.evaluate(() => { F = null; nav({screen:'add', type:'out'}); }); await p.waitForTimeout(400);
  await p.click('[data-cl="alimentari"]'); await p.waitForTimeout(300); const sb2 = await p.$('[data-cs="Supermercato"]'); if (sb2) { await sb2.click(); await p.waitForTimeout(300); } const ds2 = await p.$('[data-p="liq"]'); if (ds2) { await ds2.click(); await p.waitForTimeout(400); }
  await p.fill('#f-tag', 'Prima etichetta'); await p.fill('#f-n', 'Prima nota'); await p.click('#f-a'); await p.waitForTimeout(300);
  for (const k of ['8', '5']) await p.click('[data-k2="' + k + '"]'); await p.click('[data-k2="ok"]'); await p.waitForTimeout(400); await p.click('[data-savebig]'); await p.waitForTimeout(500);
  ok('etichetta e nota scritte prima dell\'importo restano', await p.evaluate(() => S.tx.some(x => x.n === 'Prima nota' && x.tag === 'Prima etichetta' && x.a === 85)), await p.evaluate(() => JSON.stringify(S.tx.filter(x => x.a === 85).map(x => [x.n, x.tag]))));

  // 2. backup protetto e ripristino
  let file = ''; await p.exposeFunction('__bk', d => { file = d; });
  await p.evaluate(() => { downloads.save = async o => { await window.__bk(String(o.data)); }; nav({screen:'settings', sec:'sicurezza'}); }); await p.waitForTimeout(400);
  await p.click('#s-bk'); await p.waitForTimeout(300); await p.fill('#bk-p1', 'prova123'); await p.fill('#bk-p2', 'prova123'); await p.click('#bk-enc'); await p.waitForTimeout(1500);
  ok('backup protetto salvato e illeggibile senza password', file.length > 100 && !file.includes('Prova automatica'));
  const prima = await p.evaluate(() => JSON.stringify({n:S.tx.length, tot:S.tx.reduce((t, x) => t + x.a, 0).toFixed(2), cats:S.cats.out.length, goals:(S.goals || []).length}));
  fs.writeFileSync(OUT + 'flussi-backup.json', file);
  await p.evaluate(() => { S.tx = S.tx.slice(0, 3); S.goals = []; save(); nav({screen:'settings', sec:'sicurezza'}); }); await p.waitForTimeout(400);
  await p.setInputFiles('#s-rs', OUT + 'flussi-backup.json'); await p.waitForTimeout(500);
  const pw = await p.$('#rb-pw'); if (pw) { await pw.fill('prova123'); await p.click('#rb-ok'); await p.waitForTimeout(1500); }
  const yes = await p.$('#rb-yes'); if (yes) { await yes.click(); await p.waitForTimeout(800); }
  const dopo = await p.evaluate(() => JSON.stringify({n:S.tx.length, tot:S.tx.reduce((t, x) => t + x.a, 0).toFixed(2), cats:S.cats.out.length, goals:(S.goals || []).length}));
  ok('ripristino: tornano tutti i dati (movimenti, totali, categorie, obiettivi)', prima === dopo, prima + ' → ' + dopo);
  await p.reload(); await p.waitForTimeout(900);
  ok('i dati ripristinati restano dopo la riapertura', await p.evaluate(() => S.tx.some(x => x.n === 'Prova automatica')));

  // 3. import CSV
  await close(); const n1 = await p.evaluate(() => S.tx.length);
  fs.writeFileSync(OUT + 'flussi.csv', 'Data;Categoria;Valore;Nota\n03/11/2026;Alimentari;-23,40;Spesa CSV\n04/11/2026;Stipendio;1500,00;Stipendio CSV\n05/11/2026;Trasporti;-9,90;Treno CSV\n');
  await p.evaluate(() => nav({screen:'import'})); await p.waitForTimeout(400); await p.setInputFiles('#imp-f', OUT + 'flussi.csv'); await p.waitForTimeout(800);
  const go = await p.$('#imp-go'); if (go) { await go.click(); await p.waitForTimeout(800); }
  const imp = await p.evaluate(() => S.tx.filter(x => / CSV$/.test(x.n || '')).map(x => x.t + ':' + x.a + ':' + x.d).sort());
  ok('import CSV: 3 movimenti con segno, importo e data', imp.length === 3 && imp.includes('out:23.4:2026-11-03') && imp.includes('in:1500:2026-11-04'), JSON.stringify(imp) + ' (prima ' + n1 + ')');

  // 3b. stipendi impostati: restano dopo la riapertura (il 24/11/2026 un errore li cancellava all'avvio)
  await p.evaluate(() => { S.pays = [1, 2, 3].map(i => mkPay({kind:i === 3 ? 'pens' : 'stip', net:1000 * i, day:10 + i, mens:13, name:'P' + i})); save(); });
  await p.reload(); await p.waitForTimeout(900);
  ok('stipendi: dopo la riapertura ci sono ancora tutti', await p.evaluate(() => pays().length === 3 && pays().every(q => q.net > 0)), await p.evaluate(() => JSON.stringify(S.pays)));
  // recupero per chi li ha persi: ricostruiti dalle entrate confermate, stesso collegamento
  const rid = await p.evaluate(() => { const q = S.pays[0]; S.tx.push({id:'rz1', t:'in', c:'stipendio', s:'', a:1234, d:addMonths(curYM(), -1) + '-11', n:'P1', pay:q.id}); S.pays = []; delete S.payRescueNo; save(); return q.id; });
  await p.evaluate(() => nav({screen:'home'})); await p.waitForTimeout(400); await p.evaluate(() => document.querySelectorAll('.psheet').forEach(x => x.remove())); await p.evaluate(() => nav({screen:'home'})); await p.waitForTimeout(1500);
  const rs = await p.$('#prs-ok'); if (rs) { await rs.click(); await p.waitForTimeout(400); }
  ok('stipendi persi: si ripristinano dalle entrate confermate', await p.evaluate(id => pays().some(q => q.id === id && q.net === 1234 && q.day === 11), rid), await p.evaluate(() => JSON.stringify(S.pays)));

  // 3c. etichetta: finestra veloce con movimenti e cerchio per categoria
  await p.evaluate(() => { document.querySelectorAll('.psheet').forEach(x => x.remove()); S.tx.push({id:'tz1', t:'out', c:'viaggi', s:'', a:200, d:'2026-08-03', n:'Volo', p:'liq', tag:'Prova etichetta'}, {id:'tz2', t:'out', c:'ristoranti', s:'', a:50, d:'2026-08-04', n:'Cena', p:'liq', tag:'Prova etichetta'}); save(); nav({screen:'tags', tag:'Prova etichetta'}); }); await p.waitForTimeout(400);
  await p.click('#tg-see'); await p.waitForTimeout(400);
  ok('etichetta: Movimenti apre la finestra con i suoi movimenti', await p.evaluate(() => document.querySelectorAll('#dnpop .item').length === 2));
  await p.click('#dnpop [data-m="see"]'); await p.waitForTimeout(300);
  ok('etichetta: Dettaglio mostra le categorie', await p.evaluate(() => document.querySelectorAll('#dnpop .dnrows button').length === 2));
  await p.evaluate(() => document.getElementById('dnpop').remove());
  await p.evaluate(() => nav({screen:'tags'})); await p.waitForTimeout(300); await p.click('#tg-new'); await p.waitForTimeout(300);
  await p.fill('#tr-n', 'Prevista'); await p.fill('#tr-a', '2026-12-01'); await p.click('#tr-ok'); await p.waitForTimeout(400);
  ok('etichetta creata prima delle spese: compare e resta salvata', await p.evaluate(() => tagsAll().some(g => g.n === 'Prevista' && g.cnt === 0) && S.tagDefs.some(d => d.n === 'Prevista' && d.from === '2026-12-01')));

  // 3d. famiglie, archivio e confronto delle etichette
  await p.evaluate(() => { S.tx.push({id:'tf1', t:'out', c:'viaggi', s:'', a:300, d:'2025-08-03', n:'Volo', p:'liq', tag:'Viaggio Grecia'}, {id:'tf2', t:'out', c:'viaggi', s:'', a:400, d:addMonths(curYM(), -1) + '-05', n:'Volo', p:'liq', tag:'Viaggio Spagna'}); save(); nav({screen:'tags'}); }); await p.waitForTimeout(400);
  ok('etichette: «Viaggio …» diventano una famiglia', await p.evaluate(() => !!document.querySelector('[data-nav*="viaggio"]') && !document.querySelector('[data-nav*="Viaggio Grecia"]')));
  await p.evaluate(() => nav({screen:'tags', cmp:'Viaggio Grecia|Viaggio Spagna'})); await p.waitForTimeout(400);
  ok('etichette: il confronto mostra totali e differenza', await p.evaluate(() => document.querySelectorAll('#view .tgb').length >= 4 && /\+100/.test(document.getElementById('view').innerText)));

  // 3e. periodo delle etichette: parte da Tutto e vale per elenco, etichetta, famiglia e confronto
  const tp = await p.evaluate(() => { const V = () => document.getElementById('view'), T = () => V().textContent, tap = s => V().querySelector(s).click(), r = {}, m1 = addMonths(curYM(), -1), y = curYM().slice(0, 4);
    S.tx.push({id:'tp1', t:'in', c:S.cats.in[0].id, s:'', a:11, d:m1 + '-02', n:'', p:'liq', tag:'Interessi'}, {id:'tp2', t:'in', c:S.cats.in[0].id, s:'', a:7, d:addMonths(m1, -1) + '-02', n:'', p:'liq', tag:'Interessi'}, {id:'tp3', t:'in', c:S.cats.in[0].id, s:'', a:500, d:'2025-03-02', n:'', p:'liq', tag:'Interessi'}); save();
    nav({screen:'tags'}); r.tutto = V().querySelector('[data-tgp="a"]').getAttribute('aria-pressed') === 'true' && /\+518/.test(T());
    tap('[data-tgp="m"]'); tap('[data-tgs="-1"]'); r.mese = /\+11\s€/.test(T()) && !/Prova etichetta/.test(T()) && !/Archivio/i.test(T());
    nav({screen:'tags', tag:'Interessi'}); r.una = /^\+11\s€/.test(document.getElementById('tg-tot').textContent); document.getElementById('tg-see').click(); r.mov = document.querySelectorAll('#dnpop .item').length; document.getElementById('dnpop').remove();
    document.getElementById('tg-del').click(); r.togli = /da 3 movimenti/.test(document.body.innerText); document.querySelectorAll('.psheet').forEach(x => x.remove());
    tap('[data-tgp="p"]'); const i = document.getElementById('tg-fr'); i.value = addMonths(m1, -1); i.dispatchEvent(new Event('change')); r.per = /^\+18\s€/.test(document.getElementById('tg-tot').textContent);
    const k = document.getElementById('tg-fr'); k.value = '2025-01'; k.dispatchEvent(new Event('change')); const z = document.getElementById('tg-to'); z.value = '2025-02'; z.dispatchEvent(new Event('change')); r.vuoto = /Nessun movimento con questa etichetta nel periodo/.test(T());
    TGP = {m:'y'}; nav({screen:'tags', fam:'viaggio'}); r.fam = /Viaggio · 1/i.test(T()) || +m1.slice(0, 4) < +y; tap('[data-tgs="-1"]'); r.fam2 = /Grecia/.test(T()) && !/Spagna/.test(T()) || +m1.slice(0, 4) < +y;
    nav({screen:'tags', cmp:'Viaggio Grecia|Viaggio Spagna'}); r.cmp = /nessun movimento nel periodo/.test(T()) || +m1.slice(0, 4) < +y;
    TGP = {m:'a'}; S.tx = S.tx.filter(x => !/^tp\d$/.test(x.id)); save(); return r; });
  ok('etichette: il periodo filtra elenco, etichetta, famiglia e confronto', tp.tutto && tp.mese && tp.una && tp.mov === 1 && tp.togli && tp.per && tp.vuoto && tp.fam && tp.fam2 && tp.cmp, JSON.stringify(tp));

  // 3f. app Android vecchia: finestra con il link al Play Store all'apertura; niente nel browser
  await p.evaluate(() => { POPW = 300; POPD = false; S.newsSeen = NEWS.map(n => n.k); S.guideSeen = today(); document.querySelectorAll('.psheet').forEach(x => x.remove()); delete S.updSnooze; nav({screen:'tx'}); nav({screen:'home'}); }); await p.waitForTimeout(1300);
  ok('aggiornamento: nessuna finestra nel browser', await p.evaluate(() => !document.getElementById('upd-go')));
  await p.evaluate(() => { document.querySelectorAll('.psheet').forEach(x => x.remove()); POPD = false; window.B4FNative = {version:() => '2.0.0'}; nav({screen:'tx'}); nav({screen:'home'}); }); await p.waitForTimeout(1300);
  ok('aggiornamento: finestra con link al Play Store se l\'app è vecchia', await p.evaluate(() => { const a = document.getElementById('upd-go'); return !!a && !!a.closest('.psheet') && a.href.startsWith('https://play.google.com/store/apps/details?id=com.buddy4free.risparmio'); }));
  await p.click('#upd-later'); await p.waitForTimeout(300);
  await p.evaluate(() => { POPD = false; nav({screen:'tx'}); nav({screen:'home'}); }); await p.waitForTimeout(1300);
  ok('aggiornamento: «Più tardi» non la ripropone lo stesso giorno', await p.evaluate(() => !document.getElementById('upd-go')));
  await p.evaluate(() => { delete window.B4FNative; });
  // 3g. tasso a gradini: nomi positivi, rosso solo sotto zero, prossimo gradino in Home
  ok('tasso: gradini «Si parte / In cammino / Solido / Libero», rosso solo se negativo', await p.evaluate(() => [-5, 5, 18, 30, 45].map(r => band(r).l).join('|') === 'Spendi più di quanto entra|Si parte|In cammino|Solido|Libero' && band(10.4).l === 'Si parte' && band(-1).c === 'var(--critical)' && [0, 5, 18, 30, 45].every(r => band(r).c !== 'var(--critical)')), await p.evaluate(() => [-5, 5, 18, 30, 45].map(r => band(r).l).join('|')));
  await p.evaluate(() => nav({screen:'home'})); await p.waitForTimeout(400);
  ok('tasso: in Home la scala dei gradini e il prossimo gradino', await p.evaluate(() => !!document.querySelector('.hero .slbl') && (!(Math.max(fcStats(curYM()).inc, stats(curYM()).inc) > 0) || !!document.getElementById('stepn'))), await p.evaluate(() => (document.querySelector('.hero') || {}).innerText));
  // previsione con un'entrata ricorrente (senza «Il mio stipendio»): in Statistiche le barre a righe, e «Stipendio in arrivo» invece del rosso
  // il giorno è fissato al 10 del mese: lo stipendio del 28 deve ancora arrivare anche quando le prove girano a fine mese
  const fcT = await p.evaluate(() => { const D0 = Date, n0 = new D0(), qui = new D0(n0.getFullYear(), n0.getMonth(), 10, 12).getTime(); window.Date = class extends D0 { constructor(...a){ if (a.length) super(...a); else super(qui); } static now(){ return qui; } }; const bk = JSON.stringify({tx:S.tx, rec:S.rec, pays:S.pays}); const oc = S.tx.find(x => x.t === 'out').c;
    S.pays = []; S.tx = S.tx.filter(x => ymOf(x.d) !== curYM()); S.tx.push({id:'fcx1', t:'in', a:100, c:'altro_in', d:today(), n:'x'}, {id:'fcx2', t:'out', a:600, c:oc, d:today(), n:'x'});
    S.rec = S.rec.filter(r => r.t !== 'in').concat({id:'fcxr', t:'in', a:3000, c:'stipendio', day:28, n:'Stipendio', from:dayOffset(today(), -60)});
    const f = fcNow(curYM()), b = f ? bandNow(stats(curYM()), f) : null; nav({screen:'stats'});
    const v = document.getElementById('view'), r = {f:!!f && f.inc > 1000, l:b && b.l, bars:!!v.querySelector('.fctrack'), pill:/Stipendio in arrivo/.test(v.innerText)};
    const o = JSON.parse(bk); S.tx = o.tx; S.rec = o.rec; S.pays = o.pays; window.Date = D0; save(); return r; });
  ok('previsione con i movimenti programmati anche in Statistiche, «Stipendio in arrivo» al posto del rosso', fcT.f && fcT.l === 'Stipendio in arrivo' && fcT.bars && fcT.pill, JSON.stringify(fcT));

  // 4. tutte le schermate si aprono senza errori
  const scr = ['home', 'altro', 'tx', 'charts', 'stats', 'an', 'review', 'pillars', 'goals', 'sim', 'debts', 'gym', 'missions', 'learn', 'game', 'well', 'rec', 'dues','gar', 'tags', 'cats', 'pay', 'notif', 'legend', 'howto', 'support', 'privacy', 'terms'];
  const vuote = [];
  for (const s of scr) { await close(); const e0 = errs.length; await p.evaluate(s => { try { nav({screen:s}); } catch (e) { console.error(e); } }, s); await p.waitForTimeout(250);
    const t = await p.evaluate(() => document.getElementById('view').innerText.trim().length); if (t < 20 || errs.length > e0) vuote.push(s + (errs.length > e0 ? ' (' + errs[errs.length - 1] + ')' : ' (vuota)')); }
  for (const sec of ['profilo', 'aspetto', 'sicurezza', 'dati', 'aiuto', 'info', 'avanzate']) { const e0 = errs.length; await p.evaluate(sec => nav({screen:'settings', sec}), sec); await p.waitForTimeout(200); if (errs.length > e0) vuote.push('settings/' + sec); }
  ok('tutte le schermate si aprono con contenuto e senza errori', !vuote.length, vuote.join(', '));
  // statistiche nei tre periodi
  for (const m of ['m', 'y', 'p']) { await p.evaluate(m => { ST.mode = m; nav({screen:'stats'}); }, m); await p.waitForTimeout(250); }
  ok('statistiche: mese, anno e periodo senza errori', !errs.length, errs.join(' | '));
  // statistiche → Confronta: scelte rapide, cifre uguali a quelle del mese, durate diverse in media al mese
  await p.evaluate(() => { CP = {k:'m1'}; nav({screen:'cmp'}); }); await p.waitForTimeout(300);
  const cmp1 = await p.evaluate(() => { const lm = addMonths(curYM(), -1), t = document.getElementById('view').innerText; return {t:t.slice(0, 400), ok:document.querySelectorAll('#cp-ch .pair > span').length === 6 && t.includes(eur(stats(lm).out)) && t.includes(eur(stats(addMonths(lm, -1)).out)), k:[...document.querySelectorAll('#cp-k option')].map(o => o.value)}; });
  ok('Confronta: mese scorso e quello prima con le cifre giuste', cmp1.ok, JSON.stringify(cmp1));
  /* quante volte e quanto ogni volta: esempi con il risultato noto */
  const vo = await p.evaluate(() => { const T = S.tx, r0 = S.rec, m1 = addMonths(curYM(), -1), m0 = addMonths(m1, -1), A = (c, m, n, a, x) => [...Array(n)].map((_, i) => ({id:uid(), t:'out', c, s:'', a, d:m + '-' + pad(i + 1), n:'', p:'liq', ...x})), out = {}; S.rec = [];
    const leggi = () => { saveRev++; nav({screen:'cmp'}); return Object.fromEntries([...document.querySelectorAll('#cp-cat .cpv')].map(d => [d.querySelector('.cpn').textContent, (d.querySelector('.cpw') || {textContent:''}).textContent.replace(/\s/g, ' ')])); };
    S.tx = [].concat(A('alimentari', m0, 4, 73), A('alimentari', m1, 4, 90), A('ristoranti', m0, 3, 12), A('ristoranti', m1, 6, 11), A('bollette', m0, 3, 50), A('bollette', m1, 3, 40), A('svago', m0, 1, 20), A('svago', m1, 1, 30), A('shopping', m1, 2, 30), A('trasporti', m0, 5, 30), A('trasporti', m1, 2, 30)); CP = {k:'m1'}; out.a = leggi(); S.tx = S.tx.concat(A('alimentari', m1, 1, -20)); out.rimb = leggi();
    S.tx = [].concat(A('ristoranti', m1, 3, 10), A('ristoranti', m0, 2, 10), A('ristoranti', addMonths(m0, -1), 4, 10)); CP = {k:'pick', A:{from:addMonths(m0, -1), to:m0}, B:{from:m1, to:m1}}; S.tx = S.tx.concat(A('ristoranti', m1, 1, 30)); out.med = leggi(); S.tx = T; S.rec = r0; saveRev++; CP = {k:'m1'}; nav({screen:'cmp'}); const n = id => catOf('out', id).n; return {out, n:{al:n('alimentari'), ri:n('ristoranti'), bo:n('bollette'), sv:n('svago'), sh:n('shopping'), tr:n('trasporti')}}; });
  const V1 = vo.out.a, N1 = vo.n; ok('Confronta: di più ogni volta', V1[N1.al] === 'Di più ogni volta. 4 volte in tutti e due i periodi, in media da 73 € a 90 € ogni volta.', V1[N1.al]); ok('Confronta: più volte', V1[N1.ri] === 'Più volte. Da 3 a 6 volte, in media da 12,00 € a 11,00 € ogni volta.', V1[N1.ri]); ok('Confronta: meno volte, stessa cifra', V1[N1.tr] === 'Meno volte. Da 5 a 2 volte, sempre circa 30 € ogni volta.', V1[N1.tr]);
  ok('Confronta: niente «quante volte» dove non dice nulla (bollette, una sola, voce nuova, rimborsi)', V1[N1.bo] === '' && V1[N1.sv] === '' && V1[N1.sh] === '' && vo.out.rimb[N1.al] === '', JSON.stringify(vo.out)); ok('Confronta: volte in media al mese se i periodi sono diversi', vo.out.med[N1.ri] === 'Di più ogni volta. Da 3 a 4 volte al mese, in media da 10,00 € a 15,00 € ogni volta.', vo.out.med[N1.ri]); ok('Confronta: niente cerchi', await p.evaluate(() => !document.querySelector('#cp-cat .donut, #cp-cat .carousel')));
  /* seconda pagina della sintesi: i pezzi sommano alle entrate, stessa scala, scritte che non si coprono; anche spendendo più delle entrate */
  const tw = await p.evaluate(() => { const T = S.tx, r0 = S.rec, m1 = addMonths(curYM(), -1), m0 = addMonths(m1, -1), leggi = () => { saveRev++; nav({screen:'cmp'}); return [...document.querySelectorAll('#cp-torri .cpt')].map(t => { const B = [...t.querySelectorAll('.cptw b')].map(b => parseFloat(b.style.bottom)); return {v:[...t.querySelectorAll('.cptw b')].map(b => parseAmt(b.textContent.replace(/[^\d,]/g, ''))), h:[...t.querySelectorAll('.cptw i')].reduce((x, i) => x + parseFloat(i.style.height), 0), gap:B.every((y, i) => !i || y - B[i - 1] >= 18.9), f:t.querySelector('strong').textContent.replace(/\s/g, ' '), u:!!t.querySelector('u')}; }); };
    const vera = leggi(), inc = [m0, m1].map(m => stats(m).inc), rt = [m0, m1].map(m => { const s2 = stats(m); return 'risparmiato ' + Math.round((s2.inc - s2.out) / s2.inc * 100) + '%'; }); S.rec = []; const z = (t, m, a) => ({id:uid(), t, c:S.cats[t][0].id, s:'', a, d:m + '-05', n:'', p:'liq'}); S.tx = [z('in', m0, 1000), z('out', m0, 995), z('in', m1, 1000), z('out', m1, 1300)]; const rosso = leggi(); S.tx = T; S.rec = r0; saveRev++; nav({screen:'cmp'}); return {vera, inc, rt, rosso}; });
  ok('Confronta: la colonna di riepilogo somma alle entrate, con la percentuale giusta', tw.vera.every((t, i) => Math.abs(t.v.reduce((x, y) => x + y, 0) - tw.inc[i]) <= 2 && t.f === tw.rt[i] && t.gap && !t.u) && Math.abs(tw.vera[0].h / tw.vera[1].h - tw.inc[0] / tw.inc[1]) < .03, JSON.stringify(tw)); ok('Confronta: speso più delle entrate, detto e segnato', tw.rosso[1].f === '−300 € oltre le entrate' && tw.rosso[1].u && tw.rosso[0].f === 'risparmiato 1%' && tw.rosso.every(t => t.gap), JSON.stringify(tw.rosso));
  // le due barre di ogni voce: stessa larghezza e in scala tra loro (la più alta è piena)
  const bs = await p.evaluate(() => [...document.querySelectorAll('#cp-cat details, #cp-in details')].map(d => { d.open = true; return d; }).filter(d => d.matches('.cpv')).map(h => { const g = [...h.querySelectorAll('.tgb')], w = g.map(x => x.querySelector('.track').getBoundingClientRect().width), f = g.map(x => parseFloat(x.querySelector('i').style.width)), v = g.map(x => Math.abs(parseFloat(x.querySelector('.num').textContent.replace(/[^\d,]/g, '').replace(',', '.'))) || 0), eu = /€/.test(g[0].textContent); return {ok:Math.abs(w[0] - w[1]) < 1 && (!eu || Math.max(...v) < 2 || (Math.max(...f) > 99 && Math.abs(f[0] / Math.max(...f) - v[0] / Math.max(...v)) < .03)), w, f, v}; }));
  ok('Confronta: barre allineate e in scala per ogni voce', bs.length > 6 && bs.every(x => x.ok), JSON.stringify(bs.filter(x => !x.ok)));
  /* le differenze per voce devono dare la differenza totale: niente voci sparite in silenzio */
  ok('Confronta: la somma delle voci è la differenza delle uscite, dalla più grande', await p.evaluate(() => { const lm = addMonths(curYM(), -1), a = stats(addMonths(lm, -1)).byCat, b = stats(lm).byCat, n = x => (x.includes('−') ? -1 : 1) * parseAmt(x.replace(/[^\d,]/g, '')), D = [...document.querySelectorAll('#cp-cat .cpv > summary b')].map(e => n(e.textContent)), tot = stats(lm).out - stats(addMonths(lm, -1)).out; return D.length === new Set([...Object.keys(a), ...Object.keys(b)].filter(c => Math.abs((b[c] || 0) - (a[c] || 0)) >= .5)).size && Math.abs(D.reduce((x, y) => x + y, 0) - tot) <= D.length / 2 + 1 && D.every((v, i) => !i || Math.abs(v) <= Math.abs(D[i - 1])); }));
  for (const k of cmp1.k) { await p.selectOption('#cp-k', k); await p.waitForTimeout(200); }
  await p.evaluate(() => { const l = addMonths(curYM(), -1); CP = {k:'pick', A:{from:addMonths(l, -2), to:l}, B:{from:curYM(), to:curYM()}}; nav({screen:'cmp'}); }); await p.waitForTimeout(300);
  ok('Confronta: periodi di durata diversa in media al mese', await p.evaluate(() => document.getElementById('view').textContent.includes('medie al mese')), '');
  ok('Confronta senza errori', !errs.length, errs.join(' | '));
  // etichette: anche le entrate; una con sole entrate; finestra veloce con Spese/Entrate
  const tg = await p.evaluate(() => { const c = catOf('out', S.cats.out[0].id).id, i = S.cats.in[0].id;
    S.tx.push({id:'tg1', t:'out', c, s:'', a:100, d:today(), n:'Banco', p:'liq', tag:'Mercatino'}, {id:'tg2', t:'in', c:i, s:'', a:250, d:today(), n:'Vendita', p:'liq', tag:'Mercatino'}, {id:'tg3', t:'in', c:i, s:'', a:40, d:today(), n:'Lezione', p:'liq', tag:'SoloEntrate'}); save();
    nav({screen:'tags', tag:'Mercatino'}); const a = document.getElementById('tg-tot').textContent; document.getElementById('tg-see').click(); const sw = document.querySelectorAll('#dnpop [data-tt]').length; document.querySelector('#dnpop [data-tt="in"]').click(); const inn = document.getElementById('dnpop').innerText.includes('250');
    document.getElementById('dnpop').remove(); nav({screen:'tags', tag:'SoloEntrate'}); const b = document.getElementById('tg-tot').textContent; return {a, b, sw, inn}; });
  ok('etichette: saldo tra entrate e spese', tg.a.includes('+') && tg.a.includes('150') && tg.b.includes('40') && tg.sw === 2 && tg.inn, JSON.stringify(tg));
  // Home più corta: ordine di sempre (Oggi in fondo), coach con un messaggio e gli altri a tocco, prossima mossa nello stesso riquadro
  const hm = await p.evaluate(() => { viewYM = curYM(); nav({screen:'home'}); const V = document.getElementById('view'), q = s => V.querySelector(s); q('#h-det').open = true; const top = s => q(s).getBoundingClientRect().top, n = coachMsgs().length;
    return {ord:top('#h-soldi') < top('.coach') && top('.coach') < top('#h-oggi'), msg:q('.coach').querySelectorAll('.cmsg').length === n, vis:[...q('.coach').querySelectorAll('.cmsg')].filter(e => !e.closest('details:not(#h-det)')).length === Math.min(1, n), mossa:!!q('.coach #h-mossa'), voci:[...V.querySelectorAll('#h-soldi .slide')].every(e => e.querySelectorAll('.ivk button').length <= 5)}; });
  ok('Home: ordine, coach con un messaggio, al massimo 5 voci', Object.values(hm).every(Boolean), JSON.stringify(hm));
  // riordino di Statistiche: ogni scheda in un posto solo, niente perso
  const so = await p.evaluate(() => { const V = () => document.getElementById('view'), r = {}; ST.mode = 'm'; ST.ym = addMonths(curYM(), -1); nav({screen:'stats'}); r.st = !!V().querySelector('#st-cal .calg') && !!V().querySelector('#st-cal .daily') && !V().querySelector('#an-tags') && !/Da dove arrivano/i.test(V().innerText) && /4 pilastri/i.test(V().innerText);
    AN = {t:'in', c:null, s:null}; nav({screen:'an'}); r.an = !!V().querySelector('#an-tags') && V().querySelectorAll('.carousel .slide').length === 3 && !!V().querySelector('.donut'); AN = {t:'out', c:null, s:null};
    CP = {k:'a3'}; nav({screen:'cmp'}); const m3 = [1, 2, 3].reduce((t, k) => t + stats(addMonths(curYM(), -k)).out, 0) / 3; const cf = [...V().querySelectorAll('#cp-ch .pair b')].map(b => b.textContent.replace(/\s?€/, '')), nu = v => eur(Math.round(v)).replace(/\s?€/, ''); r.cp = cf[2] === nu(m3) && cf[3] === nu(stats(curYM()).out) && !!V().querySelector('#cp-aum'); CP = {k:'m1'}; return r; });
  ok('Statistiche riordinate: giorni, entrate, etichette, media dei 3 mesi', so.st && so.an && so.cp, JSON.stringify(so));
  // calendario: un tocco apre le spese di quel giorno, con lo stesso totale
  await p.evaluate(() => { ST.mode = 'm'; ST.ym = curYM(); nav({screen:'stats'}); }); await p.waitForTimeout(200);
  const cal = await p.evaluate(() => { const g = document.querySelectorAll('#st-cal [data-cal]').length, b = document.querySelector('#st-cal [data-cal="' + today() + '"]'); b.click(); const t = stats(curYM()).L.filter(x => x.t === 'out' && x.d === today()).reduce((q, x) => q + x.a, 0), d = document.getElementById('dnpop'); const r = {g, nd:new Date(+today().slice(0, 4), +today().slice(5, 7), 0).getDate(), ok:!!d && d.innerText.includes(eur2(t))}; if (d) d.remove(); return r; });
  ok('calendario: tutti i giorni e il totale del giorno', cal.g === cal.nd && cal.ok, JSON.stringify(cal));
  // abbonamenti: proposta, No non la ripete, Sì crea la ricorrenza senza toccare i movimenti e senza doppioni
  const abb = await p.evaluate(() => { const c = S.cats.out[0].id, mk = (n, a, day) => [1, 2, 3, 4].forEach(k => S.tx.push({id:uid(), t:'out', c, s:'', a, d:addMonths(curYM(), -k) + '-' + day, n, p:'liq'})); mk('Streaming Prova', 9.99, '28'); mk('Rivista Prova', 5, '27');
    [1, 2, 3].forEach(k => ['05', '12', '19'].forEach(g => S.tx.push({id:uid(), t:'out', c, s:'', a:30, d:addMonths(curYM(), -k) + '-' + g, n:'Spesa fissa prova', p:'liq'}))); save();
    const F0 = subFind().map(q => q.x.n), n0 = S.tx.length, r0 = S.rec.length; nav({screen:'rec'}); const go = (a, n) => { const q = subFind().find(z => z.x.n === n); [...document.querySelectorAll('[data-' + a + ']')].find(b => b.dataset[a] === q.k).click(); };
    go('subn', 'Rivista Prova'); go('suby', 'Streaming Prova'); const r = S.rec[S.rec.length - 1]; return {F0, left:subFind().map(q => q.x.n), same:S.tx.length === n0, n:S.rec.length - r0, a:r.a, fut:r.start > today()}; });
  ok('abbonamenti: riconosciuti, confermati e scartati', abb.F0.includes('Streaming Prova') && abb.F0.includes('Rivista Prova') && !abb.F0.includes('Spesa fissa prova') && !abb.left.some(n => /Prova$/.test(n)) && abb.same && abb.n === 1 && abb.a === 9.99 && abb.fut, JSON.stringify(abb));
  // chi deve cosa: si divide dal modulo, si restituisce, il rimborso eliminato riapre la quota
  await p.evaluate(() => { S.tx.push({id:'sh1', t:'out', c:S.cats.out[0].id, s:'', a:90, d:today(), n:'Cena divisa', p:'liq'}); save(); nav({screen:'add', edit:'sh1'}); }); await p.waitForTimeout(200);
  await p.click('#f-sh'); await p.fill('[data-shn="0"]', 'Marta'); await p.click('#sh-add'); await p.fill('[data-shn="1"]', 'Gigi'); await p.click('#sh-eq'); await p.fill('[data-sha="0"]', '80'); await p.click('#sh-ok');
  ok('chi deve cosa: quote oltre la spesa rifiutate', await p.evaluate(() => /superano/.test(document.getElementById('sh-m').textContent)), '');
  await p.click('#sh-eq'); await p.click('#sh-ok'); await p.waitForTimeout(150);
  await p.evaluate(() => document.getElementById('f-save').click()); await p.waitForTimeout(200);
  // nei movimenti solo la propria parte; il saldo del conto segue il denaro vero; saldare non crea movimenti
  const ow = await p.evaluate(() => { const x = S.tx.find(q => q.id === 'sh1'), r = {a:x.a, tot:shTot(x), me:oweSum().me}, b1 = pilBalance('liq'), n = S.tx.length, o1 = stats(curYM()).out; nav({screen:'owe'}); document.querySelector('[data-ow]').click(); document.getElementById('pb-ok').click(); r.n = S.tx.length - n; r.out = stats(curYM()).out - o1; r.liq = Math.round((pilBalance('liq') - b1) * 100) / 100; r.me2 = oweSum().me;
    document.querySelector('[data-owr]').click(); r.liq2 = Math.round((pilBalance('liq') - b1) * 100) / 100; S.tx.push({id:'bk1', t:'in', c:S.cats.in[0].id, s:'', a:30, d:today(), n:'Bonifico', p:'liq'}); save(); nav({screen:'owe'}); document.querySelector('[data-ow]').click(); document.querySelector('[data-pb="bk1"]').click(); document.getElementById('pb-ok').click(); r.pb = !S.tx.some(q => q.id === 'bk1') && oweSum().me === 30 && Math.round((pilBalance('liq') - b1) * 100) / 100 === 30;
    const S0 = S.tx; S.tx = S.tx.filter(q => q.id !== 'sh1'); save(); r.full = Math.round((pilBalance('liq') - b1) * 100) / 100; S.tx = S0; save(); return r; });
  ok('spese divise: solo la mia parte nei movimenti, saldo del conto giusto', ow.a === 30 && ow.tot === 90 && ow.me === 60 && ow.n === 0 && ow.out === 0 && ow.liq === 30 && ow.me2 === 30 && ow.liq2 === 0 && ow.pb && ow.full === 90, JSON.stringify(ow));
  // gruppi: si creano una volta, si richiamano con un tocco, la divisione segue l'importo; chiuso sparisce dal modulo; eliminato non tocca le spese
  await p.evaluate(() => nav({screen:'owe'})); await p.click('#gr-new'); await p.fill('#gr-n', 'Viaggio Prova'); await p.fill('[data-grn="0"]', 'Zoe'); await p.click('#gr-add'); await p.fill('[data-grn="1"]', 'Ivo'); await p.click('#gr-ok'); await p.waitForTimeout(150);
  await p.evaluate(() => { S.tx.push({id:'gr1', t:'out', c:S.cats.out[0].id, s:'', a:60, d:today(), n:'Traghetto', p:'liq'}); save(); nav({screen:'add', edit:'gr1'}); }); await p.waitForTimeout(150);
  await p.click('[data-gr]'); await p.evaluate(() => document.getElementById('f-save').click()); await p.waitForTimeout(150);
  const gr = await p.evaluate(() => { const x = S.tx.find(q => q.id === 'gr1'), g = grAll()[0], r = {sh:x.sh.map(q => q.n + q.a).join(), tag:x.tag, gr:x.gr === g.id}; nav({screen:'add', edit:'gr1'}); F.a = '90'; renderAdd(); document.getElementById('f-save').click(); r.sh2 = x.sh.map(q => q.n + q.a).join();
    nav({screen:'add', type:'out', gr:g.id}); r.pre = F.gr === g.id && F.tag === 'Viaggio Prova'; r.a = x.a; nav({screen:'owe'}); r.txt = /Zoe ti dà 30/.test(document.getElementById('view').innerText);
    // paga Zoe: la mia parte resta 30, dal conto non esce ancora niente; poi Ivo paga 30 per tutti
    const b0 = pilBalance('liq'), liq = () => Math.round((pilBalance('liq') - b0) * 100) / 100; nav({screen:'add', edit:'gr1'}); [...document.querySelectorAll('[data-by]')].find(b => b.dataset.by === 'Zoe').click(); document.getElementById('f-save').click(); r.by = x.by.n === 'Zoe' && x.a === 30 && liq() === 90;
    S.tx.push({id:'gr2', t:'out', c:S.cats.out[0].id, s:'', a:10, d:today(), n:'Gelato', p:'liq', gr:g.id, by:{n:'Ivo'}, sh:[{n:'Zoe', a:10}, {n:'Ivo', a:10}]}); save();
    const C = grCalc(g); r.mv = C.moves.map(m => m.from.n + '>' + m.to.n + m.a).join(); r.tot = C.tot; const L1 = liq(), n1 = S.tx.length; nav({screen:'owe'}); document.querySelector('[data-gro]').click(); document.getElementById('pb-ok').click(); r.cl = !!g.off && S.tx.length === n1 && liq() === L1 - 40 && Math.abs(L1 - 90) < .01;
    nav({screen:'add', edit:'sh1'}); r.off = !document.querySelector('[data-gr]'); nav({screen:'owe'}); document.querySelector('[data-gro]').click(); r.re = !g.off && !x.by.ok && liq() === L1; document.querySelector('[data-gro]').click(); document.getElementById('pb-ok').click();
    document.querySelector('[data-grd]').click(); document.getElementById('grd-y').click(); r.del = !grAll().length && x.a === 30 && x.sh.length === 2 && !x.gr && liq() === L1 - 40; return r; });
  ok('gruppi: chi ha pagato, conti tra tutti, chiusura ed eliminazione', gr.sh === 'Zoe20,Ivo20' && gr.sh2 === 'Zoe30,Ivo30' && gr.tag === 'Viaggio Prova' && gr.gr && gr.a === 30 && gr.pre && gr.txt && gr.by && gr.mv === 'Tu>Zoe40,Ivo>Zoe10' && gr.tot === 120 && gr.cl && gr.off && gr.re && gr.del, JSON.stringify(gr));
  ok('nessun errore in tutto il percorso', !errs.length, errs.join(' | '));
  ok('nessun codice eseguito o iniettato', !hits.length, hits.join(' | '));
  await b.close(); fine();
})();
