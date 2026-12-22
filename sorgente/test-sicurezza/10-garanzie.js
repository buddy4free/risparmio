// Garanzie e resi: dalla spesa, dall'elenco, date giuste, avvisi, backup, eliminazione, dati rovinati
const {ok, fine, apri, demo, PAYLOAD} = require('./comune');
async function spesa(){ const {b, p, errs, hits} = await apri(); await demo(p); const E = f => p.evaluate(f), S = async (c, s, a) => { await p.evaluate(([c, s, a]) => { F = null; nav({screen:'add', type:'out'}); Object.assign(F, {c, s, step:'amt', a}); renderAdd(); }, [c, s, a]); await p.waitForTimeout(150); };
  await p.evaluate(() => { S.newsSeen = NEWS.map(n => n.k); save(); });
  await S('ristoranti', 'Bar e caffè', '120'); ok('al bar la riga non compare', await E(() => document.getElementById('f-gwb').hidden));
  await S('shopping', 'Elettronica', '20'); ok('sotto i 50 € non compare', await E(() => document.getElementById('f-gwb').hidden));
  await p.evaluate(() => { document.getElementById('f-a').value = '499,90'; F.a = '499,90'; padShow(); }); ok('compare appena l\'importo passa i 50 €', await E(() => !document.getElementById('f-gwb').hidden));
  await p.evaluate(() => { document.getElementById('f-d').value = '2026-02-10'; F.d = '2026-02-10'; });
  await p.click('#f-gw'); await p.fill('#gw-n', 'Telefono'); await p.click('[data-rk="30"]'); await p.click('[data-gk="2"]'); await p.fill('#gw-w', 'Cassetto'); await p.click('#gw-ok'); await p.waitForTimeout(150);
  ok('l\'importo scritto resta dopo la finestra', await E(() => F.a === '499,90' && F.gw.n === 'Telefono'));
  await p.evaluate(() => document.getElementById('f-save').click()); await p.waitForTimeout(300);
  let g = await E(() => S.gar[0]), x = await E(() => S.tx[S.tx.length - 1]); ok('salvata con le date giuste e collegata alla spesa', g && g.tx === x.id && g.res === '2026-03-12' && g.gar === '2028-02-10' && g.a === 499.9, JSON.stringify(g)); ok('la spesa resta come prima, senza campi nuovi', x.a === 499.9 && !('gw' in x) && !('gar' in x));
  await p.evaluate(id => { F = null; nav({screen:'add', edit:id}); }, x.id); await p.waitForTimeout(200); await p.fill('#f-d', '2026-03-01'); await p.evaluate(() => document.getElementById('f-save').click()); await p.waitForTimeout(200);
  g = await E(() => S.gar[0]); ok('se cambia la data della spesa, si spostano reso e garanzia', g.res === '2026-03-31' && g.gar === '2028-03-01' && await E(() => S.gar.length === 1), JSON.stringify(g));
  await p.evaluate(id => { F = null; nav({screen:'add', edit:id}); }, x.id); await p.waitForTimeout(200); await p.evaluate(() => document.querySelector('[data-del="one"]').click()); await p.waitForTimeout(200); ok('eliminando la spesa va via anche la garanzia', await E(() => S.gar.length === 0));
  const n0 = await E(() => S.tx.length); await S('alimentari', 'Supermercato', '60'); await p.evaluate(() => document.getElementById('f-save').click()); await p.waitForTimeout(200); ok('una spesa normale si salva come sempre', await E(() => S.gar.length === 0) && await E(() => S.tx.length) === n0 + 1);
  await p.evaluate(() => nav({screen:'gar'})); await p.waitForTimeout(200); await p.click('#gw-new'); await p.click('#gw-ok'); ok('senza nome non si salva', await E(() => S.gar.length === 0 && !!document.getElementById('catpop')));
  await p.fill('#gw-n', PAYLOAD.slice(0, 60)); await p.click('[data-rk="x"]'); await p.fill('#gw-r', await E(() => dayOffset(today(), 2))); await p.click('#gw-ok'); await p.waitForTimeout(200);
  ok('aggiunta a mano, senza movimento', await E(() => S.gar.length === 1 && S.gar[0].tx === '' && S.gar[0].res === dayOffset(today(), 2)) && await E(() => document.querySelectorAll('#gw-list .item').length === 1));
  ok('avviso nell\'app vicino alla scadenza', await E(() => garSoon().length === 1)); await p.evaluate(() => nav({screen:'home'})); await p.waitForTimeout(500); ok('si vede in Home', await E(() => /Finisce tra 2 giorni|finisce tra 2 giorni/.test(view.textContent)));
  const n = await E(() => { const L = []; const N = {setReminders:x => L.push(JSON.parse(x)), notifPermission:() => 'granted'}; window.B4FNative = N; remNative(); N.remindersDate = () => true; remNative(); delete window.B4FNative; return L.map(l => l.list.filter(r => /^gar/.test(r.id)).map(r => r.giorno)); });
  ok('notifiche: mai con l\'app Android di oggi, nella data giusta con la prossima', n[0].length === 0 && n[1].length === 1, JSON.stringify(n));
  ok('la notifica apre le garanzie', await E(() => { window.__b4fGo('gar-gar-abc'); return R.screen === 'gar'; }));
  const bk = await E(() => { const d = JSON.parse(JSON.stringify(dataOut())); return Array.isArray(d.gar) && d.gar.length === 1; }); ok('le garanzie entrano nel backup', bk);
  ok('niente codice eseguito e nessun errore', !hits.length && !errs.length, hits.concat(errs).join(' | ')); await b.close(); }
async function rovinati(){ const {b, p, errs, hits} = await apri(); await demo(p);
  for (const [n, v] of [['assenti (backup vecchio)', undefined], ['null', null], ['testo', 'ciao'], ['voci rovinate', [null, 3, 'x', {id:5}, {id:'a', n:PAYLOAD, d:PAYLOAD, res:PAYLOAD, gar:'2026-99-99', rk:'constructor', gk:{}, dove:PAYLOAD, a:'x', tx:{}}]]]) {
    await p.evaluate(v => { const d = JSON.parse(localStorage.getItem('b4f-finanza-v1')); if (v === undefined) delete d.gar; else d.gar = v; localStorage.setItem('b4f-finanza-v1', JSON.stringify(d)); window.save = () => {}; }, v);
    const raw = await p.evaluate(() => localStorage.getItem('b4f-finanza-v1')); await p.evaluate(r => { S = JSON.parse(r); sane(S); migrate(); nav({screen:'home'}); }, raw); await p.waitForTimeout(150); await p.evaluate(() => nav({screen:'gar'})); await p.waitForTimeout(150);
    ok('dati ' + n + ': l\'app si apre', await p.evaluate(() => Array.isArray(S.gar) && !!document.getElementById('gw-new') && S.tx.length > 50)); }
  ok('dati rovinati: niente codice eseguito e nessun errore', !hits.length && !errs.length, hits.concat(errs).join(' | ')); await b.close(); }
Promise.all([spesa(), rovinati()]).then(fine);
