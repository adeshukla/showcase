/**
 * Which shader programs link on the main thread, when, and how long.
 *
 *   BASE=http://localhost:3000 ROUTE=/ node scripts/perf-audit/shader-links.mjs
 *
 * Wraps getProgramInfoLog (where three.js first waits on a link), then scrolls
 * and clicks. Each slow link prints: time, ms, raf|task, how often
 * COMPLETION_STATUS_KHR was polled for that program (polls=0 means it was not
 * compiled through compileAsync), and the shader name. Slow links inside a
 * 'raf' frame are what a reader feels as INP. Headed + ANGLE/D3D11 (Windows).
 * Run from the repo root. See docs/DECISIONS.md, 2026-10-31 and 2026-11-04.
 */
import { createRequire } from 'node:module';
const require = createRequire(process.cwd() + '/package.json');
const { chromium } = require('@playwright/test');
const base = process.env.BASE ?? 'http://localhost:3000';
const b = await chromium.launch({ headless:false, args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11'] });
const p = await b.newPage({ viewport:{width:1440,height:900} });
await p.addInitScript(() => {
  window.__g=[]; window.__inRaf=false;
  const raf=window.requestAnimationFrame; window.requestAnimationFrame=function(cb){return raf.call(window,(t)=>{window.__inRaf=true;try{cb(t)}finally{window.__inRaf=false}})};
  const C=WebGL2RenderingContext.prototype;
  const cnt=new WeakMap();const gp=C.getProgramParameter;C.getProgramParameter=function(pr,k){if(k===0x91B1)cnt.set(pr,(cnt.get(pr)||0)+1);return gp.call(this,pr,k)};const lp=C.linkProgram;C.linkProgram=function(pr){const t=performance.now();lp.call(this,pr);const d=performance.now()-t;if(d>15)window.__g.push([Math.round(t),Math.round(d),'LINK-call','']);};const f=C.getProgramInfoLog;
  C.getProgramInfoLog=function(pr){const t=performance.now();const r=f.call(this,pr);const d=performance.now()-t;
    if(d>15){let n='?';try{const sh=this.getAttachedShaders(pr);const src=this.getShaderSource(sh[1]||sh[0])||'';const m=src.match(/#define SHADER_NAME (\S+)/)||src.match(/\/\/ (\w+)/);const fl=['USE_ENVMAP','USE_CLEARCOAT','USE_ANISOTROPY','USE_MAP','INSTANCING','USE_SHADOWMAP'].filter(x=>src.includes(x)).join(',');n=(m?m[1]:'custom')+' len'+src.length+' '+fl;}catch{n='err'}
    window.__g.push([Math.round(t),Math.round(d),(window.__inRaf?'raf':'task')+' polls='+(cnt.get(pr)||0),n]);}
    return r;};
});
await p.goto(base+(process.env.ROUTE ?? '/'),{waitUntil:'load'}); await p.waitForTimeout(3500);
await p.mouse.move(720,450); await p.mouse.wheel(0,300);
await p.waitForTimeout(9000);
for(let i=0;i<8;i++){await p.mouse.wheel(0,700);await p.waitForTimeout(350);await p.mouse.click(300+i*60,350);await p.waitForTimeout(250);}
await p.waitForTimeout(2000);
const g=await p.evaluate(()=>window.__g);
console.log('slow links',g.length,'total',g.reduce((a,x)=>a+x[1],0)+'ms');
console.log(g.map(x=>x.join('  ')).join('\n'));
await b.close();
