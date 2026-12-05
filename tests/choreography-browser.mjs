import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {beginRun,newProfile,profileStep} from '../engine/profile.mjs';
import {config} from '../ui/campaign-config.mjs';
import {newStory} from '../ui/story.mjs';
import {instantiateTile} from '../engine/tiles.mjs';
import {encodeSave,SAVE_KEY} from '../ui/save.mjs';
import {chineseTechniques,choreographyPlan} from '../ui/battle-choreography.mjs';
const cases=[
 {name:'dash',tiles:['dash'],target:4,fx:null,moving:'player'},
 {name:'arrow',tiles:['arrow'],target:4,fx:'projectile'},
 {name:'pull',tiles:['grappling_hook'],target:4,fx:'chain',moving:'enemy'},
 {name:'qi',tiles:['ki_push'],target:3,fx:'qi',moving:'enemy'},
 {name:'combo',tiles:['arrow','grappling_hook'],target:4,fx:'chain',moving:'enemy'},
 {name:'flying-sword',tiles:['meteor_hammer'],target:3,fx:'flying-sword'},
 {name:'sword-qi',tiles:['lightning'],target:4,fx:'qi'},
 {name:'dragon-power',tiles:['dragon_punch'],target:1,fx:'qi',moving:'enemy'}
];
await mkdir('test-results',{recursive:true});
const browser=await chromium.launch({headless:true});
let failures=0;
try{
for(const viewport of [{width:1280,height:900},{width:390,height:844}])for(const test of cases){
 const page=await browser.newPage({viewport});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('Combat choreography'))errors.push(m.text())});
 try{
 const session=beginRun(newProfile(),{hero:'wanderer',day:1,seed:42,config});
 const b=session.run.battle,p=b.actors[0],e=b.actors.find(a=>a.side==='enemy');
 assert(b.cells>=5&&e);
 b.actors=[p,e];p.position=0;p.facing=1;e.position=test.target;e.hp=20;e.initialHp=20;e.intent={type:'wait'};e.heavy=false;e.airborne=false;e.offstage=false;b.turn=1;
 b.tiles=test.tiles.map((k,i)=>instantiateTile(k,'test-'+i));b.queue=b.tiles.map(t=>t.id);
 const predicted=profileStep(session,{type:'combat',action:{type:'execute'}},{elapsedSeconds:1});
 const beats=choreographyPlan(b.actors,predicted.run.lastCombatEvents,predicted.run.battle.actors);
 assert(beats.some(x=>x.type==='technique'));
 const movingId=test.moving==='player'?'player':test.moving==='enemy'?e.id:null;
 const save=encodeSave({profile:session.profile,story:newStory(),session,elapsedMs:1000,history:[],freshVictory:false});
 await page.addInitScript(({key,save})=>localStorage.setItem(key,save),{key:SAVE_KEY,save});
 await page.goto('http://127.0.0.1:8765/');
 await page.locator('.field').waitFor();await page.evaluate(()=>document.fonts.ready);
 const result=await page.evaluate(async({movingId,enemyId})=>{
 const game=document.querySelector('#game'),field=game.querySelector('.field'),frames=[];
 const actor=id=>[...field.querySelectorAll('[data-actor]')].find(a=>a.dataset.actor===id)?.querySelector('button[data-info]');
 const rect=el=>{const r=el?.getBoundingClientRect();return r?[r.x,r.y,r.width,r.height]:null};
 const base={field:rect(field),commands:rect(game.querySelector('.commands')),dock:rect(game.querySelector('.dock')),moving:rect(actor(movingId))};
 const start=performance.now();game.querySelector('[data-action="execute"]').click();
 while(performance.now()-start<2200){
  const layer=field.querySelector('.choreo-layer');
  const visible=el=>Number(getComputedStyle(el).opacity)>.15;
  frames.push({ms:Math.round(performance.now()-start),connected:field.isConnected,layer:!!layer,inert:game.inert,moving:rect(actor(movingId)),field:rect(field),commands:rect(game.querySelector('.commands')),dock:rect(game.querySelector('.dock')),bubbles:[...field.querySelectorAll('.choreo-callout')].filter(visible).map(el=>({text:el.textContent,rect:rect(el),writing:getComputedStyle(el).writingMode})),effects:[...field.querySelectorAll('.choreo-layer>span:not(.choreo-callout)')].filter(visible).map(el=>({type:el.className,rect:rect(el)}))});
  if(!field.isConnected&&!game.inert)break;
  await new Promise(requestAnimationFrame);
 }
 return {base,frames,scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth};
 },{movingId,enemyId:e.id});
 const live=result.frames.filter(f=>f.connected&&f.layer);
 const names=[...new Set(live.flatMap(f=>f.bubbles.map(b=>b.text)))];
 const effects=[...new Set(live.flatMap(f=>f.effects.map(e=>e.type)))];
 const uniqueX=new Set(live.filter(f=>f.moving).map(f=>Math.round(f.moving[0])));
 const rise=movingId?Math.max(0,...live.filter(f=>f.moving).map(f=>result.base.moving[1]-f.moving[1])):0;
 const report={test:test.name,viewport,names,effects,uniqueX:uniqueX.size,frames:result.frames.length,errors,beats,result};
 await writeFile('test-results/choreo-'+test.name+'-'+viewport.width+'.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify({test:test.name,viewport,names,effects,uniqueX:uniqueX.size,frames:result.frames.length,errors}));
 assert(live.length>2,'animation frames');
 for(const k of test.tiles)assert(names.includes(chineseTechniques[k]),'missing callout '+k);
 assert(live.flatMap(f=>f.bubbles).every(b=>b.writing==='vertical-rl'),'vertical writing');
 if(test.fx)assert(effects.some(e=>e.split(' ').includes('choreo-'+test.fx)),'missing effect');
 if(movingId)assert(uniqueX.size>=4,'sprite did not travel continuously');
 for(const f of live)for(const k of ['field','commands','dock'])assert(f[k].every((v,i)=>Math.abs(v-result.base[k][i])<=1),'layout shift '+k);
 assert(result.scrollWidth<=result.viewport+1,'horizontal overflow');
 assert.equal(errors.length,0);
 assert(live.every(f=>f.inert),'input unlocked during choreography');
 assert(result.frames.at(-1).ms<1800,'animation exceeded responsiveness budget');
 const has=(f,k)=>f.effects.some(e=>e.type.split(' ').includes(k));
 if(test.name==='dash'){assert(live.some(f=>has(f,'choreo-afterimage')),'missing lightness afterimage');assert(rise>12,'qinggong must leave the ground');assert(Math.abs(live.at(-1).moving[1]-result.base.moving[1])<3,'qinggong must land before render');}
 if(['sword-qi','dragon-power'].includes(test.name)){const prep=live.find(f=>has(f,'choreo-powerup'));const release=live.find(f=>has(f,'choreo-qi'));assert(prep&&release&&prep.ms<release.ms,'major technique needs visible preparation before release');}
 if(['pull','qi','dragon-power'].includes(test.name))assert(rise<3,'forced displacement must remain grounded');
 if(test.name==='qi')assert(live.some(f=>has(f,'qi-palm')),'missing distinct palm effect');
 if(test.name==='flying-sword')assert(live.some(f=>has(f,'choreo-flying-sword')),'missing sword projectile');
 if(test.name==='sword-qi')assert(live.some(f=>has(f,'qi-sword')),'missing sword qi');
 if(['arrow','pull','combo','flying-sword','sword-qi'].includes(test.name)){
  const first=live.find(f=>has(f,'choreo-impact'));
  assert(first,'missing synchronized impact');
  assert(live.some(f=>f.ms<=first.ms&&f.effects.some(e=>/choreo-projectile|choreo-chain|choreo-qi/.test(e.type))),'impact occurred before attack visual');
  assert(!result.frames.some(f=>!f.connected&&has(f,'choreo-impact')),'impact persisted after scene replacement');
 }
 if(test.name==='pull'){
  const moving=live.filter(f=>f.moving&&Math.abs(f.moving[0]-result.base.moving[0])>2);
  assert(moving.some(f=>has(f,'choreo-chain')),'chain disappeared before enemy moved');
 }

 // Recreate the turn and capture an animation frame for visual review.
 await page.reload();await page.locator('.field').waitFor();await page.evaluate(()=>document.fonts.ready);
 await page.locator('[data-action="execute"]').click();await page.waitForTimeout(100);
 await page.screenshot({path:'test-results/choreo-'+test.name+'-'+viewport.width+'.png'});
 }catch(err){failures++;console.error(test.name,viewport.width,String(err));await page.screenshot({path:'test-results/choreo-failed-'+test.name+'-'+viewport.width+'.png'}).catch(()=>{});}
 finally{await page.close();}
}
}finally{await browser.close();}
assert.equal(failures,0,'browser animation scenarios failed');
