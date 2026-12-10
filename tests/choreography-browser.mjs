import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {inflateSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {posePixels} from '../ui/pose-data.mjs';
const assetHashes={wanderer:'def331916d0cfd25359e28705d77c9715509b9b9678360f6149ea78722c26405',ronin:'3ee59741f2c6936618d75c81564cfe271e909c5414b093480f9009805f0198f5',shadow:'a3f481279fcd7db06c7eec3df8c4cdc24556dd7c6626260b642938277ec6b2d7',jujitsuka:'0b03eec6112f763525347f6901109267d5adc05877554b3d2c89ce4fff3c36a1',chain_master:'b27b2b3d11b10debdf1be54d40c9998cdbddf71c72362dbe1287644319f48506'};
for(const [hero,encoded] of Object.entries(posePixels)){const bytes=inflateSync(Buffer.from(encoded,'base64'));assert.equal(bytes.length,15360);assert.equal(createHash('sha256').update(bytes).digest('hex'),assetHashes[hero],hero+' pose integrity');}
console.log('Pose asset integrity: 20 frames verified');
import {mkdir,writeFile} from 'node:fs/promises';
import {beginRun,newProfile,profileStep} from '../engine/profile.mjs';
import {config} from '../ui/campaign-config.mjs';
import {newStory} from '../ui/story.mjs';
import {instantiateTile} from '../engine/tiles.mjs';
import {encodeSave,SAVE_KEY} from '../ui/save.mjs';
import {exchangeStyle,choreographyPlan} from '../ui/battle-choreography.mjs';
import {techniqueName} from '../ui/reskin.mjs';
const cases=[
 {name:'dash',tiles:['dash'],target:4,fx:null,moving:'player'},
 {name:'innate-swap-friendly-fire',tiles:[],start:2,target:3,action:'move',friendlyFire:true},
 {name:'smoke-swap-friendly-fire',hero:'ronin',tiles:['smoke_bomb'],start:2,target:3,friendlyFire:true},
 {name:'hit-before-enemy-walk',tiles:['katana'],start:1,target:2,enemyIntent:{type:'move',direction:1},hitThenWalk:true},
 {name:'turn-before-enemy-move',tiles:[],start:1,target:4,action:'turn',enemyIntent:{type:'move',direction:-1},turnCheck:true},
 {name:'turn-back-before-enemy-move',tiles:[],start:1,target:4,facing:-1,action:'turn',enemyIntent:{type:'move',direction:-1},turnCheck:true},
 {name:'smoke-swap',hero:'ronin',tiles:['smoke_bomb'],target:3,moving:'player',swap:true},
 {name:'back-smoke-swap',hero:'ronin',tiles:['back_smoke_bomb'],start:4,target:1,moving:'player',swap:true},
 {name:'mirror-swap',hero:'shadow',tiles:['mirror'],target:4,moving:'player',swap:true},
 {name:'arrow',tiles:['arrow'],target:4,fx:'projectile'},
 {name:'pull',tiles:['grappling_hook'],target:4,fx:'chain',moving:'enemy'},
 {name:'qi',tiles:['ki_push'],target:3,fx:'qi',moving:'enemy'},
 {name:'combo',tiles:['arrow','grappling_hook'],target:4,fx:'chain',moving:'enemy'},
 {name:'flying-sword',hero:'chain_master',tiles:['meteor_hammer'],target:3,fx:'flying-sword',pose:'ready'},
 {name:'sword-qi',tiles:['lightning'],target:4,fx:'heaven-gate'},
 {name:'dragon-power',hero:'jujitsuka',tiles:['dragon_punch'],target:1,fx:'qi',moving:'enemy',pose:'attack'},
 {name:'spear-pose',hero:'ronin',tiles:['spear'],target:2,fx:'spear-thrust',pose:'attack',coverage:[1,2],damageCells:[2]},
 {name:'spear-empty',hero:'ronin',tiles:['spear'],target:4,fx:'spear-thrust',pose:'attack',coverage:[1,2],damageCells:[]},
 {name:'swirl-mixed',hero:'shadow',tiles:['swirl'],start:2,target:1,fx:'twin-edge',pose:'attack',coverage:[1,3],damageCells:[1]},
 {name:'swirl-empty',hero:'shadow',tiles:['swirl'],start:2,target:4,fx:'twin-edge',pose:'attack',coverage:[1,3],damageCells:[]},
 {name:'twin-blade-pose',hero:'shadow',tiles:['swirl'],target:1,fx:'twin-edge',pose:'attack'}
];
await mkdir('test-results',{recursive:true});
const browser=await chromium.launch({headless:true});
let failures=0;
try{
for(const viewport of [{width:1280,height:900},{width:390,height:844}])for(const test of cases){
 const page=await browser.newPage({viewport});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('Combat choreography'))errors.push(m.text())});
 try{
 const profile=newProfile(),hero=test.hero??'wanderer';if(!profile.heroes.includes(hero))profile.heroes.push(hero);
 const session=beginRun(profile,{hero,day:1,seed:42,config});
 const b=session.run.battle,p=b.actors[0],e=b.actors.find(a=>a.side==='enemy');
 assert(b.cells>=5&&e);
 b.actors=[p,e];p.position=test.start??0;p.facing=test.facing??1;e.position=test.target;e.hp=20;e.initialHp=20;e.intent=test.enemyIntent??{type:'wait'};e.heavy=false;e.airborne=false;e.offstage=false;b.turn=1;
 if(test.friendlyFire){e.shield=0;e.status={};e.intent={type:'move',direction:-1};p.specialRemaining=0;const attacker={...structuredClone(e),id:'test-attacker',position:1,facing:1,shield:0,intent:{type:'attack',ability:'sword',mechanic:'damage',target:'front_1',damage:2}};b.actors=[p,attacker,e];}
 if(test.hitThenWalk){e.shield=0;e.status={};}
 b.tiles=test.tiles.map((k,i)=>instantiateTile(k,'test-'+i));b.queue=b.tiles.map(t=>t.id);
 const action=test.action??'execute';const input=action==='move'?{type:'move',direction:1}:{type:action};const predicted=profileStep(session,{type:'combat',action:input},{elapsedSeconds:1});
 const beats=choreographyPlan(b.actors,predicted.run.lastCombatEvents,predicted.run.battle.actors);
 if(test.friendlyFire){const events=predicted.run.lastCombatEvents,sw=events.findIndex(x=>x.type==='swap'),hit=events.findIndex(x=>x.type==='damage'&&x.source==='test-attacker'&&x.target===e.id);assert(sw>=0&&hit>sw,'friendly fire must resolve after swap: '+JSON.stringify(events));assert.equal(events[hit].amount,2);assert.equal(predicted.run.battle.actors.find(a=>a.id===e.id).hp,20-2-(test.tiles.length?1:0));assert.equal(predicted.run.battle.actors.find(a=>a.id==='player').hp,p.hp);console.log(JSON.stringify({friendlyFireEngine:test.name,hpBefore:e.hp,hpAfter:predicted.run.battle.actors.find(a=>a.id===e.id).hp,events}));}
 if(test.turnCheck){assert.equal(beats[0].type,'turn');assert(beats.some(x=>x.type==='move'&&x.id===e.id));}else assert(beats.some(x=>x.type==='technique'));
 const movingId=test.moving==='player'?'player':test.moving==='enemy'?e.id:null;
 const save=encodeSave({profile:session.profile,story:newStory(),session,elapsedMs:1000,history:[],freshVictory:false});
 await page.addInitScript(({key,save})=>localStorage.setItem(key,save),{key:SAVE_KEY,save});
 await page.goto('http://127.0.0.1:8765/');
 await page.locator('.field').waitFor();await page.evaluate(()=>document.fonts.ready);
 assert.equal(await page.locator('[data-actor="player"] .sprite').getAttribute('data-pose'),test.tiles.length?'ready':'idle','initial art must be loaded');
 const readySize=await page.locator('[data-actor="player"] .sprite').evaluate(el=>[el.offsetWidth,el.offsetHeight]);
 const result=await page.evaluate(async({movingId,enemyId,action})=>{
 const game=document.querySelector('#game'),field=game.querySelector('.field'),frames=[];
 const wrapper=id=>[...field.querySelectorAll('.actor[data-actor]')].find(a=>a.dataset.actor===id);
 const actor=id=>wrapper(id)?.querySelector('button[data-info]');
 const planning=id=>wrapper(id)?.querySelector('.queued,.intent');
 const rect=el=>{const r=el?.getBoundingClientRect();return r?[r.x,r.y,r.width,r.height]:null};
 const base={field:rect(field),commands:rect(game.querySelector('.commands')),dock:rect(game.querySelector('.dock')),moving:rect(actor(movingId)),planning:rect(planning(movingId)),player:rect(actor('player')),enemy:rect(actor(enemyId)),playerPlan:rect(planning('player')),enemyPlan:rect(planning(enemyId)),playerSprite:rect(actor('player')?.querySelector('.sprite')),enemySprite:rect(actor(enemyId)?.querySelector('.sprite'))};
 const start=performance.now();const control=action==='move'?game.querySelector('[data-action="move"][data-direction="1"], [data-action="right"], [data-action="move-right"]'):game.querySelector('[data-action="'+action+'"]');if(!control)throw Error('missing action control: '+action);control.click();
 while(performance.now()-start<2200){
  const layer=field.querySelector('.choreo-layer');
  const visible=el=>Number(getComputedStyle(el).opacity)>.15;
  frames.push({facing:actor('player')?.querySelector('.facing-indicator')?.getAttribute('aria-label'),left:actor('player')?.querySelector('.sprite')?.classList.contains('left'),ms:Math.round(performance.now()-start),connected:field.isConnected,layer:!!layer,inert:game.inert,moving:rect(actor(movingId)),planning:rect(planning(movingId)),player:rect(actor('player')),enemy:rect(actor(enemyId)),playerPlan:rect(planning('player')),enemyPlan:rect(planning(enemyId)),playerSprite:rect(actor('player')?.querySelector('.sprite')),enemySprite:rect(actor(enemyId)?.querySelector('.sprite')),field:rect(field),commands:rect(game.querySelector('.commands')),dock:rect(game.querySelector('.dock')),bubbles:[...field.querySelectorAll('.choreo-callout')].filter(visible).map(el=>({text:el.textContent,rect:rect(el),writing:getComputedStyle(el).writingMode,actorId:el.dataset.actorId,facing:el.dataset.facing})),poses:[...field.querySelectorAll('[data-actor="player"] .choreo-pose')].filter(visible).map(el=>({name:el.dataset.pose,loaded:el.complete&&el.naturalWidth>0,size:[el.offsetWidth,el.offsetHeight]})),effects:[...field.querySelectorAll('.choreo-layer>span:not(.choreo-callout)')].filter(visible).map(el=>({type:el.className,rect:rect(el),cell:el.dataset.cell===undefined?null:Number(el.dataset.cell),targetId:el.dataset.targetId??null,text:el.textContent}))});
  if(!field.isConnected&&!game.inert)break;
  await new Promise(requestAnimationFrame);
 }
 return {base,frames,scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth};
 },{movingId,enemyId:e.id,action});
 const live=result.frames.filter(f=>f.connected&&f.layer);
 const names=[...new Set(live.flatMap(f=>f.bubbles.map(b=>b.text)))];
 const effects=[...new Set(live.flatMap(f=>f.effects.map(e=>e.type)))];
 const uniqueX=new Set(live.filter(f=>f.moving).map(f=>Math.round(f.moving[0])));
 const rise=movingId?Math.max(0,...live.filter(f=>f.moving).map(f=>result.base.moving[1]-f.moving[1])):0;
 const poses=[...new Set(live.flatMap(f=>f.poses.map(p=>p.name)))];
 const report={test:test.name,viewport,names,effects,poses,uniqueX:uniqueX.size,rise,frames:result.frames.length,errors,beats,result};
 await writeFile('test-results/choreo-'+test.name+'-'+viewport.width+'.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify({test:test.name,viewport,names,effects,poses,uniqueX:uniqueX.size,rise,frames:result.frames.length,errors}));
 assert(live.length>2,'animation frames');
 if(test.turnCheck){const expected=(test.facing??1)>0?'Facing left':'Facing right';const turned=live.find(f=>f.facing===expected&&f.left===(expected==='Facing left'));const moved=live.find(f=>Math.abs(f.enemy[0]-result.base.enemy[0])>2);assert(turned&&moved&&turned.ms<moved.ms,'enemy moved before player visibly turned');assert(live.filter(f=>f.ms>=turned.ms).every(f=>f.facing===expected),'facing reverted during enemy movement');console.log(JSON.stringify({turnTest:test.name,viewport,turnedAt:turned.ms,enemyMovedAt:moved.ms}));}
 for(const k of test.tiles)assert(names.includes(techniqueName(k,test.hero??'wanderer','zh')),'missing callout '+k);
 assert(live.flatMap(f=>f.bubbles).every(b=>b.writing==='vertical-rl'),'vertical writing');
 if(predicted.run.lastCombatEvents.some(e=>e.type==='damage'&&e.amount>0))assert(effects.some(e=>e.includes('event-damage-ring')),'missing circular damage effect');
 if(test.fx)assert(effects.some(e=>e.split(' ').includes('choreo-'+test.fx)),'missing effect');
 if(movingId){assert(uniqueX.size>=4,'sprite did not travel continuously');assert(result.base.planning,'moving actor has no planning stack');for(const f of live){assert(f.planning&&f.moving);for(let i=0;i<2;i++)assert(Math.abs((f.planning[i]-result.base.planning[i])-(f.moving[i]-result.base.moving[i]))<=1,'planning and sprite translations diverged');}}
 for(const f of live)for(const k of ['field','commands','dock'])assert(f[k].every((v,i)=>Math.abs(v-result.base[k][i])<=1),'layout shift '+k);
 assert(result.scrollWidth<=result.viewport+1,'horizontal overflow');
 assert.equal(errors.length,0);
 for(const frame of live)for(const pose of frame.poses){assert(pose.loaded,'pose failed to decode');assert.deepEqual(pose.size,readySize,'pose slot dimensions changed');}
 if(test.pose)assert(poses.includes(test.pose),'missing character attack pose');
 if(test.name==='dash')assert(poses.includes('air'),'missing airborne artwork');
 if(['sword-qi','dragon-power'].includes(test.name))assert(poses.includes('front'),'missing front cultivation artwork');
 assert.equal(await page.locator('[data-actor="player"] .sprite').getAttribute('data-pose'),'idle','original idle pose must return');
 assert(live.every(f=>f.inert),'input unlocked during choreography');
 assert(result.frames.at(-1).ms<1800,'animation exceeded responsiveness budget');
 const has=(f,k)=>f.effects.some(e=>e.type.split(' ').includes(k));
 if(test.friendlyFire||test.hitThenWalk){const hits=live.filter(f=>f.effects.some(x=>x.type.includes('choreo-impact')&&x.targetId===e.id));assert(hits.length>2,'missing visible damage on enemy');const end=hits.at(-1),start=hits[0];assert(hits.every(f=>Math.abs(f.enemy[0]-start.enemy[0])<=2),'struck enemy moved while damage feedback remained visible');if(test.hitThenWalk)assert(live.some(f=>f.ms>end.ms&&Math.abs(f.enemy[0]-end.enemy[0])>2),'enemy did not move after damage');else assert(hits.some(f=>f.effects.some(x=>x.type.includes('choreo-impact')&&x.targetId===e.id&&x.cell===2&&x.text==='−2')),'friendly fire number missing on swapped square');console.log(JSON.stringify({hitBeforeMove:test.name,viewport,damageStart:start.ms,damageEnd:end.ms}));}
 if(test.swap){assert(rise<3,'grounded exchange lifted player off ground');assert(!poses.includes('air'),'grounded exchange used airborne pose');assert(live.some(f=>has(f,test.name==='mirror-swap'?'exchange-qi':'exchange-ground')),'missing contextual exchange cue');const base=result.base,delta=(base.enemy[0]+base.enemy[2]/2)-(base.player[0]+base.player[2]/2);assert(Math.abs(delta)>10);const progress=live.map(f=>({ms:f.ms,p:(f.player[0]-base.player[0])/delta,e:(base.enemy[0]-f.enemy[0])/delta}));assert(progress.some(f=>f.p>.2&&f.p<.8&&f.e>.2&&f.e<.8),'no simultaneous exchange frames');for(const f of progress)assert(Math.abs(f.p-f.e)<.035,'swap actors did not share progress: '+JSON.stringify(f));assert(progress.at(-1).p>.98&&progress.at(-1).e>.98,'swap did not land both actors before render: '+JSON.stringify({delta,last:progress.at(-1),base,final:live.at(-1)}));for(const f of live){for(const [body,plan] of [['player','playerPlan'],['enemy','enemyPlan']]){assert(f[plan]&&base[plan]);for(let i=0;i<2;i++)assert(Math.abs((f[body][i]-base[body][i])-(f[plan][i]-base[plan][i]))<=1,'swap planning drift');}for(const k of ['playerSprite','enemySprite'])if(f[k]&&base[k])assert(f[k][1]+f[k][3]<=base[k][1]+base[k][3]+2,'swap sprite dipped below initial footing');}console.log(JSON.stringify({swapTest:test.name,viewport,maxProgressDrift:Math.max(...progress.map(f=>Math.abs(f.p-f.e))),midpointFrames:progress.filter(f=>f.p>.2&&f.p<.8).length}));}
 if(test.coverage){const area=[...new Set(live.flatMap(f=>f.effects.filter(e=>e.type.includes('event-technique-area')).map(e=>e.cell)))].sort((a,b)=>a-b);const damage=[...new Set(live.flatMap(f=>f.effects.filter(e=>e.type.includes('choreo-impact')).map(e=>e.cell)))].sort((a,b)=>a-b);assert.deepEqual(area,test.coverage,'incorrect technique footprint');assert.deepEqual(damage,test.damageCells,'damage label on wrong square');const active=live.filter(f=>has(f,'event-technique-area'));assert(active.at(-1).ms-active[0].ms>=250,'coverage too brief');assert(active.filter(f=>f.bubbles.length).length/active.length>=.8,'callout did not persist through effect');if(damage.length){const hits=live.filter(f=>has(f,'choreo-impact'));assert(hits.at(-1).ms-hits[0].ms>=250,'damage feedback too brief');assert(hits.filter(f=>has(f,'event-technique-area')&&f.bubbles.length).length/hits.length>=.8,'damage, footprint and dialogue not synchronized');}console.log(JSON.stringify({coverageTest:test.name,viewport,area,damage,visibleMs:active.at(-1).ms-active[0].ms}));}
 if(test.name==='dash'){assert(live.some(f=>has(f,'choreo-afterimage')),'missing lightness afterimage');assert(rise>12,'qinggong must leave the ground');assert(Math.abs(live.at(-1).moving[1]-result.base.moving[1])<3,'qinggong must land before render');}
 if(['sword-qi','dragon-power'].includes(test.name)){const prep=live.find(f=>has(f,'choreo-powerup'));const release=live.find(f=>has(f,test.name==='sword-qi'?'choreo-heaven-gate':'choreo-qi'));assert(prep&&release&&prep.ms<release.ms,'major technique needs visible preparation before release');}
 if(['pull','qi','dragon-power'].includes(test.name))assert(rise<3,'forced displacement must remain grounded');
 if(test.name==='qi')assert(live.some(f=>has(f,'qi-palm')),'missing distinct palm effect');
 if(test.name==='flying-sword')assert(live.some(f=>has(f,'choreo-flying-sword')),'missing sword projectile');
 if(test.name==='sword-qi')assert(live.some(f=>has(f,'choreo-heaven-gate')),'missing sword qi');
 if(['arrow','pull','combo','flying-sword','sword-qi'].includes(test.name)){
  const first=live.find(f=>has(f,'choreo-impact'));
  assert(first,'missing synchronized impact');
  assert(live.some(f=>f.ms<=first.ms&&f.effects.some(e=>/choreo-projectile|choreo-chain|choreo-qi|choreo-heaven-gate/.test(e.type))),'impact occurred before attack visual');
  assert(!result.frames.some(f=>!f.connected&&has(f,'choreo-impact')),'impact persisted after scene replacement');
 }
 if(test.name==='pull'){
  const moving=live.filter(f=>f.moving&&Math.abs(f.moving[0]-result.base.moving[0])>2);
  assert(moving.some(f=>has(f,'choreo-chain')),'chain disappeared before enemy moved');
 }

 // Recreate the turn and capture an animation frame for visual review.
 await page.reload();await page.locator('.field').waitFor();await page.evaluate(()=>document.fonts.ready);
 await page.locator(action==='move'?'[data-action="move"][data-direction="1"], [data-action="right"], [data-action="move-right"]':'[data-action="'+action+'"]').click();await page.waitForTimeout(100);
 await page.screenshot({path:'test-results/choreo-'+test.name+'-'+viewport.width+'.png'});
 }catch(err){failures++;console.error(test.name,viewport.width,String(err));await page.screenshot({path:'test-results/choreo-failed-'+test.name+'-'+viewport.width+'.png'}).catch(()=>{});}
 finally{await page.close();}
}
}finally{await browser.close();}
assert.equal(failures,0,'browser animation scenarios failed');

assert.equal(exchangeStyle('ronin','smoke_bomb','smoke'),'grounded');
assert.equal(exchangeStyle('ronin','back_smoke_bomb','smoke'),'grounded');
assert.equal(exchangeStyle('wanderer','innate:wanderer'),'grounded');
assert.equal(exchangeStyle('shadow','mirror','teleport'),'transposition');
assert.equal(exchangeStyle('shadow','innate:shadow'),'qinggong');
assert.equal(exchangeStyle('jujitsuka','swap_toss','swap_toss'),'throw');
assert.equal(exchangeStyle('chain_master','innate:chain_master'),'transposition');
