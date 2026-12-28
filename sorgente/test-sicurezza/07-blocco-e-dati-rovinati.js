// Attacchi del 21/12/2026: PIN ricavabile dai backup, PIN provati a raffica, dati mandati da un'altra app sotto il blocco, backup rovinati
const {ok, fine, apri, demo, PAYLOAD} = require('./comune');
const PIN = async () => { const salt = b64e(crypto.getRandomValues(new Uint8Array(16))); S.lock = {on:true, after:0, salt, hash:await pinHash('2580', salt), len:4}; save(); };
const copia = p => p.evaluate(() => JSON.stringify(Object.assign({app:'buddy4free-risparmio'}, S)));
async function blocco(){
  const {b, p, errs, hits} = await apri(); await demo(p); await p.evaluate(PIN);
  // il PIN non esce dal telefono
  const plain = await p.evaluate(async () => { let d; downloads.save = async o => { d = o.data; }; exportBackup(); document.querySelector('#bk-plain').click(); await new Promise(r => setTimeout(r, 600)); return d; });
  ok('backup senza password: niente dati del PIN', !JSON.parse(plain).lock && JSON.parse(plain).tx.length > 50 && !plain.includes(await p.evaluate(() => S.lock.hash)));
  ok('copia automatica del telefono: niente dati del PIN', await p.evaluate(async () => { let c = ''; window.B4FNative = {copiaSalva:j => { c = j; }}; save(); await new Promise(r => setTimeout(r, 3300)); delete window.B4FNative; return c.length > 1000 && !JSON.parse(c).lock; }));
  ok('il blocco sul telefono resta attivo', await p.evaluate(() => S.lock.on && !!S.lock.hash && JSON.parse(localStorage.getItem('b4f-finanza-v1')).lock.on));
  await p.evaluate(() => document.querySelectorAll('#catpop').forEach(x => x.remove()));
  // PIN a raffica in "Disattiva"
  await p.evaluate(() => nav({screen:'settings', sec:'sicurezza'})); await p.waitForTimeout(400); await p.click('#lk-off');
  for (let i = 0; i < 6; i++) { await p.fill('#pq', '100' + i); await p.click('#pq-ok'); if (i < 5) await p.waitForFunction(n => LOCK.fails === n, i + 1, {timeout:8000}).catch(() => {}); else await p.waitForTimeout(200); }
  await p.fill('#pq', '2580'); await p.click('#pq-ok'); await p.waitForTimeout(400);
  ok('"Disattiva": dopo 5 PIN sbagliati si aspetta', await p.evaluate(() => S.lock.on && LOCK.fails === 5 && LOCK.until > Date.now()));
  await p.evaluate(() => { LOCK.until = 0; }); await p.click('#pq-ok'); await p.waitForTimeout(400);
  ok('"Disattiva": finita l\'attesa il PIN giusto funziona', await p.evaluate(() => !S.lock.on && LOCK.fails === 0));
  // tentativi lanciati tutti insieme sullo schermo di blocco
  await p.evaluate(PIN); await p.evaluate(() => { showLock(); LOCK.fails = 4; LOCK.until = 0; });
  const n = await p.evaluate(async () => { const k = x => document.querySelector('#lock [data-k="' + x + '"]').click(); [1, 1, 1, 1].forEach(k); for (let i = 0; i < 9; i++) { k('del'); k(i); } await new Promise(r => setTimeout(r, 2000)); return LOCK.fails; });
  ok('un PIN alla volta: nessun tentativo in parallelo', n === 5, n - 4);
  // dati da un'altra app sotto il blocco
  const n0 = await p.evaluate(() => S.tx.length); const d = JSON.parse(await copia(p)); d.tx = d.tx.slice(0, 1);
  await p.evaluate(t => window.__b4fImport(t), JSON.stringify(d)); await p.waitForTimeout(500);
  ok('dati da un\'altra app: niente ripristino mentre è bloccata', await p.evaluate(n => !document.querySelector('#rbpop') && S.tx.length === n, n0));
  await p.evaluate(() => catPop('<b>prova</b><button id="sotto">x</button>', () => {}, true)); await p.waitForTimeout(50);
  ok('ciò che si apre sotto il blocco non si può toccare', await p.evaluate(() => { document.getElementById('sotto').focus(); return document.activeElement.id !== 'sotto'; }));
  await p.evaluate(() => { document.querySelector('#catpop').remove(); LOCK.fails = 0; LOCK.until = 0; });
  await p.click('#lk-forgot'); await p.keyboard.press('1'); await p.click('#lk-back'); await p.keyboard.type('2580'); await p.waitForTimeout(900);
  ok('dopo lo sblocco la conferma compare e si può usare', await p.evaluate(() => !document.getElementById('lock') && !!document.querySelector('#rb-no') && !document.querySelector('#rbpop').inert));
  await p.click('#rb-no'); ok('annullando, i dati restano', await p.evaluate(n => S.tx.length === n, n0));
  // schermata chiesta da un'altra app e risposta del cambio valuta manomessa
  ok('richiesta di aprire una schermata: solo quelle previste', await p.evaluate(P => { nav({screen:'home'}); ['__proto__', 'constructor', 'settings', P].forEach(g => window.__b4fGo(g)); return R.screen === 'home'; }, PAYLOAD));
  let risp; await p.route('https://api.frankfurter.dev/**', r => r.fulfill({json:risp, headers:{'access-control-allow-origin':'*'}}));
  const cambio = async j => { risp = j; return p.evaluate(async () => { localStorage.removeItem('b4f-fx'); try { return JSON.stringify(await fxRate('USD', today())); } catch (e) { return 'no'; } }); };
  ok('cambio valuta manomesso: data pulita, tassi assurdi rifiutati', !/</.test(await cambio({date:PAYLOAD, rates:{EUR:0.9}})) && await cambio({rates:{EUR:PAYLOAD}}) === 'no' && await cambio({rates:{EUR:-1}}) === 'no' && await cambio({}) === 'no');
  /* la preparazione dei dati all'avvio deve arrivare in fondo: dal 24 al 28/12/2026 si fermava a metà in silenzio, perché usava qualcosa definito più in basso nel file */
  { await p.evaluate(() => { const d = JSON.parse(localStorage.getItem(LS_KEY)); delete d.pilFrom; d.priceNo = [1, 'x']; d.invUp = 'rotto'; d.gar = [{id:'g1', n:'Cuffie', d:'x'}]; d.invs = [{id:'i1', t:'zz', v:'abc'}]; d.fut = {nato:'x', sc:{casa:{pz:'x'}}}; d.pays = [{net:'1500'}]; d.savedAt = Date.now() + 1e6; localStorage.setItem(LS_KEY, JSON.stringify(d)); }); await p.reload(); await p.waitForTimeout(600);
    const r = await p.evaluate(() => [MIGE, !!S.pilFrom, S.priceNo.join(), S.invUp, S.gar.length, S.invs[0].v, S.fut.nato, S.pays[0].net].join('|')); ok('all\'avvio i dati si preparano fino in fondo', r === '|true|x||1|0||1500', r); }
  ok('blocco: nessun errore o codice eseguito', !errs.length && !hits.length, errs.concat(hits).slice(0, 2).join(' | ')); await b.close();
}
const P = PAYLOAD, ROTTI = {
  'cats vuote':d => { d.cats = {}; }, 'cats.out null':d => { d.cats.out = null; }, 'cats testo':d => { d.cats = 'x'; }, 'cats.out con null':d => { d.cats.out.unshift(null); },
  'tx con null':d => { d.tx.unshift(null); }, 'tx numeri e testi':d => { d.tx = [1, 'a', [], {}]; }, 'tx senza data':d => d.tx.forEach(x => delete x.d), 'data oggetto':d => { d.tx[0].d = {x:1}; }, 'date assurde':d => { d.tx[0].d = '9999-99-99'; d.tx[1].d = '0000-00-00'; },
  'importi strani':d => { d.tx[0].a = {b:1}; d.tx[1].a = [1]; d.tx[2].a = null; d.tx[3].a = 1e308; }, 'nota elenco':d => { d.tx[0].n = [P]; d.tx[1].n = {x:P}; d.tx[2].n = 5; },
  'moves null':d => { d.moves = null; }, 'moves con null':d => { d.moves = [null]; }, 'pilastri null':d => { d.pil = null; }, 'obiettivi null':d => { d.goals = null; }, 'obiettivi con null':d => { d.goals = [null]; }, 'ricorrenti con null':d => { d.rec = [null]; }, 'ricorrenti testo':d => { d.rec = 'abc'; },
  'palestra null':d => { d.gym = null; }, 'revisioni null':d => { d.reviews = null; }, 'benessere null':d => { d.well = null; }, 'letture null':d => { d.read = null; }, 'debiti con null':d => { d.debts = [null]; }, 'debiti oggetto':d => { d.debts = {}; }, 'scadenze con null':d => { d.dues = [null]; }, 'giroconti con null':d => { d.xfers = [null]; },
  'missioni testo':d => { d.mis = 'x'; }, 'spese essenziali testo':d => { d.ess = 'x'; }, 'novità numeri':d => { d.newsSeen = 5; d.discX = 5; }, 'orari null':d => { d.times = null; d.remOn = 5; }, 'solo categorie e movimenti':d => { for (const k in d) if (!['cats', 'tx', 'setup'].includes(k)) delete d[k]; }};
