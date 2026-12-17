import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {beginRun,newProfile,profileStep} from '../engine/profile.mjs';
import {config} from '../ui/campaign-config.mjs';
import {newStory} from '../ui/story.mjs';
import {encodeSave,SAVE_KEY} from '../ui/save.mjs';
import {choreographyPlan} from '../ui/battle-choreography.mjs';

const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}: {})});
try{
 for(const viewport of [{width:1280,height:900},{width:390,height:844}])for(const side of ['player','enemy'])for(const direction of [1,-1]){
  const hero=direction===1?'wanderer':'ronin',profile=newProfile();
  if(!profile.heroes.includes(hero))profile.heroes.push(hero);
  const session=beginRun(profile,{hero,day:1,seed:42,config});
  const b=session.run.battle,p=b.actors[0],e=b.actors.find(a=>a.side==='enemy');
  b.actors=[p,e];p.position=1;p.facing=side==='player'?direction:1;e.position=3;e.facing=side==='enemy'?direction:-1;e.hp=20;e.initialHp=20;e.heavy=false;e.airborne=false;e.offstage=false;b.turn=1;b.queue=[];
  e.kind='spike_charger'; // Includes the existing 7% stature calibration.
  e.intent=side==='enemy'?{type:'turn'}:{type:'move',direction:-1};
  const target=side==='player'?p:e,action=side==='player'?'turn':'wait';
  const expected=direction===1?'Facing left':'Facing right',nextLeft=direction===1;
  const predicted=profileStep(session,{type:'combat',action:{type:action}},{elapsedSeconds:1});
  const beats=choreographyPlan(b.actors,predicted.run.lastCombatEvents,predicted.run.battle.actors);
  assert(beats.some(x=>x.type==='turn'&&x.id===target.id),'fixture did not turn');
  const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   const save=encodeSave({profile:session.profile,story:newStory(),session,elapsedMs:1000,history:[],freshVictory:false});
   await page.addInitScript(({key,save})=>localStorage.setItem(key,save),{key:SAVE_KEY,save});
   await page.goto(process.env.TEST_URL??'http://127.0.0.1:8765/');
   await page.locator('.field').waitFor();
   const result=await page.evaluate(async({targetId,enemyId,action})=>{
    await document.fonts.ready;
    const field=document.querySelector('.field'),game=document.querySelector('#game');
    const actor=id=>[...field.querySelectorAll('[data-actor]')].find(a=>a.dataset.actor===id)?.querySelector(':scope > button[data-info]');
    const target=actor(targetId),original=target.querySelector('.sprite:not(.choreo-pose)');
    await original.decode();
    const front=new Image();front.src=original.src.replace(/-(idle|ready|attack|air)\.png$/,'-front.png');await front.decode();
    const rect=el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height,r.bottom];};
    const base={sprite:rect(original),enemy:rect(actor(enemyId)),field:rect(field)};
    const frames=[],start=performance.now();
    game.querySelector('[data-action="'+action+'"]').click();
    while(performance.now()-start<2000&&field.isConnected){
     const overlay=target.querySelector('.choreo-pose[data-transition="turn"]');
     frames.push({ms:performance.now()-start,sprite:rect(original),enemy:rect(actor(enemyId)),field:rect(field),opacity:Number(getComputedStyle(original).opacity),left:original.classList.contains('left'),facing:target.querySelector('.facing-indicator').getAttribute('aria-label'),front:overlay?{src:overlay.src,rect:rect(overlay),opacity:Number(getComputedStyle(overlay).opacity),left:overlay.classList.contains('left'),loaded:overlay.complete&&overlay.naturalWidth>0}:null});
     await new Promise(requestAnimationFrame);
    }
    return {base,frames};
   },{targetId:target.id,enemyId:e.id,action});
   const {base,frames}=result,visible=frames.filter(f=>f.front?.opacity>.85&&f.opacity<.15);
   assert(visible.length>=1,'front pose never visibly replaced side sprite');
   for(const f of visible){
    assert(f.front.loaded&&f.front.src.endsWith('-front.png'),'incorrect or unloaded front sprite');
    assert(!f.front.left,'front pose was mirrored');
    assert(Math.abs(f.front.rect[2]-base.sprite[2])<=2,'front width changed');
    assert(Math.abs(f.front.rect[4]-base.sprite[4])<=2,'front ground line drifted');
   }
   assert(frames.every(f=>Math.abs(f.sprite[2]-base.sprite[2])<=2),'side sprite was horizontally squashed');
   const turned=frames.find(f=>f.facing===expected&&f.left===nextLeft);
   assert(turned,'facing did not update during choreography');
   if(side==='player'){const moved=frames.find(f=>Math.abs(f.enemy[0]-base.enemy[0])>2);assert(moved&&turned.ms<moved.ms,'enemy walked before facing transition completed');}
   assert(frames.every(f=>f.field.every((v,i)=>Math.abs(v-base.field[i])<=1)),'field geometry changed');
   await page.locator('.choreo-layer').waitFor({state:'detached'});
   assert.equal(await page.locator('[data-actor="'+target.id+'"] .facing-indicator').getAttribute('aria-label'),expected);
   assert.deepEqual(errors,[]);
   console.log(JSON.stringify({side,direction,viewport:viewport.width,frontFrames:visible.length,turnAt:Math.round(turned.ms),status:'pass'}));
  }finally{await page.close();}
 }
}finally{await browser.close();}
