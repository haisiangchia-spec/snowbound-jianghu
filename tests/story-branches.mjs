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
   if(i===3&&day===4)assert(b.text.includes(['Bai Yu meets you','written testimony','recovered research notes'][choices[1]]));
   if(i===4&&day===3)assert(b.text.includes(['copied diagrams','original manuscript','restored manuscript'][choices[2]]));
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
 assert.equal(c.baiYu.status,['independent','protected','whereabouts_unknown'][choices[1]]);
 assert.equal(c.scripture.status,['destroyed','preserved','restored'][choices[2]]);
 assert(c.scripture.diagramCopied);
 assert.equal(c.anchor.status,'destroyed');
 assert.equal(c.hanDiaosi.status,'dead_before_prologue');
 assert.equal(e.length,finale.length+5);
 assert(e.every(x=>x.length===2&&x.every(v=>typeof v==='string'&&v.trim())));
 if(choices[1]===2)assert(e[finale.length+1][1].includes('whether her friend survived'));
 if(choices[2]===0)assert(e[finale.length+2][1].includes('scripture is gone'));
 if(choices[3]===2)assert(e[finale.length+3][1].includes('road of his own choosing'));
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
