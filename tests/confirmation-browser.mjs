import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import {beginRun,newProfile} from '../engine/profile.mjs';
import {config} from '../ui/campaign-config.mjs';
import {newStory} from '../ui/story.mjs';
import {encodeSave,SAVE_KEY} from '../ui/save.mjs';

const browser=await chromium.launch({headless:true});
await mkdir('test-results',{recursive:true});
const cases=[
 {id:'new-game',active:false,trigger:'[data-new-game]',title:'Start a new game?',accept:'Delete saved progress',clear:true},
 {id:'clear-save',active:false,trigger:'#clear-save',title:'Start a new game?',accept:'Delete saved progress',clear:true},
 {id:'abandon-pavilion',active:true,trigger:'#campaign',title:'Abandon the current run?',accept:'Abandon run'},
 // During a campaign, training controls are intentionally hidden. Exercise the existing
 // guarded handler programmatically to verify the otherwise unreachable safety path.
 {id:'abandon-training',active:true,trigger:'#reset',title:'Abandon the current run?',accept:'Abandon and train',hiddenTrigger:true},
];
try{
 for(const viewport of [{width:1280,height:900},{width:390,height:844}])for(const test of cases){
  const profile=newProfile();profile.skulls=37;
  const session=test.active?beginRun(profile,{hero:'wanderer',day:1,seed:42,config}):null;
  const save=encodeSave({profile:session?.profile??profile,story:newStory(),session,elapsedMs:1000,history:[],freshVictory:false});
  const page=await browser.newPage({viewport,hasTouch:viewport.width===390}),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',async d=>{errors.push('Unexpected native dialog: '+d.message());await d.dismiss();});
  await page.addInitScript(({key,save})=>{if(!sessionStorage.getItem('confirmation-fixture-seeded')){localStorage.setItem(key,save);sessionStorage.setItem('confirmation-fixture-seeded','1');}},{key:SAVE_KEY,save});
  await page.goto('http://127.0.0.1:8765/');
  await page.locator(test.active?'#game .field, #game [data-enter-battle]':'#game [data-new-game]').first().waitFor();
  if(test.id==='clear-save')await page.locator('[data-open-training]').click();
  const trigger=page.locator(test.trigger),modal=page.locator('#game-confirm-dialog');
  const open=()=>test.hiddenTrigger?trigger.evaluate(el=>el.click()):trigger.click();
  const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SAVE_KEY);
  const before=await saved();
  await open();await modal.waitFor({state:'visible'});
  assert.equal(await modal.getByRole('heading').innerText(),test.title);
  assert.equal(await modal.getByRole('button',{name:'Cancel',exact:true}).evaluate(el=>el===document.activeElement),true,'Cancel should be initial focus');
  assert(await modal.evaluate(el=>{
   const r=el.getBoundingClientRect(),s=getComputedStyle(el),actions=el.querySelector('.confirmation-actions');
   return el.matches(':modal')&&el.scrollWidth<=el.clientWidth+1&&r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&s.backgroundColor==='rgb(252, 251, 248)'&&getComputedStyle(actions).display==='flex'&&[...actions.querySelectorAll('button')].every(b=>b.getBoundingClientRect().height>=44);
  }),'shared modal should fit viewport and have touch-size actions');
  await page.screenshot({path:'test-results/confirm-'+test.id+'-'+viewport.width+'.png'});
  await modal.getByRole('button',{name:'Cancel',exact:true}).click();await modal.waitFor({state:'hidden'});assert.deepEqual(await saved(),before);
  await open();await page.keyboard.press('Escape');await modal.waitFor({state:'hidden'});assert.deepEqual(await saved(),before);
  await open();
  if(test.clear){
   await Promise.all([page.waitForNavigation(),modal.getByRole('button',{name:test.accept,exact:true}).click()]);
   await page.locator('#game [data-new-game]').waitFor();
   const after=await saved();assert.equal(after.profile.skulls,0);assert.equal(after.session,null);
  }else{
   await modal.getByRole('button',{name:test.accept,exact:true}).click();await modal.waitFor({state:'hidden'});
   const after=await saved();assert.equal(after.session,null);assert.deepEqual(after.profile,before.profile);assert.deepEqual(after.story,before.story);
   await page.locator(test.hiddenTrigger?'#game .field':'#game [data-new-game]').waitFor();
  }
  assert.deepEqual(errors,[]);await page.close();console.log(test.id,viewport.width,'PASS');
 }
}finally{await browser.close();}
