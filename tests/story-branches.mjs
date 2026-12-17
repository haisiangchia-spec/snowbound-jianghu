import assert from 'node:assert/strict';
import {order,chapters,finale,bossIds,regionIds} from '../ui/story-data.mjs';
import {newStory,storyDay,briefing,commitVictory,chooseStory,ending,finaleReady} from '../ui/story.mjs';
import {npcContinuity} from '../ui/story-continuity.mjs';
import {encounterDialogue} from '../ui/story-voices.mjs';

let branches=0, briefings=0, dialogues=0;
const endings=new Set();
for(let n=0;n<243;n++){
 let s=newStory(),digits=n;
 const choices=order.map(()=>{const x=digits%3;digits=Math.floor(digits/3);return x;});
 for(const [i,hero] of order.entries()){
  for(let day=1;day<=7;day++){
   assert.equal(storyDay(s,hero),day);
   const b=briefing(s,hero,day);
   assert(b.title&&b.text&&!/undefined|null/.test(b.text));
   assert(!b.replay);
   if(day===1&&i>0)assert(b.incoming);
   if(i===1&&day===1)assert(b.incoming.includes(chapters[0].effects[choices[0]]));
   if(i===3&&day===4)assert(b.text.includes('Bai Yu’s testimony'));
   if(i===4&&day===3)assert(b.text.includes(['copied diagrams','guarded original','corrected diagrams'][choices[2]]));
   briefings++;
   const run={hero,day,phase:'victory',history:[]};
   assert.equal(commitVictory(s,{...run,phase:'defeat'}),s);
   s=commitVictory(s,run);
   assert.equal(s.completed,i*7+day);
   assert.equal(commitVictory(s,run),s);
  }
  assert.equal(s.pending,hero);
  assert(!finaleReady(s));
  s=chooseStory(s,hero,choices[i]);
 }
 assert(finaleReady(s));
 const c=npcContinuity(s), e=ending(s);
 assert.equal(c.baiYu.status,'freed_alive');
 assert.equal(c.ningEmei.relationship,['courtship','uncommitted','independent'][choices[1]]);
 assert.equal(c.scripture.status,['destroyed','preserved','restored'][choices[2]]);
 assert(c.scripture.diagramCopied);
 assert.equal(c.anchor.status,'destroyed');
 assert.equal(c.hanDiaosi.status,'revenant_destroyed');
 assert.equal(c.shuXiu.status,'defeated_alive');
 assert.equal(c.qingfeng.xuKnowsCorruption,true);
 assert.equal(c.xuansu.status,'imprint_dispersed_host_freed');
 assert.equal(e.length,finale.length+5);
 assert(e.every(x=>x.length===2&&x.every(v=>typeof v==='string'&&v.trim())));
 if(choices[1]===2)assert(e[finale.length+1][1].includes('own road'));
 if(choices[2]===0)assert(e[finale.length+2][1].includes('records are destroyed'));
 if(choices[3]===2)assert(e[finale.length+3][1].includes('own road'));
 endings.add(JSON.stringify(e));
 branches++;
}
assert.equal(endings.size,243);
for(const hero of order)for(let day=1;day<=7;day++)for(const region of regionIds)for(const boss of [...bossIds,'shogun',...(day===7?['corrupted_soul']:[])]){
 const d=encounterDialogue({hero,day,region,boss,level:1});
 assert(d?.opponent&&d?.hero&&d?.register,JSON.stringify({hero,day,region,boss}));
 dialogues++;
}
console.log(JSON.stringify({branches,briefings,distinctEndings:endings.size,dialogues,status:'pass'}));

// Repeated encounter briefings must not repeat regional arrivals or lose archived observations.
const {encounterContext,routeDiscoveries,trialStages}=await import('../ui/story-context.mjs');
let pacingChecks=0;
for(const hero of order)for(let day=1;day<=7;day++)for(const region of regionIds){
 const run={hero,day,region,level:1,boss:null,history:[]};
 const arrival=encounterContext(run);
 assert(arrival.newRegion&&arrival.arrival&&arrival.localSpeech);
 assert.equal(arrival.trialStage,trialStages[day-1]);
 const inner={...run,level:2,history:[{region,level:1,boss:null}]};
 const next=encounterContext(inner);
 assert(!next.newRegion&&next.arrival===null&&next.localSpeech===null);
 assert(next.progress&&next.reason);
 const archive=routeDiscoveries(inner);
 assert.equal(archive.length,1);
 assert.equal(archive[0].text,arrival.arrival);
 pacingChecks++;
}
console.log(JSON.stringify({pacingChecks,status:'pass'}));

