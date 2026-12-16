import {routeObservation} from './story-routes.mjs';
import {encounterFaction,trialDuel} from './narrative-enemies.mjs';
import {speakerRegister,registerLines} from './story-audit.mjs';
import {localVoices} from './story-regional.mjs';
import {encounterDialogue} from './story-voices.mjs';
import {order,regionIds,chapters} from './story-data.mjs';
import {storyRegion,storyBoss,storyTrial} from './story.mjs';
// Local observations deliberately do not establish any later mandatory revelation.
const observations=[
[
'At the Northern Liang road station, a veteran checks military travel papers while a widow waits to petition the garrison. A watchman points out the courier’s trail.',
'Wudang’s pilgrims leave their weapons outside the teaching halls. A lay disciple indicates the guarded mountain path.',
'At the Northern Mang frontier, horse traders negotiate passage through competing patrols. Fresh tracks leave the caravan road.',
'Qingzhou’s boatmen work beneath the toll office’s seal. A clerk has marked a delivery point on the quay.',
'Incense burns at the Qingcheng shrine. A local guide indicates the courtyard beyond the pilgrims’ path.',
'In the Western Chu ruins, families still tend graves beneath the remains of their old capital’s banners. Recently disturbed rubble marks a passage.',
'Longhu’s visiting officials and wandering Daoists keep separate guest registers. A page is missing from one.',
'At the Wu family sword tomb, practice marks are older than some of the family’s living masters. A caretaker points towards a closed hall.',
'Snowfield retainers keep watch around the estate where martial prestige is as valuable as an official title.',
'Liyang’s clerks check seals against a register before admitting visitors. A patrol bars the record office.',
'Northern Mang envoys conduct their business under the protection of powerful households. A courier disappears into a guarded compound.',
'The investigation reaches its destination; the operation’s leader controls the remaining passage.',
'A sealed formation protects the archive.'
],
[
'Northern Liang’s abandoned watch posts still carry the drill marks of men who served without public recognition.',
'Smugglers maintain a narrow route around the checkpoint. They charge for silence as readily as passage.',
'An old military road passes shelters once used by conscripted soldiers. A worn trail leads towards one.',
'At the dock, freight is counted by the bale and passengers by the name. A boatman points out a guarded landing.',
'The holding compound keeps its guards on a military rotation; visitors wait outside the gate.',
'An abandoned drill yard bears the marks of spear practice. Qingniao recognises the training routine.',
'At the mountain infirmary, medicine is divided among patients before the physician’s assistant approaches the guarded rooms.',
'The familiar drill yard has numbered sleeping quarters rather than family names above the doors.',
'The estate hires retainers who answer to their patron rather than a public magistrate. They watch the entrance.',
'Imperial clerks record arrivals at the interrogation compound, but refuse visitors access to the inner courtyard.',
'Foreign patrons employ their own escorts and interpreters. One such escort leads towards the compound.',
'The officer responsible for the operation waits beyond the outer guards.',
'Unstable qi seals the remaining chamber.'
],
[
'Tingchao Pavilion’s reputation draws booksellers and wandering practitioners. A seller directs Nangong towards the mountain path.',
'Wudang students copy teachings by hand and compare them with their teachers’ explanations. An inscription marks a secluded hall.',
'An exiled disciple describes a school that accepts students other masters have rejected. Its entrance is guarded.',
'At the riverside school, disciples practise while boatmen watch from the bank. The school gate faces the water.',
'The repository keeps separate shelves for public teachings and private transmissions. A keeper refuses access to the latter.',
'In the Western Chu martial ruins, fragments of teaching stones survive beneath newer inscriptions.',
'At Longhu, a catalogue distinguishes Daoist commentaries from private martial manuals. It points towards a restricted pavilion.',
'The Wu sword tomb preserves a tradition in its practice stones as much as in its books.',
'Disciples at the estate value the permission of their master above the opinion of visiting practitioners.',
'Imperial archivists catalogue martial schools as carefully as official appointments. One has locked the inner doors.',
'Northern Mang practitioners exchange teachings through patrons and visiting masters. A guarded library stands beyond the courtyard.',
'The custodian refuses to surrender the material Nangong seeks.',
'A sword formation shields the remaining manuscript.'
],
[
'Northern Liang villagers measure a quiet season by the absence of troop requisitions. They point towards the disturbance.',
'At the Daoist sanctuary, young disciples learn breathing before they learn to strike. A teacher indicates the guarded path.',
'Frontier families keep grain and water ready for travellers, but have abandoned the outer road in fear.',
'At the ferry village, the boatman has stopped taking passengers across the river. He points to a deserted landing.',
'The training ground is marked with measuring stakes rather than ordinary practice targets.',
'Broken stones surround a disturbed site; local residents have marked a safe path around the debris.',
'At the mountain springs, villagers share water with recovering martial practitioners. A guarded path leads onward.',
'The marked stones around the training ground stand in a regular pattern; the keeper will not admit visitors.',
'The estate’s overseer speaks of gifted recruits as valuable investments, and refuses questions.',
'The imperial laboratory is administered like a military depot, with registers and restricted doors.',
'A patrol leads towards the remote compound where prisoners are held.',
'The master of the operation blocks the way.',
'The remaining formation strains against its seals.'
],
[
'In the peach grove, a travelling swordsman has left offerings at an unnamed grave. A faint disturbance leads onward.',
'Wudang’s old inscriptions speak of cultivation as a practice, not a court appointment. One marks the way into the caverns.',
'On the Northern Mang plains, wandering practitioners exchange news beside caravan fires. The strange current crosses their road.',
'At the coastal sanctuary, fishers leave offerings for safe voyages. The current passes through the guarded grounds.',
'The observation terrace looks out over the surrounding valleys. Its keepers watch the heavens and the road below.',
'A weathered altar bears inscriptions older than the local authorities who now guard it.',
'At Longhu, a keeper distinguishes the old Daoist teachings from the claims of visiting celestial adepts.',
'An old sword formation marks the passage at the Wu family tomb. Its keepers guard their own inheritance.',
'A martial adept at the estate receives visitors according to their teacher’s standing.',
'The imperial observatory keeps its records under official seal. Its keeper refuses entry.',
'The Northern Mang sacred court admits visiting practitioners through a guarded courtyard.',
'The master at this site demands a demonstration of resolve.',
'A guardian manifestation blocks the threshold.'
]];

