// Lo scorrimento col dito: da qualunque punto parta, la pagina deve muoversi (28/12/2026: in Home, sull'elenco delle categorie, restava ferma)
const {ok, fine, apri, demo} = require('./comune');
const TUTTE = [{screen:'home'}, {screen:'tx'}, {screen:'stats'}, {screen:'altro'}, {screen:'an'}, {screen:'cmp'}, {screen:'rec'}, {screen:'wbi'}, {screen:'gym'}, {screen:'sim'}, {screen:'pillar', id:'liq'}, {screen:'pillar', id:'goal'}, {screen:'pillar', id:'inv'}];
const giro = async L => { const {b, p, ctx, errs} = await apri({viewport:{width:360, height:740}, hasTouch:true, isMobile:true, deviceScaleFactor:1}); await demo(p); const c = await ctx.newCDPSession(p), out = [];
  await p.evaluate(() => { S.newsSeen = NEWS.map(n => n.k); S.lastBackup = today(); POPD = true; save();
    /* dove si appoggia davvero il dito: la pagina può scivolare ancora per il gesto di prima, e guardando il punto un attimo prima la prova falliva a caso (28/12) */
    addEventListener('touchstart', ev => { const e = ev.target, l = e.closest && e.closest('.catscroll'); window.TT = {y:scrollY, k:e.tagName + '.' + (e.getAttribute('class') || ''), suo:!!l && l.scrollHeight > l.clientHeight + 2}; }, {capture:true, passive:true}); });
  const T = (type, x, y) => c.send('Input.dispatchTouchEvent', {type, touchPoints:type === 'touchEnd' ? [] : [{x, y}]}), Y = () => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(scrollY)))));
  const dito = async (x, y, d) => { await T('touchStart', x, y); for (let i = 1; i <= 6; i++) await T('touchMove', x, y + d * i * 25); const s = await Y(); await T('touchEnd'); return s; };
  for (const r of L) { await p.evaluate(r => { document.querySelectorAll('.psheet').forEach(x => x.remove()); nav(r); window.scrollTo({top:0, behavior:'instant'}); }, r); await p.waitForTimeout(250);
    const H = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), ferme = []; let n = 0;
    for (let s0 = 0; H >= 60 && s0 < Math.min(H, 2200); s0 += 430) for (const x of [80, 280]) for (let y = 230; y <= 640; y += 82) { const giu = s0 < H - 50; const prova = async () => { await p.evaluate(s => { document.querySelectorAll('.catscroll').forEach(e => e.scrollTop = 0); window.scrollTo({top:s, behavior:'instant'}); }, s0); const s1 = await dito(x, y, giu ? -1 : 1), q = await p.evaluate(() => TT);
        /* un elenco più lungo del suo riquadro («scorri ↓») prima scorre lui: la pagina riparte quando è arrivato in fondo */
        return Math.abs(s1 - q.y) < 40 && !q.suo ? q.k + ' ' + x + ',' + y + ' da ' + s0 : ''; };
      /* se resta ferma si ripete una volta a pagina quieta: un blocco vero si ripete, un gesto partito mentre la pagina scivolava ancora no */
      let f = await prova(); n++; if (f) { await p.waitForTimeout(400); f = await prova(); } if (f) ferme.push(f); }
    out.push([JSON.stringify(r), n, ferme]); }
  /* l'elenco lungo: con altre strisciate si arriva in fondo e la pagina riparte */
  if (L[0].screen === 'home') for (const s of ['home', 'stats']) { const q = await p.evaluate(s => { nav({screen:s}); const e = [...document.querySelectorAll('.catscroll')].find(e => e.clientHeight); if (!e) return null; e.scrollIntoView({block:'center', behavior:'instant'}); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, scrollY]; }, s); if (!q) continue; let y = q[2]; for (let i = 0; i < 6 && Math.abs(y - q[2]) < 40; i++) y = await dito(q[0], q[1], -1); out.push(['elenco in ' + s, 1, Math.abs(y - q[2]) < 40 ? ['fermo a ' + y] : []]); }
  await b.close(); return {out, errs}; };
(async () => { const R = await Promise.all([0, 1, 2, 3].map(g => giro(TUTTE.filter((_, i) => i % 4 === g))));
  R.forEach(r => { r.out.forEach(([k, n, f]) => ok('col dito la pagina scorre da ogni punto: ' + k + ' (' + n + ' prove)', !f.length, f.length + ' ferme: ' + f.slice(0, 4).join(' | '))); ok('nessun errore di pagina', !r.errs.length, r.errs.join(' | ')); }); fine(); })();