for(let completed=0;completed<=35;completed++){
 const c=npcContinuity({...newStory(),completed,records:Array.from({length:completed},(_,i)=>({hero:order[Math.floor(i/7)],day:i%7+1}))});
 assert.equal(c.qingfeng.xuKnowsCorruption,completed>=21);
 assert.equal(c.shuXiu.status==='betrayal_exposed'||c.shuXiu.status==='defeated_alive',completed>=13);
 assert.equal(c.xuZhihu.status==='dead_to_mortal_world',completed>=26);
 assert.equal(c.hongXixiang.status==='current_existence_sacrificed',completed>=26);
 assert.equal(c.xuansu.status==='imprint_dispersed_host_freed',completed>=28);
}

// Faction identity must remain stable across alternative route slots and match narrative boss names.
const {encounterFaction,narrativeEnemy,narrativeBoss,trialDuel}=await import('../ui/narrative-enemies.mjs');
const {encounterStakes,nonlethalActor}=await import('../ui/story-context.mjs');
const {storyBoss}=await import('../ui/story.mjs');
const {enemyKinds}=await import('../engine/enemy-ai.mjs');
let identityChecks=0;
for(const hero of order)for(let day=1;day<=7;day++)for(const region of regionIds){
 const run={hero,day,region,boss:null,level:1,history:[]};
 assert(encounterFaction(run)?.name);
 for(const kind of enemyKinds)assert(narrativeEnemy(run,{kind,side:'enemy'}),kind);
 for(const kind of bossIds){const r={...run,boss:kind};assert.equal(narrativeEnemy(r,{kind,boss:true,side:'enemy'}),storyBoss(hero,day,kind,region,1));}
 assert.equal(narrativeBoss({...run,boss:'shogun'}),chapters[order.indexOf(hero)].trials[day-1][3]);
 if(region!=='Crimson Shrine'&&trialDuel(run))assert(nonlethalActor(run,{kind:'ashigaru',side:'enemy'}));
 assert.equal(encounterStakes({...run,boss:'corrupted_soul'}).mode,'hostile');
 identityChecks++;
}
console.log(JSON.stringify({identityChecks,status:'pass'}));

// Contextual technique labels must not mutate the engine intent.
const {enemyTechnique}=await import('../ui/enemy-techniques.mjs');
let techniqueChecks=0;
for(const hero of order)for(let day=1;day<=7;day++)for(const region of regionIds)for(const kind of ['ashigaru_archer','yumi_sniper','yari_master','grappler','shogun']){
 const run={hero,day,region,boss:kind==='shogun'?'shogun':null};
 const a={kind,side:'enemy',boss:kind==='shogun'};
 for(const x of [{type:'attack',ability:'arrow',target:'nearest_front',mechanic:'damage',damage:1},{type:'attack',target:'both_1',mechanic:'damage',damage:2},{type:'attack',ability:'hook',mechanic:'pull',target:'nearest_front',damage:1}]){
  const before=JSON.stringify(x), art=enemyTechnique(run,a,x);
  assert(art?.en&&art?.zh);assert.equal(JSON.stringify(x),before);techniqueChecks++;
 }
}
const arrow={type:'attack',ability:'arrow',target:'nearest_front',mechanic:'damage',damage:1};
assert.equal(enemyTechnique({hero:'shadow',day:2},{kind:'ashigaru_archer',side:'enemy'},arrow).visual,'flying-sword');
assert.equal(enemyTechnique({hero:'wanderer',day:1},{kind:'ashigaru_archer',side:'enemy'},arrow).visual,null);
assert.equal(enemyTechnique({hero:'wanderer',day:7},{kind:'shogun',boss:true,side:'enemy'},arrow).visual,'silk');
console.log(JSON.stringify({techniqueChecks,status:'pass'}));

