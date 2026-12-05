import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {beginRun,newProfile,profileStep} from '../engine/profile.mjs';
import {config} from '../ui/campaign-config.mjs';
import {newStory} from '../ui/story.mjs';
import {instantiateTile} from '../engine/tiles.mjs';
import {encodeSave,SAVE_KEY} from '../ui/save.mjs';
import {makeBoss} from '../engine/boss-ai.mjs';
const cases=['poison','freeze','curse','shield-break','shield-gain','summon','reinforcement','defeat','revive','boss-transform','boss-rise'];
function fixture(name){
 const session=beginRun(newProfile(),{hero:'wanderer',day:1,seed:42,config}),b=session.run.battle,p=b.actors[0],e=b.actors.find(a=>a.side==='enemy');
 b.actors=[p,e];b.turn=1;p.position=1;p.facing=1;e.position=2;e.facing=-1;e.hp=20;e.initialHp=20;e.maxHp=20;e.ai=false;e.intent={type:'wait'};e.shield=0;e.status={};b.wave.number=b.wave.total;
 let tile=instantiateTile('katana','lifecycle');
 let input={type:'execute'},expected;
 if(name==='poison'||name==='freeze'||name==='curse'){tile.enchantment=name==='freeze'?'ice':name;expected='status';}
 if(name==='shield-break'){e.shield=1;expected='block';}
 if(name==='shield-gain'){e.kind='shielder';e.ai=true;e.intent={type:'shield',targetId:e.id};input={type:'wait'};expected='shield_gain';}
 if(name==='summon'){e.kind='warden';e.ai=true;e.intent={type:'summon',position:3};input={type:'wait'};expected='spawn';}
 if(name==='defeat'||name==='reinforcement'){e.hp=1;expected=name==='defeat'?'death':'wave_spawn';if(name==='reinforcement')b.wave.number=Math.max(0,b.wave.total-1);}
 if(name==='revive'){p.hp=1;p.skills={...(p.skills??{}),"Fenghuang's Feather":1};e.intent={type:'attack',target:'front_1',damage:2};input={type:'wait'};expected='revive';}
 if(name==='boss-transform'){const boss=makeBoss('shogun',{positions:[2]})[0];Object.assign(e,boss,{side:'enemy',initialHp:boss.maxHp,hp:Math.floor(boss.maxHp/2)+1,intent:{type:'wait'},shield:0});expected='boss_phase';}
 if(name==='boss-rise'){const boss=makeBoss('corrupted_soul',{day:7,positions:[2]})[0];Object.assign(e,boss,{side:'enemy',initialHp:boss.maxHp,airborne:false,intent:{type:'soul_rise'},shield:0});input={type:'wait'};expected='rise';}
 b.tiles=[tile];b.queue=input.type==='execute'?[tile.id]:[];
 const predicted=profileStep(session,{type:'combat',action:input},{elapsedSeconds:1});
 assert(predicted.run.lastCombatEvents.some(e=>e.type===expected),'fixture must emit '+expected);
 return {session,input,events:predicted.run.lastCombatEvents,expected};
}
const browser=await chromium.launch({headless:true});await mkdir('test-results',{recursive:true});let failures=0;
try{
for(const viewport of [{width:1280,height:900},{width:390,height:844}])for(const name of cases){
 const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='warning'&&/Combat choreography/.test(m.text()))errors.push(m.text());});
 try{
 const {session,input,events}=fixture(name);
 const save=encodeSave({profile:session.profile,story:newStory(),session,elapsedMs:1000,history:[],freshVictory:false});
 await page.addInitScript(({key,save})=>localStorage.setItem(key,save),{key:SAVE_KEY,save});
 await page.goto('http://127.0.0.1:8765/');await page.locator('.field').waitFor();await page.evaluate(()=>document.fonts.ready);
 const result=await page.evaluate(({input,name,deathId})=>new Promise(resolve=>{
 const game=document.querySelector('#game'),field=game.querySelector('.field'),enemy=[...field.querySelectorAll('[data-actor]')].find(el=>el.dataset.actor===deathId)?.querySelector('button[data-info] .sprite'),frames=[];
 const rect=el=>{const r=el?.getBoundingClientRect();return r?[r.x,r.y,r.width,r.height]:null;};
 const measure=()=>[rect(field),rect(game.querySelector('.commands')),rect(game.querySelector('.dock'))];
 if(deathId&&!enemy)throw Error('Missing exact death target '+deathId);const base=measure(),start=performance.now();game.querySelector('[data-action="'+input.type+'"]').click();
 function frame(){
  const effects=[...field.querySelectorAll('.choreo-event,.choreo-emergence')].filter(el=>Number(getComputedStyle(el).opacity)>.15).map(el=>el.className);
  frames.push({ms:performance.now()-start,connected:field.isConnected,inert:game.inert,layout:measure(),effects,enemyOpacity:enemy?Number(getComputedStyle(enemy).opacity)*Number(getComputedStyle(enemy.closest('button')).opacity)*Number(getComputedStyle(enemy.closest('.actor')).opacity):null,deathMarker:enemy?.closest('.actor')?.dataset.defeated??null,enemyFoot:enemy?enemy.getBoundingClientRect().bottom:null,enemyFloor:enemy?.closest('.cell')?.querySelector('.floor')?.getBoundingClientRect().top??null,spawn:[...field.querySelectorAll('.choreo-emergence')].filter(el=>Number(getComputedStyle(el).opacity)>.05).map(el=>({bottom:el.querySelector('img').getBoundingClientRect().bottom,floor:field.querySelectorAll('.cell')[Number(el.dataset.cell)]?.querySelector('.floor')?.getBoundingClientRect().top,loaded:el.querySelector('img').complete&&el.querySelector('img').naturalWidth>0}))});
  if(!field.isConnected&&!game.inert||performance.now()-start>2100){resolve({base,frames});return;}requestAnimationFrame(frame);
 }requestAnimationFrame(frame);
 }),{input,name,deathId:events.find(e=>e.type==='death')?.target??null});
 await writeFile('test-results/lifecycle-'+name+'-'+viewport.width+'.json',JSON.stringify({result,events,errors},null,2));
 const live=result.frames.filter(f=>f.connected),effects=[...new Set(live.flatMap(f=>f.effects))];
 const desired={poison:'event-poison',freeze:'event-freeze',curse:'event-curse','shield-break':'event-shield-break','shield-gain':'event-shield',summon:'event-summon',reinforcement:'event-summon',revive:'event-revive','boss-transform':'event-transform','boss-rise':'event-transform'};
 assert.equal(errors.length,0);
 if(desired[name])assert(effects.some(e=>e.split(' ').includes(desired[name])),'missing '+desired[name]);
 if(['summon','reinforcement'].includes(name))assert(effects.includes('choreo-emergence'),'missing reinforcement sprite');
 if(['defeat','reinforcement'].includes(name)){const hidden=live.findIndex(f=>f.enemyOpacity!==null&&f.enemyOpacity<.1);assert(hidden>=0,'defeated sprite did not fade; min='+Math.min(...live.map(f=>f.enemyOpacity??1)));assert(live.slice(hidden).every(f=>f.enemyOpacity<.1),'defeated sprite flashed back');assert(live.filter(f=>f.enemyOpacity>.05).every(f=>f.enemyFoot<=f.enemyFloor+2),'dying sprite crossed floor');}
 for(const f of live)for(const s of f.spawn){assert(Number.isFinite(s.floor)&&s.bottom<=s.floor+2,'emerging sprite crossed floor');assert(s.loaded,'visible emerging sprite not decoded');}
 for(const f of live)for(let j=0;j<3;j++)if(f.layout[j]&&result.base[j])assert(f.layout[j].every((v,i)=>Math.abs(v-result.base[j][i])<=1),'unexpected layout shift');
 assert(result.frames.at(-1).ms<1800,'animation exceeded pacing budget');
 console.log(JSON.stringify({name,viewport,effects,elapsed:Math.round(result.frames.at(-1).ms),errors}));
 await writeFile('test-results/lifecycle-'+name+'-'+viewport.width+'.json',JSON.stringify({result,events,errors},null,2));
 }catch(e){failures++;console.error(name,viewport.width,String(e));await page.screenshot({path:'test-results/lifecycle-failed-'+name+'-'+viewport.width+'.png'}).catch(()=>{});}
 finally{await page.close();}
}
}finally{await browser.close();}
assert.equal(failures,0,'Lifecycle browser scenarios failed');
