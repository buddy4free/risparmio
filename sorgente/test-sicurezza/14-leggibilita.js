// Leggibilità: in ogni schermata, nel tema chiaro e nello scuro, nessuna scritta troppo simile al suo sfondo (contrasto almeno 3,9)
const {ok, fine, apri, demo} = require('./comune');
/* l'ambra delle uscite è una scelta di Lorenzo (22/12/2026) */
const AMBRA = /rgb\((201, 133, 0|227, 160, 8|183, 121, 0)\)/;
const SC = ['home', 'tx', 'rec', 'dues', 'gar', 'owe', 'tags', 'stats', 'an', 'cmp', 'whatif', 'pillars', 'debts', 'sim', 'futuro', 'gym', 'missions', 'learn', 'champ', 'game', 'well', 'wbi', 'legend', 'settings', 'notif', 'import', 'review', 'cats', 'add'];
const scan=()=>{const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),P=c=>{cv.clearRect(0,0,1,1);cv.fillStyle='#000';cv.fillStyle=c;cv.fillRect(0,0,1,1);const d=cv.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255]},ov=(a,b)=>{const k=a[3];return[0,1,2].map(i=>a[i]*k+b[i]*(1-k)).concat(1)},L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])},CR=(a,b)=>{const x=L(a),y=L(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const bg=e=>{const S=[];for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n);if(s.backgroundImage!=='none'&&!(n===document.body))return null;const c=P(s.backgroundColor);if(c[3]>0){S.push(c);if(c[3]>=.99)break}}let r=[245,244,239,1];if(!S.length||S[S.length-1][3]<.99)r=P(getComputedStyle(document.body).backgroundColor);else r=S.pop();while(S.length)r=ov(S.pop(),r);return r};
const vis=e=>{for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.3)return false}const r=e.getBoundingClientRect();return r.width>0&&r.height>0},out={};
document.querySelectorAll('#view *, .tabs *, .top *').forEach(e=>{const svg=e.namespaceURI.includes('svg');const has=[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim());const s=getComputedStyle(e);
if(has&&vis(e)&&!e.closest('style')){const co=e.closest('.cocc'),b=co?P(getComputedStyle(co.querySelector('circle')).fill):bg(e.closest('svg')?e.closest('svg'):e);if(!b)return;const fc=P(e.closest('svg')?s.fill:s.color);const r=CR(ov(fc,b),b),fz=parseFloat(s.fontSize),big=fz>=24||(fz>=18.6&&+s.fontWeight>=700);if(r<(big?3:4.5)){const k='T '+(e.className.baseVal??e.className)+'|'+(e.closest('svg')?s.fill:s.color)+'|'+b.slice(0,3).map(Math.round);(out[k]=out[k]||{r:+r.toFixed(2),t:e.textContent.trim().slice(0,28),n:0}).n++}}
});return out};

async function tema(th){ const {b, p, errs} = await apri(); await demo(p);
  await p.evaluate(t => { S.newsSeen = NEWS.map(n => n.k); S.theme = t; localStorage.setItem('b4f-theme', t); save(); }, th);
  const male = [], n = {v:0}; for (const s of SC) { await p.evaluate(([s, t]) => { F = null; nav({screen:s, t:'out', type:'out'}); document.documentElement.dataset.theme = t; document.querySelectorAll('details').forEach(d => d.open = true); }, [s, th]); await p.waitForTimeout(260); n.v++;
    const r = await p.evaluate(scan); for (const k in r) if (r[k].r < 3.9 && !AMBRA.test(k)) male.push(s + ' «' + r[k].t + '» ' + r[k].r); }
  /* la scheda del traguardo ha uno sfondo sfumato: si controlla a parte */
  const tr = await p.evaluate(() => { nav({screen:'champ'}); const c = getComputedStyle(document.querySelector('.trophy h1')).color.match(/\d+/g).map(Number); return c[0] > 200 && c[1] > 200; });
  ok(th + ': ' + n.v + ' schermate leggibili', !male.length, male.slice(0, 12).join(' | ')); ok(th + ': scritte chiare sulla scheda nera del traguardo', tr); ok(th + ': nessun errore', !errs.length, errs.join(' | ')); await b.close(); }
Promise.all([tema('light'), tema('dark')]).then(fine);
