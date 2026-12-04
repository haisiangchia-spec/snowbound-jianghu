import {order,chapters} from './story-data.mjs';
import {storyDay} from './story.mjs';
export const prologue='Across the Jianghu, martial artists have vanished. In Northern Liang, an assassin carries the emblem of Xu Fengnian’s late mother, Wu Su. What begins as a search for answers will draw five lives together.';
export const introductions=[
 'The heir of Northern Liang. Behind his easy smile lies a son seeking answers about his mother.',
 'A deathsworn warrior of Northern Liang. Her loyalty is unquestioned; her freedom is not.',
 'A prodigy seeking the highest martial art, with a private debt to her mother.',
 'Xu Fengnian’s younger brother, gifted with extraordinary strength and little interest in power.',
 'The Peach Blossom Sword God, who follows his own path rather than the commands of Heaven.'
];
export const heroIntroduction=h=>introductions[order.indexOf(h)]??'';
export function chapterStatus(s,h){const i=order.indexOf(h);if(i<0)return null;const cleared=Math.max(0,Math.min(7,s.completed-i*7));return {cleared,day:storyDay(s,h),title:chapters[i].title,complete:cleared===7&&Object.hasOwn(s.choices,h),decision:s.pending===h};}
export const choiceNotes=[['Give her the complete list.','Protect the names while sharing verified leads.','Make the records public, risking the dispersal of prisoners.'],['Help her leave on her own terms.','Arrange treatment and a safe refuge.','Let her act against the remaining auxiliary facility.'],['Keep the copied diagrams, destroy the dangerous original.','Keep the original under guard for study.','Return the corrected teaching to its school.'],['Return to your brother.','Continue learning with your teachers.','Choose your own road.'],['Share the evidence widely with the sects.','Keep the evidence within your alliance.','Confront the imperial architects with the evidence.']];
export const decisionNote=(h,i)=>choiceNotes[order.indexOf(h)]?.[i]??'';
