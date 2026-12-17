// Audit reachable campaign art (all eight routes, all trials including optional shrine,
// possible boss reinforcements). Presentation only; no gameplay state mutated.
import assert from 'node:assert/strict';
import {routes} from '../engine/campaign.mjs';
import {lookupEncounter} from '../engine/encounters.mjs';
import {encounterData} from '../engine/encounter-data.mjs';
import {config} from '../ui/campaign-config.mjs';
import {makeBoss} from '../engine/boss-ai.mjs';
import {formations,finals} from '../engine/boss-mid.mjs';
import {narrativeSpriteSource,narrativeSpriteProfile} from '../ui/narrative-art.mjs';
import {narrativeEnemy,encounterFaction} from '../ui/narrative-enemies.mjs';
import {order} from '../ui/story-data.mjs';
import {nonlethalActor} from '../ui/story-context.mjs';
import {existsSync} from 'node:fs';
const castle="The Shogun's Castle";
const paths=(region,path=[])=>region===castle?[[...path,region]]:routes[region].flatMap(x=>paths(x,[...path,region]));
const aliases={'The Twins':'twins','The Statue':'statue','The Shogun':'shogun','Final boss':'corrupted_soul'};
const support={daisuke:['spike_charger'],rei:['twin_tachi'],iwao:['yari_master'],baru:['yumi_sniper','barricade'],statue:['ashigaru'],fumiko:['blight_charger'],kowa:['ashigaru','yumi_sniper','guardian'],sato:[...formations.slice(0,4).flat(),'yari_master','warden'],hideyoshi:['shadow_charger'],nobunaga:['shadow_charger'],ieyasu:['shadow_charger'],shogun:['guardian','grappler','shadow_charger','ashigaru','twin_tachi','spike_charger'],corrupted_soul:['shadow_charger']};
const profiles=new Map(),remaining=new Map(),used=new Set(),props=new Set(),yielded=new Set(),missingPoses=new Map();
let checks=0;
const add=(run,a)=>{
 a={id:a.kind,side:'enemy',...a};
 const profile=narrativeSpriteProfile(run,a),src=narrativeSpriteSource(run,a);
 if(!profile){props.add(a.kind);return;}
 const key=profile.key;checks++;
 const name=narrativeEnemy(run,a)??a.kind;
 const record=profiles.get(key)??{key,faction:encounterFaction(run).prefix,kind:a.kind,names:new Set(),trials:new Set()};
 record.names.add(name);record.trials.add(run.hero+':'+run.day);profiles.set(key,record);
 if(src.startsWith('data:'))remaining.set(key,record);
 else{
  const asset=src.split('/').at(-1).replace(/-idle.png$/,'');used.add(asset);
  for(const pose of ['idle','ready','front','attack','air']){
   const p=narrativeSpriteSource(run,a,pose);assert(existsSync(new URL(p)),p);
   if(!p.endsWith('-'+pose+'.png')){const x=missingPoses.get(asset)??new Set();x.add(pose);missingPoses.set(asset,x);}
  }
  if(nonlethalActor(run,a)){assert(narrativeSpriteSource(run,a,'yield').endsWith('-front.png'),'refined surrender regressed: '+key);yielded.add(key);}
 }
};
for(const hero of order)for(let day=1;day<=7;day++)for(const path of paths('Bamboo Grove')){
 const seen=new Set();
 for(const region of day===7?[...path,'Crimson Shrine']:path)for(const row of encounterData.filter(r=>r.region===region)){
  const level=Number(row.level),d=lookupEncounter(region,level,config.encounterOverrides?.[region+':'+level]),run={hero,day,region,level};
  if(d.pattern==='Boss'){
   for(const kind of row.introduced_or_boss==='Daisuke or Rei'?['daisuke','rei']:[aliases[row.introduced_or_boss]??row.introduced_or_boss.toLowerCase()]){
    run.boss=kind;
    for(const a of makeBoss(kind,{day}))add(run,a);
    const list=[...(support[kind]??[]),...(day>=4&&kind==='kowa'?['grappler']:[]),...(day>=4&&kind==='hideyoshi'?['grappler']:[]),...(day>=4&&kind==='sato'?[...formations[4],...finals[2]]:[])];
    if(list.includes('warden'))list.push('blight_charger');
    for(const k of new Set(list))add(run,{kind:k});
   }
  }else{
   for(const k of d.introductions)seen.add(k);
   for(const kind of seen)add(run,{kind});
   if(seen.has('warden'))add(run,{kind:'blight_charger'});
  }
 }
}
const result={checks,reachableProfiles:profiles.size,refinedProfiles:profiles.size-remaining.size,proceduralProfiles:remaining.size,refinedAssets:used.size,refinedYieldProfiles:yielded.size,props:[...props],remaining:[...remaining.values()].map(x=>({...x,names:[...x.names],trials:[...x.trials]})),missingPoses:Object.fromEntries([...missingPoses].map(([k,v])=>[k,[...v]]))};
assert.equal(remaining.size,0,'reachable procedural character mappings remain: '+[...remaining.keys()].join(', '));
for(const [hero,key] of [['wanderer','red-silk-seal'],['ronin','gu-seal'],['shadow','dapan-remnant'],['jujitsuka','xuansu-remnant'],['chain_master','heavenly-immortal']])for(const pose of ['idle','front','ready','attack','air']){
 const src=narrativeSpriteSource({hero,day:7,region:'Crimson Shrine',boss:'corrupted_soul'},{id:'boss',kind:'corrupted_soul',boss:true,side:'enemy'},pose);
 assert(src.endsWith(key+'-'+pose+'.png')&&existsSync(new URL(src)),'Final guardian pose missing: '+key+' '+pose);
}
for(const profile of profiles.values())if(profile.kind==='statue')assert(!remaining.has(profile.key),'Formation construct fallback regressed: '+profile.key);
for(const profile of profiles.values())if(profile.key.startsWith('Fu Jiang:'))assert(!remaining.has(profile.key),'Fu Jiang fallback regressed: '+profile.key);
for(const profile of profiles.values())if(profile.key.startsWith('trial-boss:'))assert(!remaining.has(profile.key),'Story boss fallback regressed: '+profile.key);
if(process.argv.includes('--summary'))console.log(JSON.stringify({...result,remaining:result.remaining.map(r=>r.key)}));
else console.log(JSON.stringify(result,null,2));
