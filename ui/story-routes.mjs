// Each trial is a local investigation. Original mechanical region IDs are untouched.
// Slots retain their visual terrain archetypes, but no longer imply journeys across the continent.
import {order,regionIds} from './story-data.mjs';
export const routeDistricts=[
 ['Northern Liang Garrison','Western Chu Camp','Armour Depot District','River Estate','Restoration Broker’s Quarter','Lieutenant’s Garrison','Imperial Headquarters'],
 ['Courier Station','Prisoner Transit Station','Treatment Compound','Handler’s Estate','Medicine Depot','Regional Research Compound','Central Research Compound'],
 ['Manual Collector’s Estate','Wu Sword Tomb','Manuscript School','Correspondence Archive','Jingcheng’s Study Grounds','Mount Hui Estate','Great Snowfield Estate'],
 ['Longhu Foothills','Longhu Examination Grounds','Longhu Restricted Precinct','Experimental Storage Compound','Celestial Passage Grounds','Northern Envoy’s Camp','Longhu Ancestral Grounds'],
 ['Coastal Relay Grounds','Wu Sword Tomb','Sword Crown’s Grounds','Thirteenth Sword Forge Grounds','Covenant Archive','Martial Emperor City','Martial Emperor City']
];
const slots=['Outer Road','Covered Passage','Open Patrol Ground','Supply Landing','Ward Gate','Disused Courtyard','Rest Pavilion','Practice Hall','Inner Estate','Record Hall','Retainer Court'];
const observations=[
 'The outer road leads to the guarded district. A fresh trail points inward.',
 'A sheltered passage skirts the open patrol ground and rejoins the supply landing.',
 'The exposed approach crosses a patrol ground before reaching the supply landing.',
 'Supplies converge here. Two guarded approaches lead deeper into the district.',
 'A warded gate leads towards the rest pavilion and the inner administrative buildings.',
 'An older courtyard offers a separate approach to the practice hall and inner courts.',
 'A quiet pavilion lies beyond the gate. The inner estate and record hall are accessible from here.',
 'Practice marks cover the paving. The record hall and retainer court lie beyond.',
 'The inner estate is the last obstruction before the destination.',
 'The records are guarded here. Beyond the hall lies the destination.',
 'The retainers guard the final approach to the destination.',
 'The investigation reaches its destination.',
 'The last seal lies beyond the defeated principal opponent.'
];
export function routePlace(hero,day,region){
 const district=routeDistricts[order.indexOf(hero)]?.[day-1],j=regionIds.indexOf(region);
 return district&&slots[j]?district+' — '+slots[j]:null;
}
export function routeObservation(hero,day,region){
 const district=routeDistricts[order.indexOf(hero)]?.[day-1],j=regionIds.indexOf(region);
 return district&&observations[j]?observations[j]:null;
}
export const routeOptions={
 'Whispering Caves':'Sheltered approach',
 'Hibiku Wastelands':'Exposed patrol approach',
 'Spirit Gateway':'Warded passage',
 'Forsaken Grounds':'Disused courtyard approach',
 "Hideyoshi's Keep":'Inner estate approach',
 "Nobunaga's Fortress":'Record hall approach',
 "Ieyasu's Garden":'Retainer court approach'
};
