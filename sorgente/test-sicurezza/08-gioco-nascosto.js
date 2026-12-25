// Vita virtuale in stand-by (GIOCO = false): non compare da nessuna parte, non pesa, e le partite salvate restano
const {ok, fine, apri, demo} = require('./comune');
(async () => { const {b, p, errs} = await apri({viewport:{width:360, height:740}}); await demo(p); const E = (f, a) => p.evaluate(f, a), W = t => p.waitForTimeout(t);
  const spento = await E(() => !GIOCO); ok('il gioco è in stand-by', spento); if (!spento) { await b.close(); return fine(); }
  ok('il suo codice non è nella pagina', await E(async () => { const t = await (await fetch(location.pathname)).text(); return !/Segui le impronte|Karplus/.test(t); }));
  const partita = JSON.stringify({n:'Sara', t:9, conto:2000}), avviso = JSON.stringify({on:true, n:'Sara', d:'2026-12-24'});
  await E(a => { localStorage.setItem('b4f-vita-1', a[0]); localStorage.setItem('b4f-vita-x', a[1].replace('2026-12-24', today())); }, [partita, avviso]);
  await p.reload(); await W(700); const vede = [];
  for (const s of ['home', 'altro', 'gym', 'missions', 'learn', 'well', 'howto', 'legend', 'settings', 'notif', 'pillars']) { await E(s => nav({screen:s}), s); await W(120); if (await E(() => /vita virtuale/i.test(document.body.innerText) || !!document.querySelector('#vita, #vita-card'))) vede.push(s); }
  ok('non si vede in nessuna schermata', !vede.length, vede.join());
  ok('Palestra: tre schede, larghe uguali', await E(() => { nav({screen:'gym'}); const r = [...document.querySelectorAll('.gymtabs button')].map(b => b.getBoundingClientRect().width); return r.length === 3 && Math.max(...r) - Math.min(...r) < 2; }));
  ok('né nel menu, nella guida, tra le novità o le funzioni da scoprire', await E(() => ![JSON.stringify(NEWS), JSON.stringify(DISC.map(d => [d.t, d.d]))].some(t => /vita virtuale/i.test(t))));
  await p.click('#burger'); await W(300); ok('menu senza il gioco', await E(() => { const t = document.getElementById('drawer').textContent; return /Impostazioni/.test(t) && !/vita virtuale/i.test(t); })); await E(() => openDrawer(false)); await W(200);
  for (const s of ['game', 'vita']) { await E(s => nav({screen:s}), s); await W(150); ok('una vecchia strada (' + s + ') porta in Palestra', await E(() => R.screen === 'gym' && !document.getElementById('tabs').hidden)); }
  await E(() => window.__b4fGo('vita')); await W(150); ok('anche un vecchio avviso toccato', await E(() => R.screen === 'gym'));
  ok('nessun avviso del gioco programmato', await E(() => vitaRem() === null));
  ok('la partita salvata è rimasta', await E(() => localStorage.getItem('b4f-vita-1')) === partita); ok('nessun errore', !errs.length, errs.join()); await b.close(); fine(); })();
