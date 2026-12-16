// Presentation-only enemy identity registry. Factions describe encounter allegiance, not ethnicity.
import {order,chapters,bossIds,opponents,regionIds} from './story-data.mjs';
const f=(name,prefix,register,reason,style)=>({name,prefix,register,reason,style});
export const factions={
 liang:f('Northern Liang military','Beiliang','military','The commander’s soldiers contest passage as a test of resolve.','military'),
 chu:f('Western Chu loyalists','Chu','chu','The loyalists guard their people and demand proof of your intentions.','military'),
 imperial:f('Liyang covert service','Imperial','court','The covert service bars access to its records and prisoners.','military'),
 armour:f('Reconstructed Fu Jiang armour project','Fu Jiang','construct','Reconstructed armour and its handlers defend the transport operation.','construct'),
 river:f('Rival river alliance','River Alliance','merchant','Rival retainers obstruct the river passage and its cargo.','military'),
 radical:f('Chu restoration extremists','Restoration','chu','The broker’s supporters guard the prisoner accounts.','military'),
 prison:f('Deathsworn research network','Research','military','The operation’s guards deny access to its prisoners and evidence.','military'),
 gu:f('Southern Border Gu network','Gu','southern','The sorcery formation and its guards defend the remaining captives.','sorcery'),
 sect:f('Independent martial school','School','sect','The school’s keepers demand proof before granting access to its teachings.','sword'),
 wu:f('Wu Family Sword Tomb','Wu Clan','wu','The sword elders’ retainers guard their ancestral teachings.','sword'),
 hui:f('Mount Hui household','Mount Hui','hui','The household’s retainers protect its contested inheritance.','sword'),
 longhu:f('Longhu imperial faction','Longhu','longhu','The faction’s disciples and escorts enforce the elders’ restrictions.','daoist'),
 mang:f('Northern Mang envoys','Northern Mang','frontier','The envoys demand a martial demonstration before granting passage.','military'),
 celestial:f('Celestial covenant network','Celestial','celestial','The relay keepers defend the formation under an authority they will not name.','spirit'),
 wudi:f('Martial Emperor City','Wudi City','master','The city’s martial retainers test the challenger’s resolve.','martial'),
 vessel:f('Cultivation vessel researchers','Vessel','military','The researchers’ guards bar access to the experimental formation.','military')
};
const trialFactions=[
 ['liang','chu','armour','river','radical','imperial','imperial'],
 ['prison','prison','prison','prison','prison','prison','gu'],
 ['sect','wu','sect','sect','sect','hui','hui'],
 ['longhu','longhu','longhu','vessel','celestial','mang','longhu'],
 ['celestial','wu','wu','wu','wu','wudi','wudi']
];
const roles={ashigaru:'Sabre Guard',twin_tachi:'Twin Blade Adept',spike_charger:'Spear Vanguard',yari_master:'Spear Master',yumi_sniper:'Eagle-Eye Archer',guardian:'Heavy Guard',ashigaru_archer:'Archer',grappler:'Binding Adept',shinobi:'Shadow Agent',shielder:'Protective Disciple',warden:'Formation Keeper',strider:'Lightness Arts Adept',kabukai:'Mirror Form Adept',shadow_charger:'Elite Vanguard'};
const martialRoles={ashigaru:'Blade Disciple',spike_charger:'Piercing Form Adept',yari_master:'Long Blade Master',yumi_sniper:'Sword Qi Marksman',ashigaru_archer:'Flying Sword Disciple',guardian:'Mountain Stance Adept',shadow_charger:'Piercing Step Adept'};
const constructRoles={ashigaru:'Metal Blade Puppet',twin_tachi:'Twin Blade Puppet',spike_charger:'Piercing Puppet',yari_master:'Wood Spear Puppet',yumi_sniper:'Fire Qi Puppet',ashigaru_archer:'Water Qi Puppet',guardian:'Earth Guard Puppet',grappler:'Binding Puppet',shinobi:'Swift Puppet',shielder:'Protective Seal',warden:'Armour Controller',strider:'Wind Step Puppet',kabukai:'Mirror Form Puppet',shadow_charger:'Charging Puppet'};
const bossRoles=['Sabre Captain','Vanguard Commander','Martial Adept','Formation Commander','Twin Guardians','Formation Construct','Infiltrator','Protective Formation Master','Mirror Form Master','Senior Martial Master','Inner Guard Commander','Grandmaster'];
const duelKeys=new Set(['wanderer:1','wanderer:2','shadow:2','jujitsuka:6','chain_master:3','chain_master:6','chain_master:7']);
export function encounterFaction(run){
 const i=order.indexOf(run?.hero),d=run?.day;
 if(i<0||!Number.isInteger(d)||d<1||d>7)return null;
 if(run.region==='Crimson Shrine'||run.boss==='corrupted_soul')return factions[['armour','gu','hui','longhu','celestial'][i]];
 return factions[trialFactions[i][d-1]];
}
export function trialDuel(run){return duelKeys.has(run?.hero+':'+run?.day);}
export function narrativeBoss(run,kind=run?.boss){
 const i=order.indexOf(run?.hero),t=chapters[i]?.trials[run?.day-1];
 if(!t)return null;
 if(kind==='shogun')return t[3];
 if(kind==='corrupted_soul')return t[4]??null;
 const n=bossIds.indexOf(kind),f=encounterFaction(run);
 if(n<0||!f)return null;
 if(f===factions.armour&&kind==='twins')return 'Gold and Wood Fu Jiang Armours';
 if(f===factions.armour&&kind==='statue')return 'Earth Fu Jiang Armour';
 return f.prefix+' '+bossRoles[n];
}
export function narrativeEnemy(run,a){
 if(!a||a.side==='player')return null;
 const f=encounterFaction(run);if(!f)return null;
 if(a.kind==='shogun_summoner')return f.prefix+' Formation Attendant';
 if(a.kind==='summoner')return f.prefix+' Formation Controller';
 if(a.kind==='swapper')return f.prefix+' Spatial Anchor';
 if(a.boss)return narrativeBoss(run,a.kind);
 if(roles[a.kind]){
  const role=f.style==='construct'?constructRoles[a.kind]:['sword','daoist','spirit','martial','sorcery'].includes(f.style)?martialRoles[a.kind]??roles[a.kind]:roles[a.kind];
  return f.prefix+' '+role;
 }
 return null;
}
