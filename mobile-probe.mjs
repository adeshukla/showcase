import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const OUT = 'C:/Users/shukl/AppData/Local/Temp/claude/C--Users-shukl-OneDrive-Desktop-showcase/1c731954-6d7b-400e-a5c6-e96249015491/scratchpad/mobile';
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
for (const route of ['/aether','/monolith','/verso','/tidepool','/halcyon']) {
  const name = route.slice(1);
  const ctx = await browser.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:3, isMobile:true, hasTouch:true });
  const page = await ctx.newPage();
  const errs=[]; page.on('pageerror',e=>errs.push(e.message));
  await page.goto('http://localhost:3000'+route,{waitUntil:'load'});
  await page.waitForTimeout(2500);
  const total = await page.evaluate(()=>document.documentElement.scrollHeight);
  const heights=new Set(), sigs=new Set(); let shots=0;
  for (let i=0;i<70;i++){
    await page.mouse.wheel(0, Math.ceil(total/45));
    await page.waitForTimeout(90);
    const s = await page.evaluate(()=>{
      const c=document.querySelector('canvas'); let sig=null;
      if(c&&c.width){ const g=c.getContext('2d');
        if(g){ const d=g.getImageData(0,Math.floor(c.height/2),c.width,1).data; let h=2166136261;
          for(let k=0;k<d.length;k+=16){h^=d[k];h=Math.imul(h,16777619)>>>0;} sig=h; }
        else sig='webgl'; }
      return {H:document.documentElement.scrollHeight, sig, y:Math.round(scrollY),
              canvasTop: c?Math.round(c.getBoundingClientRect().top):null};
    });
    heights.add(s.H); if(s.sig!=null) sigs.add(s.sig);
    if (i%14===0) { await page.screenshot({path:`${OUT}/${name}-${shots++}.png`}); }
  }
  const st = await page.evaluate(()=>({
    scenes:[...document.querySelectorAll('[data-scene]')].map(d=>`${d.dataset.scene}=${d.dataset.sceneState}`),
    canvases:document.querySelectorAll('canvas').length,
    pins:document.querySelectorAll('.pin-spacer').length,
    horizontal: !!document.querySelector('.journey.is-horizontal'),
  }));
  console.log(`${name.padEnd(9)} scenes=${st.scenes.join(',')||'-'} canvas=${st.canvases} pins=${st.pins} horiz=${st.horizontal} distinctFrames=${sigs.size} heightChanges=${heights.size} ${errs.length?'ERR '+errs[0]:''}`);
  await ctx.close();
}
await browser.close();
