import {revisedPlace} from './story-audit.mjs';
import {npcContinuity} from './story-continuity.mjs';
import {epilogues} from './story-regional.mjs';
import {routeDiscoveries,encounterOutcomes} from "./story-context.mjs";
import {order,chapters,finale,regionIds,regions,bossIds,opponents} from './story-data.mjs';
export const newStory=()=>({completed:0,choices:{},pending:null,finaleSeen:false,records:[]});
export function storyDay(s,hero){const i=order.indexOf(hero);return i<0||s.completed<i*7||i>0&&!Object.hasOwn(s.choices,order[i-1])?0:Math.min(7,s.completed-i*7+1);}
export function storyTrial(hero,day){return chapters[order.indexOf(hero)]?.trials[day-1];}
export function commitVictory(s,run){if(run.phase!=='victory')return s;const i=order.indexOf(run.hero),index=i*7+run.day-1;if(i<0||!Number.isInteger(run.day)||run.day<1||run.day>7||index!==s.completed||s.pending||!storyDay(s,run.hero))return s;return {...s,completed:s.completed+1,records:[...(s.records??[]),{hero:run.hero,day:run.day,places:routeDiscoveries(run),opponents:encounterOutcomes(run)}],pending:run.day===7?run.hero:null};}
export function chooseStory(s,hero,choice){if(s.pending!==hero||!Number.isInteger(choice)||choice<0||choice>2)throw Error('No pending choice');return {...s,pending:null,choices:{...s.choices,[hero]:choice}};}
export const finaleReady=s=>s.completed===35&&!s.pending&&order.every(h=>Object.hasOwn(s.choices,h));
export function ending(s){if(!finaleReady(s))throw Error('Finale locked');return [...finale,...order.map((h,i)=>[chapters[i].title,epilogues[i][s.choices[h]]])];}
export function briefing(s,hero,day){const i=order.indexOf(hero),t=storyTrial(hero,day);if(!t||day>storyDay(s,hero)||day<1)throw Error('Story trial locked');const incoming=day===1&&i>0?chapters[i-1].handover+(i===1?' '+chapters[0].effects[s.choices[order[0]]]: ''):'';const continuity=npcContinuity(s);const context=hero==='jujitsuka'&&day===4?['Bai Yu meets you and recounts the experiments.','Bai Yu’s written testimony arrives from Northern Liang.','Bai Yu’s recovered research notes describe the experiments.'][['personal_testimony','written_testimony','research_notes'].indexOf(continuity.baiYu.evidence)]:hero==='chain_master'&&day===3?['Nangong Pushe supplies her copied diagrams.','Nangong Pushe supplies the original manuscript.','The sect supplies its restored manuscript and testimony.'][s.choices.shadow]:'';return {title:t[0],text:t[1]+' '+context,incoming,replay:i*7+day<=s.completed};}
export function storyBoss(hero,day,kind,region,level){const t=storyTrial(hero,day);if(!t)return null;if(kind==='shogun')return t[3];if(kind==='corrupted_soul')return t[4];return opponents[order.indexOf(hero)]?.[bossIds.indexOf(kind)]??null;}

export const storyRegion=(hero,id,day)=>revisedPlace(hero,id,day,regions[order.indexOf(hero)]?.[regionIds.indexOf(id)]??id);
