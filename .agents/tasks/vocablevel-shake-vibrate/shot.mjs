import { chromium } from 'playwright-core';
const OUT='/Users/ryumomo/Documents/vocablevel/.agents/tasks/vocablevel-shake-vibrate/';
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const errs=[];
const ctx=await b.newContext({viewport:{width:375,height:667}});
const p=await ctx.newPage();
p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push(String(e)));
await p.goto('http://localhost:5391/'); await p.click('[data-testid=start-quiz-button]'); await p.click('[data-testid=level-select-3]'); await p.click('[data-testid=start-assessment-button]'); await p.waitForTimeout(300);
let shot=false,n=0;
for(let i=0;i<60;i++){
  if(!p.url().includes('/quiz')) break;
  const c=await p.$('[data-testid=quiz-choice-0]'); if(!c){await p.waitForTimeout(300);continue}
  await p.click('[data-testid=quiz-choice-0]'); n++;
  await p.waitForTimeout(90);
  const fb=await p.textContent('[data-testid=quiz-feedback]');
  if(!shot&&fb.startsWith('不正解')){await p.screenshot({path:OUT+'mobile-wrong-shaking.png'});shot=true}
  await p.waitForTimeout(1250);
}
await p.waitForTimeout(800);
console.log('answered',n,p.url(),'errors',errs);
await p.screenshot({path:OUT+'results.png'});
await b.close();
