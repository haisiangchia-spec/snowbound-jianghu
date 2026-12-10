import {narrativeBoss} from './narrative-enemies.mjs';
import {revisedPlace} from './story-audit.mjs';
import {epilogues} from './story-regional.mjs';
import {routeDiscoveries,encounterOutcomes} from "./story-context.mjs";
import {order,chapters,finale,regionIds,regions,bossIds,opponents} from './story-data.mjs';
export const newStory=()=>({completed:0,choices:{},pending:null,finaleSeen:false,records:[]});
export function clearedTrials(s,hero){
 if(!order.includes(hero))return 0;
 // Records are authoritative; legacy sequential saves already carry the same milestones.
 return Array.isArray(s.records)?s.records.filter(r=>r.hero===hero).length:Math.max(0,Math.min(7,(s.completed??0)-order.indexOf(hero)*7));
}
const gates={
 'ronin:1':[['wanderer',3]],'ronin:5':[['wanderer',2]],'ronin:7':[['wanderer',7,'choice']],
 'shadow:3':[['ronin',3]],'shadow:5':[['wanderer',6]],'shadow:6':[['ronin',7]],
 'jujitsuka:1':[['wanderer',6]],'jujitsuka:2':[['shadow',7]],'jujitsuka:4':[['ronin',7]],
 'chain_master:3':[['shadow',7,'choice']],'chain_master:5':[['wanderer',7]],'chain_master:6':[['jujitsuka',7]]
};
export function trialRequirements(s,hero,day){return (gates[hero+':'+day]??[]).filter(([h,d,choice])=>clearedTrials(s,h)<d||choice&&!Object.hasOwn(s.choices,h));}
export function storyDay(s,hero){if(!order.includes(hero))return 0;const n=clearedTrials(s,hero);return n===7?7:trialRequirements(s,hero,n+1).length?n: n+1;}
export function storyTrial(hero,day){return chapters[order.indexOf(hero)]?.trials[day-1];}
export function commitVictory(s,run){if(run.phase!=='victory'||!order.includes(run.hero)||!Number.isInteger(run.day)||run.day<1||run.day>7||s.pending||run.day!==clearedTrials(s,run.hero)+1||trialRequirements(s,run.hero,run.day).length)return s;return {...s,completed:s.completed+1,records:[...(s.records??[]),{hero:run.hero,day:run.day,places:routeDiscoveries(run),opponents:encounterOutcomes(run)}],pending:run.day===7?run.hero:null};}
export function chooseStory(s,hero,choice){if(s.pending!==hero||!Number.isInteger(choice)||choice<0||choice>2)throw Error('No pending choice');return {...s,pending:null,choices:{...s.choices,[hero]:choice}};}
export const finaleReady=s=>s.completed===35&&!s.pending&&order.every(h=>Object.hasOwn(s.choices,h));
export function ending(s){if(!finaleReady(s))throw Error('Finale locked');return [...finale,...order.map((h,i)=>[chapters[i].title,epilogues[i][s.choices[h]]])];}
export function briefing(s,hero,day){const i=order.indexOf(hero),t=storyTrial(hero,day);if(!t||day>storyDay(s,hero)||day<1)throw Error('Story trial locked');let incoming='';
 if(hero==='ronin'&&day===1)incoming='The reconstructed armour exposes living captives. Qingniao follows the prisoner numbers; Ning Emei volunteers to escort her.'+(Object.hasOwn(s.choices,'wanderer')?' '+chapters[0].effects[s.choices.wanderer]:'');
 if(hero==='shadow'&&day===1)incoming='An independent inquiry begins when a young practitioner brings an unfamiliar manual to Tingchao Pavilion.';
 if(hero==='jujitsuka'&&day===1)incoming='Hong Xixiang’s warning about reversed cultivation reaches Zhao Xituan at Longhu.';
 if(hero==='chain_master'&&day===1)incoming='Deng notices a disturbance in sword intent along the coast and follows it independently.';
 const context=hero==='jujitsuka'&&day===4?'Bai Yu’s testimony confirms the transport numbers.':hero==='chain_master'&&day===3?(['Nangong supplies her copied diagrams.','Nangong supplies the guarded original.','Qingfeng supplies corrected diagrams and testimony.'][s.choices.shadow]??''):hero==='chain_master'&&day===6?'Xu Longxiang sends the broken anchor fragment; the remaining connection leads upwards.':hero==='jujitsuka'&&day===2?'Nangong’s vessel register identifies Xu Longxiang.':hero==='shadow'&&day===3?'Qingniao’s medical register connects the distribution records to the prisoners.':hero==='ronin'&&day===7?chapters[0].effects[s.choices.wanderer]:'';
 return {title:t[0],text:t[1]+' '+context,incoming,replay:day<=clearedTrials(s,hero)};}
export function storyBoss(hero,day,kind,region,level){return narrativeBoss({hero,day,region,level,boss:kind});}

export const storyRegion=(hero,id,day)=>revisedPlace(hero,id,day,regions[order.indexOf(hero)]?.[regionIds.indexOf(id)]??id);
