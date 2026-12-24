// Resoconti PDF: tutti i livelli e il confronto, pagine, spese di sempre ed extra, inflazione, cifre nascoste
const {ok, fine, apri, demo} = require('./comune');
(async () => { const {b, p, errs} = await apri(); await demo(p);
  await p.evaluate(() => { window.PDFS = {}; downloads = {save:async o => { const t = new TextDecoder('windows-1252').decode(await new Response(o.data).arrayBuffer()); PDFS.last = {n:o.filename, pag:(t.match(/\/Type \/Page\b(?!s)/g) || []).length, txt:[...t.matchAll(/\((.*)\) Tj/g)].map(m => m[1].replace(/\\([()\\])/g, '$1')).join('\n')}; }}; });
  const fai = f => p.evaluate(async f => { PDFS.last = null; await (new Function('return ' + f)()); return PDFS.last; }, f);
  let q = await fai("exportPDF('m','s',{})"); ok('Sintetico in 2 pagine', q && q.pag === 2, q && q.pag);
  ok('mese in corso dichiarato', /Mese ancora in corso: dati fino al/.test(q.txt));
  q = await fai("exportPDF('m','a',{})"); const T = q.txt, num = s => +s.replace(/\./g, '').replace(',', '.'), m = T.replace(/\n/g, ' ').match(/Su ([\d.,]+) € di uscite, ([\d.,]+) € sono la tua spesa di sempre \(le spese essenziali\) e ([\d.,]+) € sono in più/);
  ok('spesa di sempre + extra = uscite', !!m && Math.abs(num(m[2]) + num(m[3]) - num(m[1])) < 0.02, m && m[0]); ok('senza un anno di storico niente capitolo inflazione', !/La tua inflazione/.test(T)); ok('un solo grafico del patrimonio', (T.match(/^Patrimonio (da sempre|negli ultimi mesi)$/gm) || []).length === 1);
  await p.evaluate(() => { const cm = curYM(); for (let k = 1; k <= 26; k++) [['Palestra', 'sport', 35, 38], ['Parrucchiere', 'salute', 18, 19], ['Telefono', 'bollette', 9.99, 8.99], ['Assicurazione casa mia', 'casa', 20, 22]].forEach(([n, c, a, z]) => S.tx.push({id:uid(), t:'out', c, s:'', d:addMonths(cm, -k) + '-05', a:k <= 12 ? z : a, n})); save(); });
  q = await fai("exportPDF('m','a',{})"); const at = await p.evaluate(() => fmtN(Math.abs(inflCalc().v), 1)); ok('con lo storico: inflazione uguale a quella dell\'app', /La tua inflazione/.test(q.txt) && q.txt.replace(/\n/g, ' ').includes('sono cambiati del +' + at + '%'), at);
  q = await fai("exportPDF('y','a',{anon:true})"); const cifre = q.txt.split('\n').filter(r => /\d ?€/.test(r) && !/(10|50|100) €/.test(r)); ok('cifre nascoste: nessun importo e nessun nome', !cifre.length && !/Parrucchiere|Assicurazione casa mia|Giappone/.test(q.txt), cifre.slice(0, 3).join(' | '));
  q = await fai("exportPDF('y','c',{})"); ok('Completo dell\'anno generato', q && q.pag >= 3);
  for (const l of ['s', 'c', 'a']) { q = await fai("exportCompare({from:addMonths(curYM(),-2),to:addMonths(curYM(),-2)},{from:addMonths(curYM(),-1),to:addMonths(curYM(),-1)},{level:'" + l + "'})"); ok('Confronto ' + l + ' generato', q && /I numeri a confronto/.test(q.txt)); }
  q = await fai("exportCompare({from:'2025-01',to:'2025-12'},{from:'2026-01',to:'2026-06'},{level:'a',anon:true})"); const c2 = q.txt.split('\n').filter(r => /\d ?€/.test(r)); ok('Confronto con cifre nascoste', !c2.length, c2.slice(0, 3).join(' | '));
  ok('nessun simbolo illeggibile e nessun errore', !errs.length && !/undefined|NaN|\[object/.test(q.txt + T), errs.join(' | ')); await b.close(); fine(); })();
