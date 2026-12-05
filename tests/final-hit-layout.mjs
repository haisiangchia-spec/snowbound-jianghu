import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { beginRun,newProfile,profileStep } from '../engine/profile.mjs';
import { config } from '../ui/campaign-config.mjs';
import { newStory } from '../ui/story.mjs';
import { instantiateTile } from '../engine/tiles.mjs';
import { encodeSave,SAVE_KEY } from '../ui/save.mjs';

for(const scenario of ['final-wave','between-waves']){
const session=beginRun(newProfile(),{hero:'wanderer',day:1,seed:42,config});
const b=session.run.battle,p=b.actors[0],e=b.actors.find(a=>a.side==='enemy');
assert(e,'fixture requires enemy');
b.actors=[p,e];p.position=1;p.facing=1;e.position=2;e.hp=1;
b.wave.number=scenario==='final-wave'?b.wave.total:Math.max(0,b.wave.total-1);b.turn=1;
const tile=instantiateTile('katana','layout-test');
b.tiles=[tile];b.queue=[tile.id];
const predicted=profileStep(session,{type:'combat',action:{type:'execute'}},{elapsedSeconds:1});
assert(predicted.run.lastCombatEvents.some(e=>e.type==='death'),'fixture must kill enemy');
assert.equal(predicted.run.phase==='combat',scenario==='between-waves','fixture must reach intended phase');
const save=encodeSave({profile:session.profile,story:newStory(),session,elapsedMs:1000,history:[],freshVictory:false});
await mkdir('test-results',{recursive:true});
const browser=await chromium.launch({headless:true});
let failed=false;
try {
 for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
 const page=await browser.newPage({viewport});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(({key,save})=>localStorage.setItem(key,save),{key:SAVE_KEY,save});
 await page.goto('http://127.0.0.1:8765/');
 await page.locator('.field').waitFor();await page.evaluate(()=>document.fonts.ready);
 await page.locator('[data-action="execute"]').scrollIntoViewIfNeeded();
 await page.screenshot({path:'test-results/before-'+scenario+'-'+viewport.width+'.png'});
 const result=await page.evaluate(async(scenario)=>{
 const selectors={field:'.field',floor:'.cell .floor',player:'[data-actor="player"]',sprite:'[data-actor="player"] button[data-info]',planning:'[data-actor="player"] .queued',controls:'.commands',dock:'.dock',detail:'#detail'};
 const measure=()=>Object.fromEntries(Object.entries(selectors).map(([k,s])=>{const r=document.querySelector(s)?.getBoundingClientRect();return [k,r?[r.x,r.y,r.width,r.height]:null]}));
 const baseline=measure(),scroll=scrollY,frames=[];const start=performance.now();
 document.querySelector('[data-action="execute"]').click();
 let ended=false;
 while(performance.now()-start<2500){
 if(document.body.dataset.screen!=='battle'||(scenario==='between-waves'&&performance.now()-start>850)){ended=true;break;}
 frames.push({ms:Math.round(performance.now()-start),scroll:scrollY,rects:measure()});
 await new Promise(requestAnimationFrame);
 }
 return {baseline,scroll,frames,ended,screen:document.body.dataset.screen};
 },scenario);
 await page.screenshot({path:'test-results/after-'+scenario+'-'+viewport.width+'.png'});
 const shifts=[];
 for(const f of result.frames){
 if(Math.abs(f.scroll-result.scroll)>1)shifts.push({ms:f.ms,element:'scroll',delta:f.scroll-result.scroll});
 for(const [k,r] of Object.entries(result.baseline)){if(!r)continue;const n=f.rects[k];if(!n&&k==='planning'&&scenario==='between-waves')continue;if(!n){shifts.push({ms:f.ms,element:k,missing:true});continue;}
 const delta=n.map((v,i)=>Math.round((v-r[i])*100)/100);
 // Sprite attack animation deliberately translates horizontally; its parent must remain fixed.
 if(k==='sprite')delta[0]=0;
 if(delta.some(v=>Math.abs(v)>1))shifts.push({ms:f.ms,element:k,delta});}
 }
 const report={...result,shifts,errors};
 await writeFile('test-results/layout-'+scenario+'-'+viewport.width+'.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify({scenario,viewport,frames:result.frames.length,ended:result.ended,shifts:shifts.slice(0,12),totalShifts:shifts.length,errors}));
 if(!result.ended||result.frames.length<2||shifts.length||errors.length)failed=true;
 await page.close();
 }
}finally{await browser.close();}
assert(!failed,'Final-hit layout regression; see test-results');
}