// Narrative artwork must follow identity rather than the underlying boss template.
const {narrativeSpriteProfile,narrativeSpriteSource}=await import('../ui/narrative-art.mjs');
const bossArt={kind:'shogun',boss:true,side:'enemy',phase:1};
assert.equal(narrativeSpriteProfile({hero:'wanderer',day:1},bossArt).key,'chen');
assert.equal(narrativeSpriteProfile({hero:'wanderer',day:7},bossArt).key,'han');
assert.equal(narrativeSpriteProfile({hero:'ronin',day:7},bossArt).key,'shu');
assert.equal(narrativeSpriteProfile({hero:'shadow',day:7},bossArt).key,'qingfeng');
assert.equal(narrativeSpriteProfile({hero:'jujitsuka',day:7},bossArt).key,'xuansu-host');
assert.equal(narrativeSpriteProfile({hero:'chain_master',day:7},bossArt).key,'wang');
assert.notEqual(narrativeSpriteSource({hero:'wanderer',day:1},bossArt),narrativeSpriteSource({hero:'wanderer',day:7},bossArt));
// Named artwork must never silently fall back to the procedural sprite.
for(const [hero,day,key] of [['wanderer',2,'cao-changqing'],['ronin',7,'shu-xiu']]){
 for(const pose of ['idle','front','ready','attack','air']){
  assert(narrativeSpriteSource({hero,day},bossArt,pose).endsWith('/'+key+'-'+pose+'.png'));
 }
}
for(const [hero,day,kind,key] of [['wanderer',3,'spike_charger','fu-jiang-gold'],['wanderer',3,'shadow_charger','fu-jiang-wood'],['ronin',7,'warden','gu-sorcerer'],['chain_master',1,'yumi_sniper','celestial-keeper'],['wanderer',1,'shielder','shield-guard']]){
 assert(narrativeSpriteSource({hero,day},{kind,side:'enemy'},'idle').endsWith('/'+key+'-idle.png'));
}
let artChecks=0;
// Refined PNGs and legacy SVGs are both supported; verify real files, not just URLs.
const {readFileSync}=await import('node:fs');
function verifyArt(src){
 assert(src,'Missing narrative sprite');
 if(src.startsWith('data:image/svg+xml')){
  assert(decodeURIComponent(src).includes('viewBox="0 0 200 172"'));
 }else{
  const url=new URL(src);
  assert.equal(url.protocol,'file:');
  assert(/\/ui\/assets\/refined\/[^/]+\.png$/.test(url.pathname),url.href);
  const bytes=readFileSync(url);
  assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(bytes.readUInt32BE(16),480);
  assert.equal(bytes.readUInt32BE(20),300);
  assert.equal(bytes[25],6,'Expected RGBA PNG');
 }
}
for(const hero of order)for(let day=1;day<=7;day++)for(const kind of enemyKinds){
 for(const pose of ['idle','front','ready','attack','air']){
  verifyArt(narrativeSpriteSource({hero,day},{kind,side:'enemy'},pose));artChecks++;
 }
}
for(const hero of order) for(let day=1;day<=7;day++)for(const pose of ['idle','front','ready','attack','air']){
 verifyArt(narrativeSpriteSource({hero,day},bossArt,pose));artChecks++;
}
console.log(JSON.stringify({artChecks,status:'pass'}));

// Enumerate actual engine routes, rather than merely independent region slots.
const {routes}=await import('../engine/campaign.mjs');
const {routeDistricts,routePlace}=await import('../ui/story-routes.mjs');
const {storyRegion}=await import('../ui/story.mjs');
const terminal="The Shogun's Castle";
function paths(region,path=[]){const next=[...path,region];return region===terminal?[next]:routes[region].flatMap(x=>paths(x,next));}
const alternatives=paths('Bamboo Grove');assert.equal(alternatives.length,8);
let routeChecks=0;
for(const hero of order)for(let day=1;day<=7;day++)for(const alternative of alternatives){
 const path=day===7?[...alternative,'Crimson Shrine']:alternative;
 const district=routeDistricts[order.indexOf(hero)][day-1];
 for(const region of path.slice(0,-(day===7?2:1)))assert(storyRegion(hero,region,day).startsWith(district+' — '));
 assert.equal(new Set(path.map(region=>storyRegion(hero,region,day))).size,path.length);
 routeChecks++;
}
assert(!/Qingfeng/.test(chapters[2].trials[6][1]));
assert(!/Shu Xiu/.test(chapters[1].trials[5][1]));
console.log(JSON.stringify({routeChecks,alternatives:alternatives.length,status:'pass'}));

