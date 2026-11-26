import { chromium } from 'playwright-core';
const OUT='/Users/ryumomo/Documents/vocablevel/.agents/tasks/vocablevel-shake-vibrate/';
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const res={};
const errs=[];
async function start(ctx, opts={}){
  const p=await ctx.newPage();
  p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push(String(e)));
  if(!opts.noVib) await p.addInitScript(()=>{window.__v=[];navigator.vibrate=(x)=>{window.__v.push(x);return true}});
  else await p.addInitScript(()=>{Object.defineProperty(Navigator.prototype,'vibrate',{value:undefined,configurable:true})});
  await p.goto('http://localhost:5391/'); 
  await p.click('[data-testid=start-quiz-button]'); await p.click('[data-testid=level-select-3]'); await p.click('[data-testid=start-assessment-button]');
  await p.waitForTimeout(300);
  return p;
}
const snap=()=>{const c=[...document.querySelectorAll('[data-testid^=quiz-choice-]')];return {sy:scrollY,sh:document.documentElement.scrollHeight,sw:document.documentElement.scrollWidth,iw:innerWidth,ih:innerHeight,q:document.querySelector('[data-testid=quiz-question]').offsetTop,c:c.map(e=>({t:e.offsetTop,h:e.offsetHeight,r:e.getBoundingClientRect().toJSON(),tf:getComputedStyle(e).transform,an:getComputedStyle(e).animationName}))}};
for (const [name,vp] of [['mobile',{width:375,height:667}],['desktop',{width:1280,height:800}]]){
  const ctx=await b.newContext({viewport:vp});
  const p=await start(ctx);
  let wrong=null, right=null;
  for(let i=0;i<30&&!(wrong&&right);i++){
    const before=await p.evaluate(snap); const v0=await p.evaluate(()=>window.__v.length);
    await p.click('[data-testid=quiz-choice-0]');
    const samples=[];
    for(let k=0;k<12;k++){samples.push(await p.evaluate(snap));await p.waitForTimeout(50);}
    const fb=await p.textContent('[data-testid=quiz-feedback]');
    const isWrong=fb.startsWith('不正解');
    const vib=(await p.evaluate(()=>window.__v.length))-v0;
    const entry={fb,vib,before,samples};
    if(isWrong&&!wrong){wrong=entry; await p.waitForTimeout(0); }
    if(!isWrong&&!right) right=entry;
    await p.waitForTimeout(1300);
    if(isWrong&&entry===wrong){ /* screenshot next time */ }
  }
  const analyze=(e)=>{const all=[e.before,...e.samples];
    const lay=all.every(s=>JSON.stringify(s.c.map(x=>[x.t,x.h]))===JSON.stringify(all[0].c.map(x=>[x.t,x.h]))&&s.sy===all[0].sy&&s.sh===all[0].sh&&s.q===all[0].q&&s.sw===s.iw);
    const inView=all.every(s=>s.c.every(x=>x.r.top>=0&&x.r.bottom<=s.ih&&x.r.left>=0&&x.r.right<=s.iw));
    const xs=e.samples.map(s=>Math.round(s.c.reduce((m,x)=>m,0)));
    const tfs=[...new Set(e.samples.flatMap(s=>s.c.map(x=>x.tf)))];
    const shakenIdx=e.samples.map(s=>s.c.map((x,i)=>x.an==='shakeStrong'?i:-1).filter(i=>i>=0));
    const maxDx=Math.max(...e.samples.flatMap(s=>s.c.map(x=>Math.abs(x.r.left-e.before.c[0].r.left))));
    return {fb:e.fb,vibrateCalls:e.vib,layoutUnchanged:lay,allInViewport:inView,transformsSeen:tfs.slice(0,8),animatedChoiceIdx:[...new Set(shakenIdx.flat())],maxDx,scrollY:e.before.sy,docH:e.before.sh}};
  res[name]={wrong:analyze(wrong),right:analyze(right)};
  // vibrate totals & pattern
  res[name].totalVib=await p.evaluate(()=>window.__v.length);
  await ctx.close();
}
console.log(JSON.stringify(res,null,1));
console.log('ERR',errs);
// toggle off + persistence (mobile)
{
const ctx=await b.newContext({viewport:{width:375,height:667}});
const p=await start(ctx);
await p.screenshot({path:OUT+'mobile-toggle-on.png'});
await p.click('[data-testid=quiz-effects-toggle]');
console.log('aria after click',await p.getAttribute('[data-testid=quiz-effects-toggle]','aria-checked'), await p.evaluate(()=>localStorage.getItem('vocablevel.feedbackEffects.v1')));
await p.screenshot({path:OUT+'mobile-toggle-off.png'});
await p.reload(); await p.waitForTimeout(500); console.log('url after reload',p.url()); await p.goto('http://localhost:5391/'); await p.click('[data-testid=start-quiz-button]'); await p.click('[data-testid=level-select-3]'); await p.click('[data-testid=start-assessment-button]');await p.waitForTimeout(300);
console.log('after reload aria',await p.getAttribute('[data-testid=quiz-effects-toggle]','aria-checked'));
await p.evaluate(()=>{window.__v=window.__v||[]});
let wrongSeen=0;
for(let i=0;i<30&&wrongSeen<3;i++){await p.addInitScript;await p.click('[data-testid=quiz-choice-0]');await p.waitForTimeout(100);const fb=await p.textContent('[data-testid=quiz-feedback]');if(fb.startsWith('不正解')){wrongSeen++;const an=await p.evaluate(()=>[...document.querySelectorAll('[data-testid^=quiz-choice-]')].map(e=>getComputedStyle(e).animationName));console.log('OFF wrong anim',an);}await p.waitForTimeout(1300);}
console.log('OFF vib calls (init script not applied after reload? ->)',await p.evaluate(()=>window.__v&&window.__v.length));
console.log('wrongSeen',wrongSeen);
await ctx.close();
}
// no-vibrate env
{
const ctx=await b.newContext({viewport:{width:375,height:667}});
const p=await start(ctx,{noVib:true});
console.log('vibrate type',await p.evaluate(()=>typeof navigator.vibrate), await p.textContent('[data-testid=quiz-effects-toggle]'));
let ok=false;
for(let i=0;i<30&&!ok;i++){await p.click('[data-testid=quiz-choice-0]');await p.waitForTimeout(100);const fb=await p.textContent('[data-testid=quiz-feedback]');if(fb.startsWith('不正解')){ok=true;console.log('noVib anim',await p.evaluate(()=>[...document.querySelectorAll('[data-testid^=quiz-choice-]')].map(e=>getComputedStyle(e).animationName)));await p.screenshot({path:OUT+'mobile-wrong-novibrate.png'});}await p.waitForTimeout(1300);}
await ctx.close();
}
// reduced motion
{
const ctx=await b.newContext({viewport:{width:375,height:667},reducedMotion:'reduce'});
const p=await start(ctx);
let ok=false;
for(let i=0;i<30&&!ok;i++){await p.click('[data-testid=quiz-choice-0]');await p.waitForTimeout(100);const fb=await p.textContent('[data-testid=quiz-feedback]');if(fb.startsWith('不正解')){ok=true;console.log('reduced anim',await p.evaluate(()=>[...document.querySelectorAll('[data-testid^=quiz-choice-]')].map(e=>getComputedStyle(e).animationName)),'vib',await p.evaluate(()=>window.__v.length));}await p.waitForTimeout(1300);}
await ctx.close();
}
await b.close();
