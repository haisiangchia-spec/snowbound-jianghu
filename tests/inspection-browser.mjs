import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {beginRun,newProfile} from '../engine/profile.mjs';
import {config} from '../ui/campaign-config.mjs';
import {newStory} from '../ui/story.mjs';
import {encodeSave,SAVE_KEY} from '../ui/save.mjs';
import {skillNames} from '../engine/skills.mjs';
import {skillDescriptions,movementTip} from '../ui/inspection.mjs';
import {displayName} from '../ui/reskin.mjs';
import {heroes} from '../engine/characters.mjs';
import {openShop} from '../engine/shops.mjs';
assert.deepEqual(Object.keys(skillDescriptions).sort(),[...skillNames].sort());
function fixture(hero){
 const profile=newProfile();if(!profile.heroes.includes(hero))profile.heroes.push(hero);
 const session=beginRun(profile,{hero,day:1,seed:42,config}),b=session.run.battle,p=b.actors[0],e=b.actors.find(a=>a.side==='enemy');
 p.position=2;p.facing=1;p.specialRemaining=0;e.position=3;e.heavy=false;e.airborne=false;e.offstage=false;e.hp=10;b.actors=[p,e];b.turn=1;
 return session;
}
for(const h of Object.keys(heroes)){
 const b=fixture(h).run.battle,p=b.actors[0];
 assert(movementTip(b,1).includes(displayName('innate',h)));
 assert(movementTip(b,-1).includes('backward'));
 p.specialRemaining=1;assert(movementTip(b,1).includes('Recovering'));
}
const browser=await chromium.launch({headless:true});
await mkdir('test-results',{recursive:true});
async function open(session,viewport,hasTouch){
 const page=await browser.newPage({viewport,hasTouch});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const save=encodeSave({profile:session.profile,story:newStory(),session,elapsedMs:1000,history:[],freshVictory:false});
 await page.addInitScript(({key,save})=>localStorage.setItem(key,save),{key:SAVE_KEY,save});
 await page.goto('http://127.0.0.1:8765/');await page.locator('#game .commands, #game .campaign-card').first().waitFor();return {page,errors};
}
async function press(page,loc){
 const before=await page.evaluate(()=>document.querySelector('#game').innerHTML);
 await loc.dispatchEvent('pointerdown',{pointerType:'touch',pointerId:25,isPrimary:true,clientX:1,clientY:1});
 await page.locator('#touch-inspect').waitFor({state:'visible'});
 await loc.dispatchEvent('pointerup',{pointerType:'touch',pointerId:25,isPrimary:true});
 await loc.dispatchEvent('click');
 assert.equal(await page.evaluate(()=>document.querySelector('#game').innerHTML),before,'long press must not perform action');
 const tip=await page.locator('#touch-inspect-text,.touch-inspect-text').innerText();
 await page.locator('#touch-inspect button').click();return tip;
}
try{
 // Enemy stance follows the current telegraph, not the fact that an action is planned.
 for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
  const attack={type:'attack',target:'front_1',mechanic:'damage',ability:'sword',damage:1};
  for(const [intent,expected] of [[{type:'prepare',next:attack},'idle'],[attack,'ready'],[{type:'sequence',actions:[attack,attack]},'ready'],[{type:'move',direction:-1},'idle'],[{type:'wait'},'idle']]){
   const session=fixture('wanderer'),e=session.run.battle.actors[1];e.intent=intent;e.kind='ashigaru';e.facing=-1;
   const {page,errors}=await open(session,viewport,viewport.width===390);
   const img=page.locator('[data-actor="'+e.id+'"] .sprite:not(.choreo-pose)');
   assert.equal(await img.getAttribute('data-pose'),expected,JSON.stringify(intent));
   assert((await img.evaluate(el=>el.decode().then(()=>el.naturalWidth)))>0);
   assert.equal(await page.locator('[data-actor="'+e.id+'"]').getAttribute('data-preparing'),expected==='ready'?'enemy':'none');
   assert.deepEqual(errors,[]);await page.close();
  }
  const session=fixture('wanderer'),e=session.run.battle.actors[1];e.kind='ashigaru';e.ai=true;e.facing=-1;e.intent={type:'prepare',next:attack};delete e.pending;
  const {page,errors}=await open(session,viewport,viewport.width===390);
  const img=page.locator('[data-actor="'+e.id+'"] .sprite:not(.choreo-pose)');
  assert.equal(await img.getAttribute('data-pose'),'idle','planning');
  await page.locator('[data-action="wait"]').click();
  await page.locator('[data-actor="'+e.id+'"] .sprite[data-pose="ready"]:not(.choreo-pose)').waitFor();
  assert.equal(await img.getAttribute('data-pose'),'ready','attack revealed after planning');
  // Capture synchronously inside the page: Playwright's next polling cycle can miss transient overlays.
  const actual=await page.evaluate(async({id,key})=>{
   const warnings=[],warn=console.warn;console.warn=(...args)=>{warnings.push(args.map(String).join(' '));warn(...args);};
   try{
    document.querySelector('[data-action="wait"]').click();
    // Combat choreography may be installed on the next microtask/render turn.
    // Observe the transient pose without relying on a single synchronous DOM sample.
    let overlay=null;
    for(let attempt=0;attempt<30;attempt++){
      overlay=document.querySelector('[data-actor="'+id+'"] .choreo-pose[data-pose="attack"]');
      if(overlay)break;
      await new Promise(resolve=>setTimeout(resolve,10));
    }
    const saved=JSON.parse(localStorage.getItem(key));
    const events=saved?.session?.run?.lastCombatEvents??[];
    const loaded=overlay?await overlay.decode().then(()=>overlay.naturalWidth>0).catch(()=>false):false;
    let visible=false,aligned=false,source=overlay?.src??null;
    if(loaded){
      const original=overlay.parentElement.querySelector('.sprite:not(.choreo-pose)');
      for(let attempt=0;attempt<45&&overlay.isConnected;attempt++){
        const a=overlay.getBoundingClientRect(),b=original.getBoundingClientRect();
        if(Number(getComputedStyle(overlay).opacity)>.85&&Number(getComputedStyle(original).opacity)<.15){
          visible=true;aligned=Math.abs(a.x-b.x)<2&&Math.abs(a.y-b.y)<2&&Math.abs(a.width-b.width)<2&&Math.abs(a.height-b.height)<2;break;
        }
        await new Promise(resolve=>requestAnimationFrame(resolve));
      }
    }
    return {loaded,visible,aligned,source,events,warnings,message:document.querySelector('#message').textContent};
   }finally{console.warn=warn;}
  },{id:e.id,key:SAVE_KEY});
  assert(actual.events.some(x=>x.type==='technique_start'&&x.id===e.id),'attack did not execute: '+JSON.stringify(actual));
  assert(actual.loaded&&actual.visible,'actual attack pose was not visibly rendered: '+JSON.stringify(actual));
  assert(actual.source?.endsWith('/sabre-officer-attack.png'),'incorrect attack artwork: '+JSON.stringify(actual));
  assert(actual.aligned,'attack pose shifted from sprite bounds: '+JSON.stringify(actual));
  await page.screenshot({path:'test-results/enemy-attack-'+viewport.width+'.png'});
  await page.locator('.choreo-layer').waitFor({state:'detached'});
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Enemy intent stance regression passed: planning, attack, attack sequences, movement, wait, and actual attack on desktop/mobile.');
 for(const hero of Object.keys(heroes)){
  const {page,errors}=await open(fixture(hero),{width:390,height:844},true);
  for(const d of [-1,1]){
   const x=page.locator('[data-action="move"][data-direction="'+d+'"]');
   assert((await press(page,x)).includes(displayName('innate',hero)));
  }
  assert((await press(page,page.locator('[data-action="execute"]'))).includes('Prepare at least one'));
  assert((await press(page,page.locator('[data-action="turn"]'))).includes('Reverse facing'));
  assert((await press(page,page.locator('[data-action="wait"]'))).includes('Wait in place'));
  assert.deepEqual(errors,[]);await page.close();
 }
 const session=fixture('wanderer'),r=session.run,b=r.battle;
 b.outcome='cleared';b.queue=[];b.coins=10;b.inventory=['Edamame Brew','Kami Brew','Lucky Die'];
 r.phase='shop';r.destination='Whispering Caves';r.battle=openShop(b,{kind:'astronomer',seed:42,policy:{unlockedSkills:['Healthy'],skillCaps:{Healthy:1},saleChance:0,giftChance:0},expansions:{consumable:true}});
 r.battle.shop.offers=skillNames.map((name,i)=>({name,level:1,price:i===0?5:15,sold:false}));
 // All offers injected into one test fixture to exercise every description, including unaffordable ones.
 const {page,errors}=await open(session,{width:1280,height:900},false);
 for(const [i,name] of skillNames.entries()){
  const loc=page.locator('[data-campaign="'+i+'"]');await loc.hover();
  assert((await page.locator('#detail').innerText()).includes(skillDescriptions[name]),name);
  assert.equal(await loc.getAttribute('aria-disabled'),String(i!==0));
 }
 assert((await press(page,page.locator('[data-campaign="0"]'))).includes(skillDescriptions[skillNames[0]]));
 assert((await press(page,page.locator('[data-campaign="1"]'))).includes('Insufficient coins'));
 assert.deepEqual(errors,[]);await page.close();
 console.log('Inspection regression passed: five heroes, 10 movement directions, 36 merchant skills, disabled offers and long-press click suppression.');
}finally{await browser.close();}
