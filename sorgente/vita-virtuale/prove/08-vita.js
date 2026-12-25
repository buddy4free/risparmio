// Gioco "Vita virtuale": partite a caso dentro l'app, uscita e ripresa, dati dell'utente mai toccati, avviso solo se chiesto
const {OUT, ok, fine, apri, demo} = require('../../test-sicurezza/comune');
(async () => { const {b, p, errs} = await apri();
  await demo(p); await p.emulateMedia({reducedMotion:'reduce'});
  await p.evaluate(() => { S.newsSeen = NEWS.map(n => n.k); save(); window.__rem = []; nav({screen:'game'}); }); await p.waitForTimeout(400);
  const dati = () => p.evaluate(() => JSON.stringify([S.tx, S.goals, S.pil, S.mis, S.cats, S.rec])), prima = await dati();
  ok('la scheda del gioco è nella sua scheda della Palestra, con le quattro vite', await p.evaluate(() => document.querySelectorAll('.gymtabs button').length === 4 && document.getElementById('vita-chi').shadowRoot.querySelectorAll('button').length === 4));
  await p.evaluate(() => document.getElementById('vita-chi').shadowRoot.querySelector('[data-c=giulia]').click()); await p.waitForTimeout(400);
  ok('si parte con la persona scelta', await p.evaluate(() => /Giulia|figlio/.test(document.getElementById('vita').shadowRoot.getElementById('box').textContent)));
  // mettere soldi nei barattoli non deve riportare in cima
  const giu = await p.evaluate(async () => { const q = () => document.getElementById('vita').shadowRoot, dove = () => Math.round(document.getElementById('vita').getBoundingClientRect().top);
    for (let i = 0; i < 300 && !q().querySelector('.jar button:not(:disabled)'); i++) { const n = q().querySelector('#ob-n'); if (n) { n.value = 'Moto'; q().querySelector('#ob-c').value = '1500'; q().querySelector('#ob-ok').click(); continue; } const B = [...q().querySelectorAll('#box button:not(:disabled)')].filter(x => !x.dataset.vai && !/Esci/.test(x.textContent)); B[Math.floor(Math.random() * B.length)].click(); }
    q().querySelector('.jar').scrollIntoView({block:'start'}); await new Promise(r => setTimeout(r, 200)); const a = dove(), t = q().querySelector('.jar button b').parentElement, prima = q().querySelector('.big').textContent; t.click(); await new Promise(r => setTimeout(r, 200)); return {a, b:dove(), mosso:prima !== q().querySelector('.big').textContent}; });
  ok('soldi nei barattoli: la schermata resta ferma', giu.a < -60 && giu.a === giu.b && giu.mosso, JSON.stringify(giu));
  ok('il gioco si apre a tutto schermo', await p.evaluate(() => R.screen === 'vita' && document.getElementById('tabs').hidden && document.getElementById('fab').hidden && !!document.getElementById('vita').shadowRoot.querySelector('#box button')));
  const gioca = n => p.evaluate(async n => { const E = new Set, T = new Set, q = s => { const h = document.getElementById('vita'); return h ? [...h.shadowRoot.querySelectorAll(s)] : []; };
    for (let i = 0; i < n; i++) { if (i % 40 === 0) await new Promise(r => setTimeout(r)); const box = q('#box')[0]; if (!box) { E.add('gioco sparito'); break; } const h = (q('#box h2, #box h1')[0] || {}).textContent || '?'; T.add(h);
      if (/undefined|NaN|Infinity|\[object/.test(q('main')[0].textContent)) E.add('testo rotto: ' + h); if (document.documentElement.scrollWidth > innerWidth) E.add('largo: ' + h);
      const nome = q('#ob-n')[0]; let B;
      if (nome) { nome.value = '<img src=x onerror=alert(1)>'; q('#ob-c')[0].value = '1500'; B = [q('#ob-ok')[0]]; }
      else B = q('#box button:not(:disabled)').filter(x => !x.dataset.vai && !/Esci dal gioco|Chiudi il gioco|Comincia una vita/.test(x.textContent));
      if (!B.length) B = q('#box button').filter(x => /Comincia una vita/.test(x.textContent)); /* in pensione: la partita è finita */
      if (!B.length) { E.add('fermo: ' + h); break; } B[Math.floor(Math.random() * B.length)].click(); }
    return {E:[...E], T:T.size, img:q('img').length}; }, n);
  const g1 = await gioca(1500); ok('1.500 tocchi a caso senza errori (' + g1.T + ' schermate diverse)', !g1.E.length && g1.T > 40, g1.E.join(' | ')); ok('il nome dell\'obiettivo non esegue codice', g1.img === 0);
  /* una partita nota, a metà, da ritrovare */
  await p.evaluate(() => { document.getElementById('vita').shadowRoot.getElementById('ex').click(); localStorage.removeItem(VITA.KEY); nav({screen:'vita'}); }); /* la partita si ricorda dalla fine della prima stagione: si gioca finché ci si arriva */ for (let i = 0; i < 6; i++) { await gioca(60); if (await p.evaluate(() => !!VITA.stato())) break; }
  const st = await p.evaluate(() => VITA.stato());
  await p.evaluate(() => document.getElementById('vita').shadowRoot.getElementById('ex').click()); await p.waitForTimeout(400);
  ok('Esci riporta alla scheda Gioco', await p.evaluate(() => R.screen === 'game' && !document.getElementById('vita') && !document.getElementById('tabs').hidden));
  ok('la scheda ricorda la partita', !!st && await p.evaluate(n => document.getElementById('vita-card').innerText.includes(n), st.n));
  await p.click('#vita-go'); await p.waitForTimeout(400);
  ok('si riprende da dove si era', await p.evaluate(n => { const v = VITA.stato(); return v && v.n === n.n && v.eta === n.eta; }, st));
  await p.evaluate(() => { document.getElementById('vita').shadowRoot.querySelector('#box button').click(); }); await p.goBack(); await p.waitForTimeout(500);
  ok('il tasto Indietro del telefono esce dal gioco', await p.evaluate(() => R.screen !== 'vita' && !document.getElementById('vita')), await p.evaluate(() => R.screen));
  ok('i dati dell\'utente non cambiano', await dati() === prima);
  const lista = await p.evaluate(() => { const L = []; window.B4FNative = {setReminders:x => L.push(JSON.parse(x)), notifPermission:() => 'granted'}; const ha = () => { remNative(); const x = L[L.length - 1]; return {c:x.list.some(r => r.id === 'vita'), s:x.skip.vita === today()}; };
    const R1 = ha(); vitaAvviso('Sara').cambia(() => {}); const R2 = ha(); vitaSet({d:dayOffset(today(), -5)}); const R3 = ha(); vitaAvviso('Sara').cambia(() => {}); const R4 = ha(); delete window.B4FNative; return [R1, R2, R3, R4]; });
  ok('avviso del gioco: solo se chiesto, non nel giorno in cui si gioca, mai all\'infinito', !lista[0].c && lista[1].c && lista[1].s && !lista[2].c && !lista[3].c, JSON.stringify(lista));
  // risparmio automatico: si vede ogni volta e si può tornare indietro; chi adotta il gatto non si ritrova un figlio
  const riprendi = (x, c) => p.evaluate(async ([x, c]) => { VITA.smonta(); localStorage.removeItem(VITA.KEY); nav({screen:'vita', go:'nuova', id:c}); const q = () => document.getElementById('vita').shadowRoot; const tocca = r => { const b = [...q().querySelectorAll('#box button')].find(b => r.test(b.textContent)); if (b) b.click(); return !!b; };
    const g = JSON.parse(localStorage.getItem(VITA.KEY)); if (!g) return 'niente partita'; Object.assign(g, {t:8, obi:'via', orz:60, sch:[], conto:900, ult:{e:3600, u:3150, q:0}, sp:{fondo:50, ob:40, inv:30}}, x); localStorage.setItem(VITA.KEY, JSON.stringify(g)); const cap = VITA.stato().cap; g.autc = cap; localStorage.setItem(VITA.KEY, JSON.stringify(g)); VITA.smonta(); nav({screen:'home'}); nav({screen:'vita', go:'riprendi'}); window.__t = tocca; window.__q = q; return 'ok'; }, [x, c]);
  const box = () => p.evaluate(() => window.__q().getElementById('box').innerText), salvato = () => p.evaluate(() => JSON.parse(localStorage.getItem(VITA.KEY)));
  const pr = await riprendi({aut:1}, 'sara'), b1 = await box(); ok('risparmio automatico: ogni volta si vede dove vanno i soldi', pr === 'ok' && /partono da soli/.test(b1) && /120/.test(b1), pr + ' ' + b1);
  await p.evaluate(() => window.__t(/Torno a dividerli io/)); let g = await salvato(); ok('si può tornare a dividerli a mano, senza che i soldi si siano mossi', !g.aut && g.conto === 900 && await p.evaluate(() => !!window.__q().querySelector('.jar')));
  await riprendi({aut:1}, 'sara'); await p.evaluate(() => window.__t(/Va bene così/)); g = await salvato(); ok('se va bene così, i soldi si muovono una volta sola', g.aut === 1 && g.fondo === 50 && g.ob === 40 && Math.round(g.inv) === 30, JSON.stringify([g.fondo, g.ob, g.inv, g.conto]));
  // preparazione e domande del colloquio: scegliere non riporta in cima
  await riprendi({aut:0, sch:['mossa'], sk:[90, 90, 90], cal:0}, 'sara'); const T = () => p.evaluate(() => (window.__q().querySelector('#box h2') || {}).textContent || '');
  for (let i = 0; i < 60 && await T() !== 'Come mi preparo?'; i++) { await p.evaluate(() => window.__t(/Cerca lavoro/) || (/Chi cerca personale/.test(window.__q().getElementById('box').textContent) && window.__t(/al mese/)) || window.__t(/^Fatto|^Avanti|^Torna indietro/) || window.__t(/./)); await p.waitForTimeout(120); }
  const scelta = n => p.evaluate(async n => { window.scrollTo(0, 1e6); await new Promise(r => setTimeout(r, 80)); const top = () => Math.round(document.getElementById('vita').getBoundingClientRect().top), a = top(); window.__q().querySelectorAll('#box button:not(:disabled)')[n].click(); await new Promise(r => setTimeout(r, 80)); return {a, b:top(), h:Math.round(window.__q().querySelector('#box h2').getBoundingClientRect().top)}; }, n);
  await p.setViewportSize({width:390, height:560}); const pr1 = await T(), s1 = await scelta(0); await scelta(0); const s3 = await scelta(0); await p.setViewportSize({width:390, height:844});
  ok('preparazione al colloquio: la schermata resta ferma', pr1 === 'Come mi preparo?' && s1.a < -60 && Math.abs(s1.a - s1.b) <= 2, pr1 + JSON.stringify(s1));
  ok('domande del colloquio: non si torna in cima e il titolo si vede', s3.a < -60 && s3.b < -60 && s3.h >= 0 && s3.h < 560, JSON.stringify(s3));
  let figli = 0, dove = []; for (let i = 0; i < 12; i++) { await riprendi({gatto:1, fi:28, t:8, sch:Array(6).fill('vita')}, 'sara'); const [n, w] = await p.evaluate(() => { let n = 0, w = ''; for (let i = 0; i < 90; i++) { if (JSON.parse(localStorage.getItem(VITA.KEY) || '{}').c === 'sara' && /[Mm]io figlio/.test(window.__q().getElementById('box').textContent)) { n++; w = JSON.parse(localStorage.getItem(VITA.KEY) || '{}').c + ': ' + window.__q().getElementById('box').textContent.slice(0, 120); } const B = [...window.__q().querySelectorAll('#box button:not(:disabled)')].filter(x => !x.dataset.vai && !/Esci|Chiudi/.test(x.textContent)); if (!B.length) break; B[Math.floor(Math.random() * B.length)].click(); } return [n, w]; }); figli += n; if (w) dove.push(w); }
  ok('chi adotta il gatto non si ritrova un figlio', figli === 0, dove.join(' | '));
  ok('nessun errore nella pagina', !errs.length, errs.join(' | ')); await b.close(); fine(); })();