const GIRO = ['home', 'tx', 'stats', 'an', 'cmp', 'pillars', 'dues','gar', 'debts', 'rec', 'gym', 'missions', 'review', 'sim', 'well', 'settings'];
async function rotti(nomi){
  const {b, p, errs, hits} = await apri(); await demo(p); const buono = await copia(p), n0 = JSON.parse(buono).tx.length;
  for (const k of nomi) {
    await p.evaluate(t => { document.querySelectorAll('.psheet').forEach(x => x.remove()); S = Object.assign(freshState(), JSON.parse(t)); migrate(); save(); nav({screen:'home'}); }, buono); errs.length = 0;
    const d = JSON.parse(buono); ROTTI[k](d); const prima = await p.evaluate(() => JSON.stringify([S.cats, S.tx, S.goals]));
    await p.evaluate(t => window.__b4fImport(t), JSON.stringify(d)); await p.waitForTimeout(150); if (await p.$('#rb-yes')) { await p.click('#rb-yes'); await p.waitForTimeout(250); }
    const rif = /non ripristinato/.test(await p.evaluate(() => (document.querySelector('#catpop') || {}).textContent || '')), stessi = await p.evaluate(() => JSON.stringify([S.cats, S.tx, S.goals])) === prima;
    await p.evaluate(() => save()); await p.reload(); await p.waitForTimeout(400); await p.evaluate(G => G.forEach(s => nav({screen:s})), GIRO).catch(e => errs.push(e.message.split('\n')[0]));
    ok('backup rovinato (' + k + '): ' + (rif ? 'rifiutato, dati di prima intatti' : 'ripristinato e app funzionante'), !errs.length && !hits.length && (!rif || stessi) && await p.evaluate(() => S.tx.length) >= (rif ? n0 : 1), errs.concat(hits)[0] || 'dati cambiati');
  }
  await b.close();
}
(async () => { const L = Object.keys(ROTTI), G = [0, 1, 2].map(i => L.filter((_, j) => j % 3 === i)); await Promise.all([blocco(), ...G.map(rotti)]); fine(); })();
