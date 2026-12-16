import assert from 'node:assert/strict';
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
