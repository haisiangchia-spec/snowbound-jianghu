// Presentation-only chronology corrections. A facility is an operation, not a recurring unique building.
import {order,regionIds} from './story-data.mjs';
export const finalSites=[
 ['Assassin Command Post','Medicine Shipment Depot','Intelligence Cell Headquarters','Sealed Correspondence Repository','Local Extraction Station','Lieutenant’s Command Post','Imperial Command Headquarters'],
 ['Courier Holding Post','Prisoner Transport Station','Experimental Treatment Facility','Handler’s Compound','Medical Supply Facility','Regional Research Office','Central Experimental Facility'],
 ['Private Manual Collection','Challenger’s School','Manuscript Distribution Hall','Correspondence Repository','Advanced Scripture School','Formation Diagram Archive','Sanctuary of the Master Scripture'],
 ['Disturbed Settlement','Suppression Training Ground','Vessel Holding Compound','Experimental Storage Site','Vessel Handler’s Estate','Central Formation Laboratory','Central Mortal Anchor'],
 ['Coastal Relay Site','Second Transmission Relay','Ancient Diagram Repository','Intermediary’s Sanctuary','Covenant Relay','Martial Emperor City','Martial Emperor City']];
// Avoid diagnostic names before the protagonist has established their meaning.
const early={jujitsuka:{5:[4,'Abandoned Cultivation Site'],7:[5,'Marked Training Ground']},chain_master:{4:[2,'Observation Terrace'],5:[3,'Ruins of an Ancient Altar'],8:[4,'Secluded Martial Estate'],9:[5,'Imperial Observatory']},shadow:{8:[5,'Restricted Sword Estate']}};
export function revisedPlace(hero,id,day,fallback){const i=order.indexOf(hero),j=regionIds.indexOf(id);if(j===11&&finalSites[i]?.[day-1])return finalSites[i][day-1];const a=early[hero]?.[j];return a&&day<a[0]?a[1]:fallback;}
// Register describes the speaker, not a presumed ethnicity inferred from a map slot.
export function speakerRegister(hero,region,base){const j=regionIds.indexOf(region);if(hero==='ronin'&&[1,3,5,6,7,8,10,11].includes(j))return j===3?'merchant':j===6?'physician':'military';if(hero==='shadow'&&[2,3,4,8,10,11].includes(j))return 'sect';if(hero==='jujitsuka'&&[3,4,5,7,8,10,11].includes(j))return j===3?'merchant':'military';return base;}
export const registerLines={military:'Orders stand. The inner post is closed.',physician:'Please keep clear of the treatment rooms. The patients need quiet.',sect:'The inner hall is reserved for those granted instruction.',merchant:'Esteemed guest, the landing is watched. Please inquire before crossing.'};