// Trial-specific leads: these are things to investigate, not discoveries already made.
// Each route contributes only access to the trial objective; decisive evidence is awarded at victory.
const leads=[["the dispatch Chen Zhibao has intercepted","Jiang Ni’s shipping manifests","the reconstructed red armour","Wu Su’s intercepted letters","the broker’s prisoner accounts","the withdrawn intelligence reports","Han Diaosi’s revenant and the imperial ledger"],["the courier carrying false identities","Bai Yu’s transport contract","the treatment facility","Bai Yu’s former handler","the medicine depot","the departing research records","Shu Xiu and the remaining captives"],["an older copy of the altered manual","the source of the Sword Tomb’s stolen forms","the manuscript distributor","the missing correspondence","Jingcheng’s warning","the elder controlling the estate","the person controlling the forbidden inheritance"],["the disturbed formation","the childhood examination records","the faction attempting confinement","the captive Xiao He","the formation obstructing the celestial passage","Tuoba’s challenge and the central anchor lead","the possessed disciple and the central anchor"],["the transmission relay","the Sword Tomb’s altered records","the Sword Crown’s challenge","the Thirteenth Sword’s design","Cuihua and the celestial covenant","Wang Xianzhi’s proposed containment","Wang Xianzhi’s test and the celestial guardian"]];
export const trialStages=['First lead','Follow the trail','Widen the inquiry','Personal turning point','Confront the cost','Close in on the source','Resolve the chapter'];
const closing=[
 'The records are within reach. Secure them before the keeper can remove them.',
 'Reach the people or records the operation is holding.',
 'The custodian stands between Nangong and the evidence she needs.',
 'Reach the source of the danger without abandoning those caught in it.',
 'The last obstruction stands between Deng and the answer he seeks.'
];
const inner=[
 'The outer guard is behind you. Follow the passage inward.',
 'The first defenders are down; the inner watch remains.',
 'The outer approach is clear. Continue through the restricted grounds.',
 'The way in is open. Clear the next obstruction.',
 'The outer defences are behind you. The inner passage remains.'
];
// Presentation-only encounter stakes. No changes to HP, rewards, AI, or engine death events.
export function encounterStakes(run){
 if(!run)return {mode:'hostile',outcome:'overcome'};
 if(trialDuel(run)&&run.boss!=='corrupted_soul')return {mode:'duel',outcome:'challenged_alive'};
 if(!run.boss)return {mode:'hostile',outcome:'overcome'};
 if(run.boss==='corrupted_soul')return {mode:'hostile',outcome:'dispersed'};
 if(run.boss==='shogun'){
  const k=run.hero+':'+run.day;
  if(['wanderer:1','wanderer:2','shadow:2','jujitsuka:6','chain_master:3','chain_master:6','chain_master:7'].includes(k))return {mode:'duel',outcome:'challenged_alive'};
  if(['ronin:7','shadow:7'].includes(k))return {mode:'capture',outcome:'defeated_alive'};
  if(k==='jujitsuka:7')return {mode:'capture',outcome:'host_subdued'};
  if(['wanderer:3','wanderer:7','chain_master:4'].includes(k))return {mode:'hostile',outcome:'destroyed'};
 }
 return {mode:'hostile',outcome:'overcome'};
}
export function nonlethalActor(run,a){
 const mode=encounterStakes(run).mode;
 return mode==='duel'||mode==='capture'&&a?.kind===run?.boss&&a?.boss===true;
}
export function scenePurpose(run){
 const i=order.indexOf(run.hero),j=regionIds.indexOf(run.region),lead=leads[i]?.[run.day-1];
 if(!lead||j<0)return null;
 const history=run.history??[],local=history.filter(x=>x.region===run.region),previous=history.at(-1);
 const final=run.region==="The Shogun's Castle",guardian=run.region==='Crimson Shrine';
 const newRegion=local.length===0;
 const phase=guardian?'Guardian':final?'Final approach':newRegion?'New location':'Inner approach';
 const stakes=encounterStakes(run);
 const reason=stakes.mode==='duel'?'A formal martial challenge. Defeat means yielding, not death. Vitality spent still carries forward.':stakes.mode==='capture'?'Subdue the principal opponent alive. Vitality spent still carries forward.':guardian?'The outer confrontation is over; the remaining guardian must be overcome.':final?closing[i]:newRegion?'':inner[(i+local.length-1)%inner.length];
 const progress=stakes.mode==='duel'?'Win the martial challenge.':stakes.mode==='capture'?'Subdue the opponent and secure the evidence.':guardian?'Overcome the remaining guardian.':final?'Secure '+lead+'.':newRegion?'Search for '+lead+'.':'Continue inward.';
 return {reason,progress,phase,newRegion,trialStage:trialStages[run.day-1],transition:previous&&previous.region!==run.region?'From '+storyRegion(run.hero,previous.region,run.day)+', you advance towards the same destination.':null};
}