// Explore every reachable milestone state (choices do not alter gate topology).
const {clearedTrials,trialRequirements}=await import('../ui/story.mjs');
assert.deepEqual(order.filter(h=>storyDay(newStory(),h)>0),['wanderer','shadow','chain_master']);
const queue=[newStory()],seenStates=new Set();let transitions=0,finished=0;
while(queue.length){const s=queue.pop(),key=order.map(h=>clearedTrials(s,h)).join(',');if(seenStates.has(key))continue;seenStates.add(key);
 if(finaleReady(s)){finished++;continue;}
 const available=order.filter(h=>clearedTrials(s,h)<7&&!trialRequirements(s,h,clearedTrials(s,h)+1).length);
 assert(available.length,'deadlocked parallel story '+key);
 for(const h of available){const day=clearedTrials(s,h)+1;assert.equal(storyDay(s,h),day);assert(briefing(s,h,day).text);let next=commitVictory(s,{hero:h,day,phase:'victory',history:[]});assert.notEqual(next,s);assert.equal(commitVictory(next,{hero:h,day,phase:'victory',history:[]}),next);if(next.pending)next=chooseStory(next,h,0);queue.push(next);transitions++;}
}
assert.equal(finished,1);console.log(JSON.stringify({parallelStates:seenStates.size,transitions,finished,status:'pass'}));

const {knowledgeBefore,newlyAvailable,correspondence}=await import('../ui/story.mjs');
let interleaved=newStory();const clear=(h,d)=>{const prev=interleaved;interleaved=commitVictory(interleaved,{hero:h,day:d,phase:'victory',history:[]});assert.notEqual(prev,interleaved);return prev;};
clear('wanderer',1);clear('wanderer',2);const beforeArmour=clear('wanderer',3);assert(newlyAvailable(beforeArmour,interleaved).some(x=>x.hero==='ronin'&&x.day===1));assert.equal(correspondence(beforeArmour,'ronin',1),null);assert.equal(correspondence(interleaved,'ronin',1).from,'Xu Fengnian');
const original=briefing(interleaved,'ronin',1);clear('ronin',1);for(let day=4;day<=7;day++)clear('wanderer',day);interleaved=chooseStory(interleaved,'wanderer',0);assert.equal(briefing(interleaved,'ronin',1).incoming,original.incoming);assert.equal(briefing(interleaved,'ronin',1).replay,true);assert.equal(knowledgeBefore(interleaved,'ronin',1).choices.wanderer,undefined);
console.log(JSON.stringify({chronologicalReplay:'pass',correspondenceGate:'pass',unlockNotification:'pass'}));

// Journal entries must never disclose future campaign discoveries.
const {primer,profiles,visibleProfiles,journalChronicle,journalLocations}=await import('../ui/journal.mjs');
assert.equal(profiles.length,31);assert.equal(new Set(profiles.map(p=>p.id)).size,31);assert(!visibleProfiles(newStory()).some(p=>p.id==='tuoba'));
assert.equal(primer.length,4);assert(visibleProfiles(newStory()).every(p=>p.notes.length===0));
assert(!visibleProfiles(newStory()).some(p=>p.id==='bai-yu'));
assert.equal(journalChronicle(newStory()).length,0);assert.equal(journalLocations(newStory()).length,0);
assert.deepEqual(journalChronicle(interleaved).map(p=>p.hero),interleaved.records.map(p=>p.hero));
for(const p of visibleProfiles(interleaved))for(const note of p.notes){const source=profiles.find(v=>v.id===p.id).notes.find(x=>x[2]===note);assert(clearedTrials(interleaved,source[0])>=source[1]);}
console.log(JSON.stringify({journalProfiles:profiles.length,spoilerGate:'pass',chronicle:'pass'}));

// Guard against unexpected procedural fallbacks on reachable campaign routes.
await import("./sprite-coverage.mjs");
