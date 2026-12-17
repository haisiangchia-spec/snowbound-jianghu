import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {beginRun,newProfile,profileStep} from '../engine/profile.mjs';
import {openShop,servicePrice} from '../engine/shops.mjs';
import {openReward} from '../engine/rewards.mjs';
import {config} from '../ui/campaign-config.mjs';
import {newStory} from '../ui/story.mjs';
import {techniqueName} from '../ui/reskin.mjs';
import {encodeSave,SAVE_KEY} from '../ui/save.mjs';

function fixture(source,service){
 const session=beginRun(newProfile(),{hero:'wanderer',day:1,seed:42,config}),r=session.run,b=r.battle;
 b.outcome='cleared';b.queue=[];b.coins=30;b.tiles[0].usedSlots=1;b.tiles[0].damage++;
 if(source==='shop'){
  r.phase='shop';r.destination='Whispering Caves';
  r.battle=openShop(b,{kind:'warring',seed:42,policy:{...r.config.shop,giftChance:0},service});
 }else{
  r.phase='reward';r.battle=openReward(b,{type:'upgrade',region:r.region,seed:42,policy:r.config.reward});
  r.battle.reward.options=[service];r.battle.reward.seen=[service];
 }
 return session;
}
await mkdir('test-results',{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 for(const viewport of [{width:1280,height:900},{width:390,height:844}])for(const source of ['shop','reward'])for(const service of ['warrior_gamble','sacrifice']){
  const replacing=service==='warrior_gamble',verb=replacing?'Replace':'Sell';
  const s=fixture(source,service),b=s.run.battle,old=b.tiles[0],oldName=techniqueName(old.kind,s.run.hero);
  const action=source==='shop'?{type:'buyService',arg:old.id}:{type:'choose',options:{option:service,tileId:old.id}};
  const expected=profileStep(s,action,{elapsedSeconds:1}).run.battle,after=expected.tiles.find(t=>t.id===old.id);
  if(replacing)assert.notEqual(old.kind,after.kind);else assert.equal(after,undefined);
  const newName=replacing?techniqueName(after.kind,s.run.hero):'sold',page=await browser.newPage({viewport,hasTouch:viewport.width===390}),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('dialog',async d=>{errors.push('Unexpected native dialog: '+d.message());await d.dismiss();});
  const save=encodeSave({profile:s.profile,story:newStory(),session:s,elapsedMs:1000,history:[],freshVictory:false});
  await page.addInitScript(({key,save})=>{if(!localStorage.getItem(key))localStorage.setItem(key,save);},{key:SAVE_KEY,save});
  await page.goto('http://127.0.0.1:8765/');
  const target=page.getByRole('button',{name:verb+' '+oldName,exact:true}),modal=page.locator('#technique-exchange-dialog');
  await target.waitFor();const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)).session.run.battle,SAVE_KEY);
  await target.click();await modal.waitFor({state:'visible'});
  assert.equal(await modal.locator('h2').innerText(),verb+' technique?');
  assert((await modal.innerText()).includes(oldName));
  if(source==='shop')assert((await modal.innerText()).includes('Cost: '+servicePrice(b)+' Copper Coins'));
  await page.screenshot({path:'test-results/exchange-confirm-'+service+'-'+source+'-'+viewport.width+'.png'});
  await modal.getByRole('button',{name:'Cancel',exact:true}).click();
  await modal.waitFor({state:'hidden'});assert.deepEqual(await saved(),b,'cancel must not change state or RNG');
  await target.click();await page.keyboard.press('Escape');await modal.waitFor({state:'hidden'});assert.deepEqual(await saved(),b);
  await target.click();await modal.getByRole('button',{name:verb+' technique',exact:true}).click();
  await modal.getByRole('heading',{name:replacing?'Technique replaced':'Technique sold',exact:true}).waitFor();
  assert.equal(await modal.locator('.exchange-tile-name strong').first().innerText(),oldName);
  if(replacing){
  assert.equal(await modal.locator('.exchange-tile-name strong').last().innerText(),newName);
  assert((await modal.locator('.exchange-tile').last().innerText()).includes(after.damage+' DMG · '+after.cooldown+' REC'));
  assert((await modal.locator('.exchange-tile').last().innerText()).includes(after.usedSlots+'/'+after.capacity));
  assert(await modal.locator('.exchange-details p').innerText());
  }else assert((await modal.innerText()).includes('Received 40 Copper Coins.'));
  const actual=await saved();assert.deepEqual(actual.tiles,expected.tiles);assert.equal(actual.coins,expected.coins);
  if(source==='shop'){assert.equal(actual.shop.serviceUses,1);assert.equal(actual.shop.seed,expected.shop.seed);assert((await modal.innerText()).includes('Paid: '+servicePrice(b)+' Copper Coins'));}
  assert(await modal.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().left>=0&&el.getBoundingClientRect().right<=innerWidth+1),'modal must fit viewport');
  await page.screenshot({path:'test-results/exchange-result-'+service+'-'+source+'-'+viewport.width+'.png'});
  await modal.getByRole('button',{name:'Continue',exact:true}).click();await modal.waitFor({state:'hidden'});
  await page.reload();await page.locator('#game').waitFor();assert.deepEqual((await saved()).tiles,expected.tiles);
  assert.deepEqual(errors,[]);await page.close();
  console.log(service,source,viewport.width,oldName,'→',newName,'PASS');
 }
}finally{await browser.close();}
