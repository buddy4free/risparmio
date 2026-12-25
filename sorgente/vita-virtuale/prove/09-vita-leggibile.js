// Gioco "Vita virtuale": in chiaro e in scuro ogni testo deve staccare dallo sfondo (contrasto almeno 4,5 a 1; 3 a 1 per i testi grandi)
const {ok, fine, apri, demo} = require('../../test-sicurezza/comune');
(async () => { await Promise.all(['light', 'dark'].map(async tema => { const {b, p, errs} = await apri(); await demo(p); await p.emulateMedia({reducedMotion:'reduce'});
  const r = await p.evaluate(async tema => { S.newsSeen = NEWS.map(n => n.k); save(); localStorage.setItem('b4f-theme', tema); applyTheme(); nav({screen:'game'}); await new Promise(r => setTimeout(r, 300));
    const num = c => (c.match(/[\d.]+/g) || []).map(Number), lum = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
    const sfondo = e => { for (let x = e; x; x = x.parentElement || (x.getRootNode().host || null)) { const c = num(getComputedStyle(x).backgroundColor); if (c.length === 3 || c[3] > .5) return c; } return tema === 'light' ? [245, 244, 239] : [0, 0, 0]; };
    const male = {}, T = new Set; const guarda = (root, h) => { for (const e of root.querySelectorAll('*')) { if (e.closest('svg, #fx, :disabled, .v') || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || e.tagName === 'STYLE' || !e.getClientRects().length) continue;
      const s = getComputedStyle(e), a = lum(num(s.color)), z = lum(sfondo(e)), k = (Math.max(a, z) + .05) / (Math.min(a, z) + .05), g = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && +s.fontWeight >= 700);
      if (k < (g ? 3 : 4.5)) male[e.className + '|' + e.tagName + '|' + e.textContent.trim().slice(0, 30)] = k.toFixed(1) + ' in ' + h; } };
    ['vita-pic', 'vita-chi'].forEach(i => { const x = document.getElementById(i); if (x) guarda(x.shadowRoot, 'scheda Gioco'); });
    nav({screen:'vita'}); for (let i = 0; i < 700; i++) { if (i % 40 === 0) await new Promise(r => setTimeout(r)); const q = document.getElementById('vita').shadowRoot, h = (q.querySelector('#box h2, #box h1') || {}).textContent || '?';
      if (!T.has(h)) { T.add(h); q.querySelectorAll('details').forEach(d => d.open = true); guarda(q, h); } const nome = q.querySelector('#ob-n'); let B;
      if (nome) { nome.value = 'Moto'; q.querySelector('#ob-c').value = '1500'; B = [q.querySelector('#ob-ok')]; } else B = [...q.querySelectorAll('#box button:not(:disabled)')].filter(x => !x.dataset.vai && !/Esci dal gioco|Chiudi il gioco/.test(x.textContent));
      if (!B.length) break; B[Math.floor(Math.random() * B.length)].click(); }
    return {n:T.size, male:Object.entries(male).map(x => x.join(': '))}; }, tema);
  ok('tema ' + (tema === 'light' ? 'chiaro' : 'scuro') + ': testi leggibili in ' + r.n + ' schermate', r.n > 40 && !r.male.length, r.male.slice(0, 12).join('\n      ')); ok('nessun errore', !errs.length, errs.join(' | ')); await b.close(); })); fine(); })();
