// Refined original sprite artwork; presentation-only, no combat mechanics.
const frames = Object.freeze({"red-silk-seal":["idle","front","ready","attack","air"],"martial-adept":["idle","front","ready","attack","air"],"fu-jiang-earth":["idle","front","ready","attack","air"],"fu-jiang-gold":["idle","front","ready","attack","air"],"fu-jiang-wood":["idle","front","ready","attack","air"],"fu-jiang-fire":["idle","front","ready","attack","air"],"fu-jiang-water":["idle","front","ready","attack","air"],"gu-sorcerer":["idle","front","ready","attack","air"],"celestial-keeper":["idle","front","ready","attack","air"],"cao-changqing":["air","idle","front","attack","ready"],"chen-zhibao":["attack","air","ready","front","idle"],"han-diaosi":["idle","front","ready","attack","air"],"shu-xiu":["air","attack","front","idle","ready"],"tuoba-bodhisattva":["front","attack","ready","idle","air"],"wang-xianzhi":["air","idle","front","attack","ready"],"chain_master":["air","attack","front","idle","ready"],"jujitsuka":["air","attack","front","idle","ready"],"ronin":["air","attack","front","idle","ready"],"shadow":["air","attack","front","idle","ready"],"wanderer":["air","attack","front","idle","ready"],"wu-liuding":["air","attack","front","idle","ready"],"xuanyuan-qingfeng":["air","attack","front","idle","ready"],"binding-adept":["idle","front","ready","attack","air"],"xuansu-remnant":["idle","front","ready","attack","air"],"dapan-remnant":["idle","front","ready","attack","air"],"lightness-adept":["idle","front","ready","attack","air"],"long-blade-master":["idle","front","ready","attack","air"],"mountain-stance":["idle","front","ready","attack","air"],"northern-archer":["idle","front","ready","attack","air"],"xuansu-host":["idle","front","ready","attack","air"],"river-retainer":["idle","front","ready","attack","air"],"sword-qi-marksman":["idle","front","ready","attack","air"],"mirror-adept":["idle","front","ready","attack","air"],"shield-guard":["idle","front","ready","attack","air"],"vessel-scholar":["idle","front","ready"],"shadow-agent":["idle","front","ready"],"imperial-guard":["idle","front","ready","attack","air"],"wudi-veteran":["idle","front","ready","attack"],"spear-vanguard":["idle","front","ready","attack","air"],"twin-blade-guard":["idle","front","ready","attack","air"],"chu-swordsman":["idle","front","ready","attack","air"],"sabre-officer":["idle","front","ready","attack","air"],"axe-warrior":["idle","front","ready","attack","air"],"elder-daoist":["idle","front","ready"],"wandering-swordmaster":["idle","front","ready","attack","air"],"rope-adept":["idle","front","ready","attack","air"],"spear-master":["idle","front","ready","attack","air"]});
const named = Object.freeze({"red-silk-seal":"red-silk-seal","fire-armour":"fu-jiang-fire","Fu Jiang:twins:gold":"fu-jiang-gold","Fu Jiang:twins:wood":"fu-jiang-wood","Fu Jiang:statue:earth":"fu-jiang-earth","chen":"chen-zhibao","cao":"cao-changqing","shu":"shu-xiu","han":"han-diaosi","wu":"wu-liuding","qingfeng":"xuanyuan-qingfeng","tuoba":"tuoba-bodhisattva","wang":"wang-xianzhi","xuansu-host":"xuansu-host","xuansu-remnant":"xuansu-remnant","dapan-remnant":"dapan-remnant"});
const factions = Object.freeze({"Fu Jiang":{"spike_charger":"fu-jiang-gold","shadow_charger":"fu-jiang-wood","rei":"fu-jiang-gold","baru":"fu-jiang-fire","shielder":"fu-jiang-earth","iwao":"fu-jiang-earth","guardian":"fu-jiang-earth","yari_master":"fu-jiang-wood","yumi_sniper":"fu-jiang-fire","ashigaru_archer":"fu-jiang-water"},"Gu":{"shielder":"gu-sorcerer","warden":"gu-sorcerer","kowa":"gu-sorcerer","baru":"gu-sorcerer","iwao":"gu-sorcerer","yumi_sniper":"gu-sorcerer","ashigaru_archer":"gu-sorcerer","summoner":"gu-sorcerer","shogun_summoner":"gu-sorcerer"},"Celestial":{"yumi_sniper":"celestial-keeper","ashigaru_archer":"celestial-keeper","kowa":"celestial-keeper","baru":"celestial-keeper","iwao":"celestial-keeper","warden":"celestial-keeper","shielder":"celestial-keeper","summoner":"celestial-keeper","shogun_summoner":"celestial-keeper"},"Beiliang":{"shielder":"shield-guard","iwao":"martial-adept","ashigaru":"sabre-officer","twin_tachi":"twin-blade-guard","spike_charger":"spear-vanguard","yari_master":"spear-vanguard","yumi_sniper":"northern-archer","ashigaru_archer":"northern-archer","guardian":"shield-guard","grappler":"rope-adept","shinobi":"shadow-agent","shadow_charger":"spear-vanguard","daisuke":"sabre-officer","rei":"spear-vanguard","baru":"northern-archer","strider":"lightness-adept"},"Chu":{"ashigaru":"chu-swordsman","daisuke":"chu-swordsman","strider":"lightness-adept"},"Restoration":{"ashigaru":"chu-swordsman","daisuke":"chu-swordsman","strider":"lightness-adept"},"Imperial":{"ashigaru":"imperial-guard","daisuke":"imperial-guard","shinobi":"shadow-agent","grappler":"rope-adept"},"Research":{"ashigaru":"imperial-guard","shinobi":"shadow-agent","grappler":"rope-adept"},"River Alliance":{"ashigaru":"river-retainer","daisuke":"river-retainer","grappler":"rope-adept","strider":"lightness-adept"},"School":{"ashigaru":"long-blade-master","twin_tachi":"mirror-adept","spike_charger":"spear-master","yari_master":"long-blade-master","yumi_sniper":"sword-qi-marksman","ashigaru_archer":"sword-qi-marksman","guardian":"mountain-stance","grappler":"binding-adept","strider":"lightness-adept","kabukai":"mirror-adept","shadow_charger":"spear-master","daisuke":"long-blade-master","rei":"spear-master","baru":"sword-qi-marksman","statue":"mountain-stance","sato":"mirror-adept","hideyoshi":"long-blade-master","nobunaga":"long-blade-master","ieyasu":"spear-master"},"Wu Clan":{"ashigaru":"long-blade-master","twin_tachi":"mirror-adept","spike_charger":"spear-master","yari_master":"long-blade-master","yumi_sniper":"sword-qi-marksman","ashigaru_archer":"sword-qi-marksman","guardian":"mountain-stance","grappler":"binding-adept","strider":"lightness-adept","kabukai":"mirror-adept","shadow_charger":"spear-master","daisuke":"long-blade-master","rei":"spear-master","baru":"sword-qi-marksman","statue":"mountain-stance","sato":"mirror-adept","hideyoshi":"long-blade-master","nobunaga":"long-blade-master","ieyasu":"spear-master"},"Mount Hui":{"ashigaru":"long-blade-master","twin_tachi":"mirror-adept","spike_charger":"spear-master","yari_master":"long-blade-master","yumi_sniper":"sword-qi-marksman","ashigaru_archer":"sword-qi-marksman","guardian":"mountain-stance","grappler":"binding-adept","strider":"lightness-adept","kabukai":"mirror-adept","shadow_charger":"spear-master","daisuke":"long-blade-master","rei":"spear-master","baru":"sword-qi-marksman","statue":"mountain-stance","sato":"mirror-adept","hideyoshi":"long-blade-master","nobunaga":"long-blade-master","ieyasu":"spear-master"},"Wudi City":{"ashigaru":"wudi-veteran","twin_tachi":"mirror-adept","spike_charger":"spear-master","yari_master":"long-blade-master","yumi_sniper":"sword-qi-marksman","ashigaru_archer":"sword-qi-marksman","guardian":"mountain-stance","grappler":"binding-adept","strider":"lightness-adept","kabukai":"mirror-adept","shadow_charger":"spear-master","daisuke":"wudi-veteran","rei":"spear-master","baru":"sword-qi-marksman","statue":"mountain-stance","sato":"mirror-adept","hideyoshi":"long-blade-master","nobunaga":"long-blade-master","ieyasu":"spear-master"},"Northern Mang":{"ashigaru":"wandering-swordmaster","daisuke":"axe-warrior","strider":"lightness-adept"},"Vessel":{"warden":"vessel-scholar","summoner":"vessel-scholar","shogun_summoner":"vessel-scholar"},"Longhu":{"warden":"elder-daoist","shielder":"elder-daoist","summoner":"elder-daoist","shogun_summoner":"elder-daoist","strider":"lightness-adept"}});
// Shared archetypes are explicit, presentation-only, and subordinate to existing faction-specific art.
// Never use a generic archetype for a named final boss/formation guardian.
const militaryRoles = Object.freeze({
 twin_tachi:'twin-blade-guard',spike_charger:'spear-vanguard',yari_master:'spear-vanguard',
 yumi_sniper:'northern-archer',ashigaru_archer:'northern-archer',guardian:'shield-guard',
 grappler:'rope-adept',shinobi:'shadow-agent',shielder:'shield-guard',warden:'binding-adept',
 strider:'lightness-adept',kabukai:'mirror-adept',shadow_charger:'spear-vanguard',
 blight_charger:'spear-vanguard',rei:'spear-vanguard',iwao:'martial-adept',baru:'northern-archer',
 twins:'spear-vanguard',fumiko:'shadow-agent',kowa:'binding-adept',sato:'mirror-adept',
 hideyoshi:'sabre-officer',nobunaga:'long-blade-master',ieyasu:'spear-vanguard',
 summoner:'binding-adept',shogun_summoner:'binding-adept'
});
const swordRoles = Object.freeze({
 ashigaru:'long-blade-master',twin_tachi:'mirror-adept',spike_charger:'spear-master',
 yari_master:'spear-master',yumi_sniper:'sword-qi-marksman',ashigaru_archer:'sword-qi-marksman',
 guardian:'mountain-stance',grappler:'binding-adept',shinobi:'shadow-agent',shielder:'binding-adept',
 warden:'binding-adept',strider:'lightness-adept',kabukai:'mirror-adept',
 shadow_charger:'spear-master',blight_charger:'spear-master',daisuke:'long-blade-master',
 rei:'spear-master',iwao:'mountain-stance',baru:'sword-qi-marksman',twins:'spear-master',
 fumiko:'shadow-agent',kowa:'binding-adept',sato:'mirror-adept',hideyoshi:'long-blade-master',
 nobunaga:'long-blade-master',ieyasu:'spear-master',summoner:'binding-adept',shogun_summoner:'binding-adept'
});
const ritualRoles = key=>({grappler:key,shielder:key,warden:key,yumi_sniper:key,ashigaru_archer:key,
 baru:key,kowa:key,summoner:key,shogun_summoner:key});
