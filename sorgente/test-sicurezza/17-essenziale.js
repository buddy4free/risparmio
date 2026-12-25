// App essenziale (26/12/2026): barra a 5 voci, «Altro» con tutto il resto, menu corto, Home con un avviso alla volta. Niente deve diventare irraggiungibile
const {ok, fine, apri, demo} = require('./comune');
(async () => { const {b, p, errs} = await apri({viewport:{width:360, height:740}}); await demo(p); const E = (f, a) => p.evaluate(f, a), W = t => p.waitForTimeout(t);
  await E(() => { S.newsSeen = NEWS.map(n => n.k); S.recAsked = true; save(); nav({screen:'home'}); }); await W(200);
  ok('barra in basso: 5 voci', await E(() => [...document.querySelectorAll('#tabs button')].map(x => x.textContent).join() === 'Home,Movimenti,Statistiche,Pilastri,Altro'));
  // tutto quello che c'era nel vecchio menu si apre con due tocchi al massimo dalla barra
  const vecchio = {rec:'rec', dues:'dues', gar:'gar', owe:'owe', tags:'tags', review:'review', goals:'goal', sim:'sim', debts:'debts', gym:'gym', learn:'learn', well:'well'}, male = [];
  for (const [k, scr] of Object.entries(vecchio)) { await p.click('#tabs [data-tab="altro"]'); await W(90); await p.click('[data-alt="' + k + '"]'); await W(110);
    const r = await E(() => ({s:R.screen, b:(document.querySelector('#view .back') || {}).textContent || ''})); if (r.s !== scr || r.b !== 'Altro') { male.push(k + ':' + JSON.stringify(r)); continue; }
    await p.click('#view .back'); await W(90); if (await E(() => R.screen) !== 'altro') male.push(k + ' non torna'); }
  ok('Altro apre ogni funzione e si torna ad Altro', !male.length, male.join(' '));
  await E(() => nav({screen:'gym'})); await p.click('.gymtabs button:nth-child(2)'); await W(120); ok('le Sfide sono dentro Palestra', await E(() => R.screen === 'missions' && document.querySelector('#tabs [data-tab="altro"]').getAttribute('aria-current') === 'true'));
  await E(() => { nav({screen:'home'}); nav({screen:'tx'}); nav({screen:'rec'}); }); await W(120); ok('da Movimenti, Ricorrenti torna a Movimenti', await E(() => document.querySelector('#view .back').textContent === 'Movimenti'));
  await E(() => nav({screen:'home'})); await W(100); await E(() => nav({screen:'well'})); await W(100); ok('dalla Home, Benessere torna alla Home', await E(() => document.querySelector('#view .back').textContent === 'Home'));
  await p.click('#burger'); await W(300); ok('menu corto: funzioni, impostazioni, aiuto, sostegno', await E(() => [...document.querySelectorAll('#drawer [data-go]')].map(x => x.dataset.go).join() === 'altro,settings,help,support')); await E(() => openDrawer(false)); await W(220);
  // un avviso alla volta, e quello del backup viene prima della revisione
  const av = await E(() => { const n = () => { nav({screen:'home'}); const V = document.getElementById('view'); return [!!V.querySelector('#bknote'), !!V.querySelector('#rv-later'), /Revisione mensile/.test(V.querySelector('#h-oggi').textContent)].map(Number).join(''); }, pm = addMonths(curYM(), -1), r = [];
    delete S.reviews[pm]; delete S.reviewLater; S.lastBackup = null; delete S.bkSnooze; r.push(n()); S.lastBackup = today(); r.push(n()); S.reviewLater = pm; r.push(n().slice(0, 2)); return r.join(); });
  ok('un avviso alla volta, prima il backup', av === '101,010,00', av);
  // le spiegazioni non si perdono: si aprono
  const come = await E(() => { nav({screen:'home'}); const d = document.getElementById('h-come'), s = stats(curYM()); return {c:!!d === !!(stepBox(s) + planLine(s)), chiuso:!d || !d.open}; }); ok('le spiegazioni del mese sono sotto «Come leggerlo»', come.c && come.chiuso, JSON.stringify(come));
  const og = await E(() => { const B = [...document.querySelectorAll('.oggi button')]; return {n:B.length >= 4, lab:B.every(x => /: /.test(x.getAttribute('aria-label'))), go:B.map(x => JSON.parse(x.dataset.nav).screen).join()}; }); ok('Oggi: figure con nome, tutte apribili', og.n && og.lab && /learn,add,well,breath$/.test(og.go), JSON.stringify(og));
  ok('in fondo alla Home il + non copre le figure di oggi', await E(async () => { window.scrollTo(0, 1e6); await new Promise(r => setTimeout(r, 120)); const f = document.getElementById('fab').getBoundingClientRect(); return [...document.querySelectorAll('#h-oggi button')].every(x => { const r = x.getBoundingClientRect(); return r.bottom <= f.top || r.right <= f.left; }); }));
  await p.click('.gmini'); await W(150); ok('l\'obiettivo si apre toccando la scheda', await E(() => R.screen === 'goal'));
  // un avviso toccato e un conto vuoto
  await E(() => window.__b4fGo('gym')); await W(150); ok('i promemoria aprono ancora la Palestra', await E(() => R.screen === 'gym'));
  for (const w of [320, 412]) { await p.setViewportSize({width:w, height:700}); const f = await E(async () => { const o = []; for (const s of ['home', 'altro', 'pillars', 'gym', 'well']) { nav({screen:s}); await new Promise(r => setTimeout(r, 60)); if (document.documentElement.scrollWidth > innerWidth) o.push(s); const c = [...document.querySelectorAll('#tabs button, .altri button, .oggi button')].filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.textContent); if (c.length) o.push(s + ' ' + c); } return o; }); ok('niente esce dallo schermo a ' + w, !f.length, f.join()); }
  await E(() => { S.goals = []; S.tx = []; S.rec = []; S.dues = []; S.gar = []; save(); nav({screen:'altro'}); }); await W(120); ok('conto appena iniziato: Altro senza numeri', await E(() => !document.querySelector('.altri em'))); await p.click('[data-alt="goals"]'); await W(150); ok('senza obiettivi si apre la creazione', await E(() => R.screen === 'goal' && R.id === 'new'));
  ok('nessun errore', !errs.length, errs.join()); await b.close(); fine(); })();
