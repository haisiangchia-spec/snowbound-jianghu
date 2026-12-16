import {routePlace} from './story-routes.mjs';
// Presentation-only chronology corrections. A facility is an operation, not a recurring unique building.
import {order,regionIds} from './story-data.mjs';
export const finalSites=[["Northern Liang Command Post","Western Chu Encampment","Imperial Armour Depot","Qingfeng’s River Estate","Restoration Broker’s Compound","Lieutenant’s Command Post","Imperial Command Headquarters"],["Courier Holding Post","Prisoner Transport Station","Experimental Treatment Facility","Handler’s Compound","Medical Supply Facility","Regional Research Office","Central Experimental Facility"],["Private Manual Collection","Wu Family Challenge Hall","Manuscript Distribution Hall","Correspondence Repository","Jingcheng’s Sealed Study","Mount Hui Inner Estate","Great Snowfield Hall"],["Longhu Foothill Settlement","Longhu Examination Hall","Longhu Confinement Compound","Experimental Storage Site","Celestial Passage Terrace","Northern Envoy’s Challenge Ground","Longhu Ancestral Chamber"],["Coastal Relay Site","Wu Family Sword Tomb","Sword Crown’s Hall","Thirteenth Sword Forge","Covenant Repository","Martial Emperor City","Martial Emperor City"]];
// Avoid diagnostic names before the protagonist has established their meaning.
const early={jujitsuka:{5:[4,'Abandoned Cultivation Site'],7:[5,'Marked Training Ground']},chain_master:{4:[2,'Observation Terrace'],5:[3,'Ruins of an Ancient Altar'],8:[4,'Secluded Martial Estate'],9:[5,'Imperial Observatory']},shadow:{8:[5,'Restricted Sword Estate']}};
export function revisedPlace(hero,id,day,fallback){const i=order.indexOf(hero),j=regionIds.indexOf(id);if(j===11&&finalSites[i]?.[day-1])return finalSites[i][day-1];if(j===12&&day===7)return ['Red Silk Seal Chamber','Southern Border Gu Chamber','Mount Hui Ancestral Vault','Longhu Primordial Seal','Heavenly Gate Threshold'][i]??fallback;return routePlace(hero,day,id)??fallback;}
// Register describes the speaker, not a presumed ethnicity inferred from a map slot.
export function speakerRegister(hero,region,base,day=1){
 const j=regionIds.indexOf(region);
 if(j===12)return 'ritual';
 if(hero==='wanderer'){
  if(j===11)return ['military','chu','construct','merchant','chu','military','court'][day-1]??base;
  if(j===7)return 'wu';if(j===8)return 'hui';if(j===6)return 'longhu';
 }
 if(hero==='ronin'&&[1,3,5,6,7,8,10,11].includes(j))return j===3?'merchant':j===6?'physician':'military';
 if(hero==='shadow'){
  if(j===7)return 'wu';if(j===8)return 'hui';if(j===6)return 'longhu';
  if([2,3,4,10,11].includes(j))return 'sect';
 }
 if(hero==='jujitsuka'){
  if([1,6,7].includes(j))return 'longhu';
  if(j===11)return ['military','physician','longhu','military','celestial','frontier','longhu'][day-1]??base;
  if([3,4,5,8,10].includes(j))return j===3?'merchant':'military';
 }
 if(hero==='chain_master'){
  if(j===7)return 'wu';if(j===6)return 'longhu';
  if(j===11)return day>=6?'master':day>=2?'wu':'celestial';
 }
 return base;
}
export const registerLines={military:'Orders stand. The inner post is closed.',physician:'Please keep clear of the treatment rooms. The patients need quiet.',sect:'The inner hall is reserved for those granted instruction.',merchant:'Esteemed guest, the landing is watched. Please inquire before crossing.',wu:'The ancestral hall admits only those permitted by the sword elders.',hui:'Honoured guest, the household has not granted passage.',longhu:'The Heavenly Masters have sealed the inner precinct. Kindly observe the rule.',chu:'These grounds still honour the banners of Great Chu. Approach with respect.',construct:'Imperial seal required. Passage restricted.',court:'This servant must ask you to observe the seal.',celestial:'The threshold is appointed. Let none transgress it.',frontier:'A traveller honours the law of the camp before crossing its ground.',master:'The master awaits. Come forward when you are ready.',ritual:'The inner seal stands. Passage is forbidden.'};
