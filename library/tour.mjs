// Screenshot tour of a built piece: one shot at the centre of every step card, the timeline, the compare and the finale,
// with reduced motion emulated (the board's Motion setting still wins, so scenes move with the scroll).
//   node library/tour.mjs <file:// url or built index.html> <outdir> <width> <height> [only-prefix]
import { createRequire } from 'module';
import { pathToFileURL } from 'url';
import { launch } from './lib/env.mjs';
const require = createRequire(import.meta.url);
let [,,url,outdir,w,h,only]=process.argv; if(!/^(file|https?):/.test(url)) url=pathToFileURL(require('path').resolve(url)).href;
require('fs').mkdirSync(outdir,{recursive:true});
const b=await launch();
const p=await b.newPage(); const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push(e.message));
await p.setViewport({width:+w,height:+h,deviceScaleFactor:1});
await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
await p.goto(url,{waitUntil:'networkidle0'});
// page styles that register beats (library/STYLES.md): one shot per beat once it has built
if (await p.evaluate(()=>!!window.__va)) {
  const n = await p.evaluate(()=>window.__va.count); await p.screenshot({path:`${outdir}/top.png`});
  for (let i=0;i<n;i++){ const nm='beat'+String(i+1).padStart(2,'0'); if(only&&!nm.startsWith(only))continue; await p.evaluate(i=>window.__va.go(i),i); const t0=Date.now(); await new Promise(r=>setTimeout(r,300)); while(!(await p.evaluate(()=>window.__va.done))&&Date.now()-t0<7000) await new Promise(r=>setTimeout(r,100)); await new Promise(r=>setTimeout(r,300)); await p.screenshot({path:`${outdir}/${nm}.png`}); }
  console.log(n+' beats'); console.log('errors:',errs.length?errs:'none'); await b.close(); process.exit(0);
}
// targets: [name, y]
const targets = await p.evaluate(()=>{const t=[['hero',0]];const vh=innerHeight;
  // a step card counts as current at mid-screen, or on phones at the middle of the space under the pinned picture (story.js refY)
  document.querySelectorAll('.steps-sec').forEach((s,i)=>{const g=s.querySelector('.stage'),gt=g?parseFloat(getComputedStyle(g).top)||0:0,ry=innerWidth<=860&&g?Math.max(vh*.5,(gt+g.offsetHeight+vh)/2):vh*.5;s.querySelectorAll('.step').forEach((st,j)=>{const r=st.getBoundingClientRect();t.push([`s${i+1}-${j+1}`,scrollY+r.top+r.height/2-ry])})});
  const tl=document.querySelector('.tl-sec');if(tl){const r=tl.getBoundingClientRect(),y0=scrollY+r.top;[0.1,0.35,0.6,0.97].forEach(f=>t.push([`tl-${f}`,y0+f*(r.height-vh)]))}
  const c=document.querySelector('.cmp-sec');if(c)t.push(['cmp',scrollY+c.getBoundingClientRect().top+120]);
  const f=document.querySelector('.fin-sec');if(f){t.push(['fin-a',scrollY+f.getBoundingClientRect().top-vh*0.4]);t.push(['fin',scrollY+f.getBoundingClientRect().top+40])}
  return t});
for (const [name,y] of targets){ if(only&&!name.startsWith(only))continue; await p.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y); await new Promise(r=>setTimeout(r,1400)); await p.screenshot({path:`${outdir}/${name}.png`}); }
console.log(targets.map(t=>t[0]).join(' ')); console.log('errors:',errs.length?errs:'none'); await b.close();