export function encounterContext(run){
 const i=order.indexOf(run.hero),j=regionIds.indexOf(run.region),t=storyTrial(run.hero,run.day);if(i<0||j<0||!t)return null;
 const boss=run.boss?storyBoss(run.hero,run.day,run.boss,run.region,run.level):null;
 const speech=boss?encounterDialogue(run):null;
 const purpose=scenePurpose(run),faction=encounterFaction(run),register=faction?.register??speakerRegister(run.hero,run.region,localVoices[j][0],run.day);
 return {id:`${run.hero}:${run.day}:${run.region}:${run.level}`,place:storyRegion(run.hero,run.region,run.day),objective:purpose.progress,...purpose,arrival:purpose.newRegion?(j>=11?`${storyRegion(run.hero,run.region,run.day)}. ${faction?.reason??observations[i][j]}`:(routeObservation(run.hero,run.day,run.region)??observations[i][j])+' '+(faction?.reason??'')):null,faction:faction?.name??null,opponent:boss,dialogue:speech?`“${speech.opponent}”`:null,reply:speech?`“${speech.hero}”`:null,register:speech?.register??null,localSpeech:purpose.newRegion?(register===localVoices[j][0]?localVoices[j][1]:(registerLines[register]??faction?.reason??localVoices[j][1])):null,localRegister:register};
}
export function routeDiscoveries(run){return [...new Set((run.history??[]).map(x=>x.region))].map(region=>{const c=encounterContext({...run,region,boss:null,level:1,history:[]});return c&&{region,place:c.place,text:c.arrival};}).filter(Boolean);}
export function encounterOutcomes(run){return (run.history??[]).filter(x=>x.boss).map(x=>{const c=encounterContext({...run,...x});return {id:c.id,opponent:c.opponent,outcome:encounterStakes({...run,...x}).outcome};});}