const sharedFactionRoles = Object.freeze({
 Beiliang:militaryRoles,
 Chu:{...militaryRoles,hideyoshi:'chu-swordsman',nobunaga:'chu-swordsman'},
 Restoration:{...militaryRoles,hideyoshi:'chu-swordsman',nobunaga:'chu-swordsman'},
 Imperial:{...militaryRoles,hideyoshi:'imperial-guard',nobunaga:'imperial-guard'},
 'River Alliance':{...militaryRoles,hideyoshi:'river-retainer',nobunaga:'river-retainer'},
 Research:{...militaryRoles,daisuke:'imperial-guard',hideyoshi:'imperial-guard',nobunaga:'imperial-guard',warden:'vessel-scholar',summoner:'vessel-scholar',shogun_summoner:'vessel-scholar',kowa:'vessel-scholar'},
 'Northern Mang':{...militaryRoles,hideyoshi:'wandering-swordmaster',nobunaga:'wandering-swordmaster'},
 Vessel:{...militaryRoles,ashigaru:'imperial-guard',daisuke:'imperial-guard',hideyoshi:'imperial-guard',nobunaga:'imperial-guard',...ritualRoles('vessel-scholar'),
 // The research scholar cannot replace an archer's weapon silhouette.
 yumi_sniper:'northern-archer',ashigaru_archer:'northern-archer',baru:'northern-archer',grappler:'rope-adept'},
 School:swordRoles,'Wu Clan':swordRoles,'Mount Hui':swordRoles,'Wudi City':swordRoles,
 Longhu:{...swordRoles,...ritualRoles('elder-daoist')},
 Gu:{...swordRoles,...ritualRoles('gu-sorcerer'),shinobi:'gu-sorcerer',fumiko:'gu-sorcerer'},
 Celestial:{...swordRoles,...ritualRoles('celestial-keeper')},
 'Fu Jiang':{blight_charger:'fu-jiang-wood',ieyasu:'fu-jiang-gold',kowa:'fu-jiang-earth'}
});
const heroes = new Set(['wanderer','ronin','shadow','jujitsuka','chain_master']);
export const refinedHeroSource=(hero,pose='idle')=>heroes.has(hero)?source(hero,pose):null;
function source(key,pose){const available=frames[key];if(!available)return null;
 const filePose=available.includes(pose)?pose:pose==='attack'&&available.includes('ready')?'ready':'idle';
 return new URL('./assets/refined/'+key+'-'+filePose+'.png',import.meta.url).href;
}
export function refinedEnemySource(profile,pose='idle'){
 if(!profile)return null;
 // Named identities have priority, and unmapped identities deliberately keep the original art.
 const [faction,role]=profile.key.split(':');
 const key=named[profile.key]??(role?factions[faction]?.[role]??sharedFactionRoles[faction]?.[role]:null);
 // Preserve the refined identity during a non-lethal fade rather than swapping to a cartoon.
 // This is a neutral front stance, not a newly drawn kneeling frame.
 return key?source(key,pose==='yield'?'front':pose):null;
}
export const refinedReady=typeof Image==='undefined'?Promise.resolve():Promise.allSettled([...heroes].flatMap(h=>frames[h].map(p=>{const i=new Image();i.src=source(h,p);return i.decode();})));
