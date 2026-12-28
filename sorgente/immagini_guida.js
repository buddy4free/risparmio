/* Rifà tutte le immagini della guida (guida/ scuro, guida/chiaro/ chiaro) dall'app vera con i dati di esempio.
   Uso: python3 -m http.server 8767 (dalla radice) e poi  NODE_PATH=$(npm root -g) node sorgente/immagini_guida.js <cartella di lavoro>
   Scrive dei PNG nella cartella; sorgente/immagini_guida.py li converte in WebP al loro posto. */
const {apri, demo} = require('./test-sicurezza/comune'); const D = process.argv[2] + '/', solo = process.argv[3];
const H = 870 / 600 * 360; // altezza normale di un'immagine, in punti
// nome: [schermata, preparazione, altezza o elemento da ritagliare, testo del riquadro da cui partire, con = parte proprio da quella riga]
const V = {
  'aggiungi':[{screen:'home'}, async p => { await p.click('#fab'); await p.waitForTimeout(450); }, 'pagina'],
  'categorie-scelta':[{screen:'home'}, async p => { await p.click('#fab'); await p.waitForTimeout(250); await p.click('[data-dial="out"]'); await p.waitForTimeout(350); }, 505],
  'home-risparmio':[{screen:'home'}, null, '.hero'], 'home-spese':[{screen:'home'}, null, '#h-soldi'], 'home-coach':[{screen:'home'}, async p => { await p.evaluate(() => { document.getElementById('h-det').open = true; }); await p.waitForTimeout(150); }, '.coach'],
  'movimenti':[{screen:'tx'}, null, 540], 'ricorrenti':[{screen:'rec'}, null, H, 'Ogni mese, in media'], 'scadenze':[{screen:'dues'}, null, H], 'garanzie':[{screen:'gar'}, null, H],
  'statistiche':[{screen:'stats'}, null, 560], 'analisi':[{screen:'an'}, null, H], 'confronta':[{screen:'cmp'}, null, 560], 'revisione':[{screen:'review'}, null, H],
  'pilastri':[{screen:'pillars'}, async p => { await p.evaluate(() => { const d = S.debts; S.debts = []; nav({screen:'pillars'}); S.debts = d; }); await p.waitForTimeout(200); }, 560], 'investimenti':[{screen:'pillar', id:'inv'}, null, 530], 'obiettivo':[{screen:'goal'}, null, 480, 'Viaggio · entro'], 'ese':[{screen:'whatif'}, null, H],
  'futuro':[{screen:'futuro', v:'manca'}, null, H], 'finanziamenti':[{screen:'debts', sim:1}, null, H, '=Conosci il TAEG'], 'palestra':[{screen:'gym'}, null, H], 'impara':[{screen:'learn'}, null, H], 'benessere':[{screen:'well'}, null, H],
  'importa':[{screen:'import'}, null, 414], 'impostazioni':[{screen:'settings', sec:'sicurezza'}, null, H],
  /* per ultima: aggiunge immobili e mutui agli esempi */
  'immobili':[{screen:'home'}, async p => { await p.evaluate(() => { S.debts = [{id:'m1', kind:'mutuo', n:'Mutuo casa', rata:690, months:180, taeg:4.2, balloon:0, start:today()}, {id:'m2', kind:'mutuo', n:'Mutuo bilocale', rata:190, months:240, taeg:2.9, balloon:0, start:today()}]; S.imm = [{id:'i1', u:'vivo', n:'Casa', v:230000, up:today(), d:'m1', am:null, tx:21, b:'2016-05', p:205000, h:[]}, {id:'i2', u:'aff', n:'Bilocale', v:120000, up:today(), d:'m2', am:650, tx:21, b:'2019-03', p:98000, h:[]}]; save(); nav({screen:'imm'}); window.scrollTo(0, 0); }); await p.waitForTimeout(250); }, 500]
};
const ALTRO = ['rec', 'dues', 'gar', 'gym', 'learn', 'well'];
(async () => { await Promise.all(['dark', 'light'].map(async tema => { const {b, p, errs} = await apri({viewport:{width:360, height:760}, deviceScaleFactor:5 / 3}); await p.clock.setFixedTime(new Date('2026-12-29T10:00:00')); await demo(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(t => { localStorage.setItem('b4f-theme', t); applyTheme(); S.newsSeen = NEWS.map(n => n.k); S.recAsked = true; S.lastBackup = today(); S.updSnooze = today(); S.since = today(); POPD = true;
    if (!(S.debts || []).length) S.debts = [{id:'d1', kind:'auto', n:'Auto', rata:249, months:30, taeg:7.9, start:today(), balloon:0}];
    if (!(S.gar || []).length) S.gar = [['Cuffie', 89, -16, 14, 2], ['Telefono', 520, -707, 0, 2], ['Lavatrice', 449, -200, 0, 2]].map(([n, a, g, r, y], i) => { const d = dayOffset(today(), g + (i ? 0 : 5)); return garCalc({id:'g' + i, tx:'', n, a, rk:r || '', res:'', gk:y, gar:'', dove:''}, d); });
    if (!(S.dues || []).length) S.dues = [['Assicurazione auto', 480, 24, 'trasporti'], ['Bollo auto', 215, 70, 'trasporti'], ['Abbonamento palestra', 390, 130, 'salute']].map(([n, a, g, c], i) => ({id:'s' + i, n, a, c, freq:'y', date:dayOffset(today(), g)}));
    S.fut = Object.assign({}, S.fut, {nato:1986, pen:1400}); DSIM = {kind:'auto', by:'taeg', cap:'12000', down:'2000', months:'60', taeg:'7.9', rata:'', balloon:'', n:''}; save(); }, tema);
  for (const [n, [r, f, h, da]] of Object.entries(V)) { if (solo && !solo.split(',').includes(n)) continue;
    await p.setViewportSize({width:360, height:760}); await E(([r, A]) => { document.querySelectorAll('.psheet, .tipb, #dial').forEach(x => x.remove()); if (r.screen === 'goal' || r.screen === 'whatif') r.id = S.goals[0].id; nav({screen:'home'}); if (A.includes(r.screen)) nav({screen:'altro'}); nav(r); window.scrollTo(0, 0); document.getElementById('fab').style.visibility = r.screen === 'home' ? '' : 'hidden'; }, [r, ALTRO]); await p.waitForTimeout(350);
    if (f) await f(p); const o = D + tema + '-' + n + '.png';
    if (h === 'pagina') { await p.screenshot({path:o, clip:{x:0, y:760 - 540, width:360, height:540}}); await p.keyboard.press('Escape'); continue; }
    await E(() => document.getElementById('fab').style.visibility = 'hidden');
    if (typeof h === 'string') { await p.setViewportSize({width:360, height:3600}); await p.waitForTimeout(250); const c = await E(q => { const r = document.querySelector(q).getBoundingClientRect(); return {y:r.top - 8, height:r.height + 16}; }, h); await p.screenshot({path:o, clip:Object.assign({x:0, width:360}, c)}); }
    else { await p.setViewportSize({width:360, height:1500}); await p.waitForTimeout(250); const y = await E(da0 => { const riga = da0 && da0[0] === '=', da = riga ? da0.slice(1) : da0; window.scrollTo(0, 0); const V = document.getElementById('view'), T = da && [...V.querySelectorAll('*')].filter(x => x.textContent.toLowerCase().includes(da.toLowerCase())).pop(); let q = T; while (!riga && q && q !== V && !(parseFloat(getComputedStyle(q).borderTopWidth) > 0)) q = q.parentElement; if (da && !q) throw Error('manca ' + da); return (q || V.firstElementChild.firstElementChild).getBoundingClientRect().top; }, da); await p.screenshot({path:o, clip:{x:0, y:Math.max(0, y - 10), width:360, height:h}}); } }
  if (errs.length) console.log(tema, errs); await b.close(); })); })();
