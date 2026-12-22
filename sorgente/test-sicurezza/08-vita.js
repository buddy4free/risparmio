// Gioco "Vita virtuale": partite a caso dentro l'app, uscita e ripresa, dati dell'utente mai toccati, avviso solo se chiesto
const {OUT, ok, fine, apri, demo} = require('./comune');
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
  await p.evaluate(() => { document.getElementById('vita').shadowRoot.getElementById('ex').click(); localStorage.removeItem(VITA.KEY); nav({screen:'vita'}); }); await gioca(60);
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
  ok('nessun errore nella pagina', !errs.length, errs.join(' | ')); await b.close(); fine(); })();
