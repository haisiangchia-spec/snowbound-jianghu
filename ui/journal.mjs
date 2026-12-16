import {clearedTrials,storyTrial,correspondence,knowledgeBefore} from './story.mjs';
import {order,chapters} from './story-data.mjs';
import {routeDistricts} from './story-routes.mjs';
export const primer=[
 ['The divided empire','Xu Xiao conquered Western Chu for Liyang and commands Northern Liang’s formidable army. The imperial court fears his household. His son Xu Fengnian concealed his talent behind a reputation for indulgence before travelling the Jianghu and accepting his responsibilities as heir.'],
 ['Family and loyalty','Xu Fengnian’s mother Wu Su was a renowned swordswoman whose death concealed an imperial conspiracy. His sisters Xu Zhihu and Xu Weixiong and younger brother Xu Longxiang remain central to his life. Jiang Ni, the orphaned princess of conquered Chu, grew up in his household; their affection conflicts with her duty to restore her kingdom. Qingniao protects him as a deathsworn guard.'],
 ['The journey’s end','The deaths of Old Huang and other companions hardened Xu’s resolve. With guidance from Li Chungang and assistance from Deng Tai’e, he survived the dangers of Martial Emperor City. His family and allies united against Zhao Kai and Han Diaosi, who sought to provoke conflict with Northern Liang. Both antagonists fell. Jiang Ni departed with Cao Changqing to pursue Chu’s future.'],
 ['Our continuation','This game begins after the television series. Missing families, altered martial teachings and disturbances in sword intent draw five warriors into separate investigations. Their choices and discoveries will connect their stories. The new conspiracy is original to this game.']
];
const p=(id,name,zh,faction,background,links,notes=[])=>({id,name,zh,faction,background,links,notes});
export const profiles=[
p('wanderer','Xu Fengnian','徐凤年','Northern Liang','Xu Xiao’s heir. Once thought a wastrel, he concealed his ability while learning the cost of power through travel, loss and martial training.','Xu Xiao: father · Wu Su: mother · Jiang Ni: beloved · Qingniao: guard',[['wanderer',7,'Recovered the imperial ledger and exposed the revenant.']]),
p('ronin','Qingniao','青鸟','Northern Liang','A quiet, disciplined deathsworn spear fighter assigned to protect Xu Fengnian. She nearly died defending him during his travels.','Xu Fengnian: charge · Ning Emei: fellow warrior',[['ronin',4,'Found her childhood companion Bai Yu alive.'],['ronin',7,'Freed the remaining captives and chose her own future.']]),
p('shadow','Nangong Pushe','南宫仆射','Independent','A gifted Northern Mang bladeswoman who sought access to Tingchao Pavilion’s martial library and aspires to become peerless.','Xu Fengnian: ally · Tingchao Pavilion: place of study',[['shadow',7,'Uncovered the source of the forbidden inheritance.']]),
p('jujitsuka','Xu Longxiang','徐龙象','Longhu / Northern Liang','Xu Fengnian’s younger brother, called Huangman’er. Born with unusual physical strength, he became Zhao Xituan’s disciple.','Xu Fengnian: brother · Zhao Xituan: master · Xu Zhihu and Xu Weixiong: sisters',[['jujitsuka',7,'Destroyed the central anchor and rescued its host.']]),
p('chain_master','Deng Tai’e','邓太阿','Independent','The Peach Blossom Sword God. A supreme swordsman associated with the Wu family who helped Xu Fengnian in gratitude to Wu Su.','Wu Su: benefactor · Wang Xianzhi: martial peer',[['chain_master',7,'Recovered the final reversal pattern.']]),
p('jiang-ni','Jiang Ni','姜泥','Western Chu','The surviving princess of conquered Western Chu, raised in the Xu household. Her affection for Xu Fengnian cannot erase the destruction of her kingdom.','Xu Fengnian: beloved · Cao Changqing: protector'),
p('xu-xiao','Xu Xiao','徐骁','Northern Liang','The formidable general who conquered rival kingdoms for Liyang. His military power makes his family both indispensable and feared.','Wu Su: late wife · Xu Fengnian: heir',[['wanderer',6,'Acknowledged the withdrawal of agents to protect his sons.']]),
p('wu-su','Wu Su','吴素','Northern Liang / Wu Sword Tomb','Xu Xiao’s late wife, a celebrated swordswoman. Her death and the circumstances surrounding it shaped her children’s lives.','Xu Fengnian: son · Deng Tai’e: beneficiary'),
p('ning-emei','Ning Emei','宁峨眉','Northern Liang','A stern, loyal military officer who commanded the Fengzi Battalion and escorted Xu Fengnian.','Xu Fengnian: young lord · Qingniao: fellow warrior',[['ronin',4,'Refused to abandon prisoners despite orders to withdraw.']]),
p('shu-xiu','Shu Xiu','舒羞','Independent','A resourceful practitioner of Southern Border arts who accompanied Xu Fengnian and once infiltrated Zhao Kai’s circle.','Xu Fengnian: former employer · Ning Emei: acquaintance',[['ronin',6,'Documents expose her involvement in the recruitment exchange.'],['ronin',7,'Survived the confrontation and disclosed the scripture network.']]),
p('qingfeng','Xuanyuan Qingfeng','轩辕青锋','Mount Hui','Heiress of the Xuanyuan household. Her father Jingcheng sacrificed himself to overthrow the family patriarch Dapan.','Jingcheng: father · Xu Fengnian: ally',[['shadow',7,'Admitted reconstructing the forbidden cultivation; survived the confrontation.']]),
p('chen','Chen Zhibao','陈芝豹','Northern Liang','A renowned white-clad general and powerful protégé of Xu Xiao. His military reputation rivals that of the young heir.','Xu Xiao: patron · Xu Fengnian: political rival',[['wanderer',1,'Yielded passage after a formal challenge.']]),
p('cao','Cao Changqing','曹长卿','Western Chu','An exceptionally powerful scholar and loyalist of the fallen kingdom, devoted to restoring Chu and protecting its princess.','Jiang Ni: princess · Xu Fengnian: uneasy ally'),
p('hong','Hong Xixiang','洪洗象','Wudang','A young Daoist with a deep attachment to Xu Zhihu, long constrained by his obligations to Wudang.','Xu Zhihu: beloved · Wudang: school',[['jujitsuka',5,'Sacrificed his present existence to open a passage for Xu Zhihu.']]),
p('zhihu','Xu Zhihu','徐脂虎','Xu household','Xu Fengnian’s eldest sister, married away from Northern Liang. Her affection for Hong Xixiang survived their separation.','Hong Xixiang: beloved · Xu siblings: family',[['jujitsuka',5,'Died to the mortal world.']]),
p('weixiong','Xu Weixiong','徐渭熊','Shangyin Academy','Xu Fengnian’s formidable elder sister, educated at Shangyin Academy. Her discipline and political intelligence contrast with his outward irreverence.','Xu siblings: family'),
p('xituan','Zhao Xituan','赵希抟','Longhu','A senior Daoist of Mount Longhu who took Xu Longxiang as his disciple and promised to protect him.','Xu Longxiang: disciple'),
p('xuansu','Zhao Xuansu','赵宣素','Longhu','An ancient Daoist master who appeared in youthful form and was defeated during the Martial Emperor City events.','Longhu: lineage',[['jujitsuka',7,'His reconstructed imprint was dispersed; the possessed disciple survived.']]),
p('han','Han Diaosi','韩貂寺','Liyang court','A feared imperial eunuch and martial master, associated with red silk and Zhao Kai. Defeated at the end of the television series.','Zhao Kai: protégé · Xu Fengnian: enemy',[['wanderer',7,'His reanimated remains and sustaining formation were destroyed.']]),
p('wu-liuding','Wu Liuding','吴六鼎','Wu Sword Tomb','The young Sword Crown of the Wu family, travelling with his sword attendant Cuihua.','Cuihua: sword attendant',[['shadow',2,'Yielded to Nangong after a challenge.'],['chain_master',5,'Chose to leave the Sword Tomb with Cuihua.']]),
p('cuihua','Cuihua','翠花','Wu Sword Tomb','Wu Liuding’s skilled sword attendant and constant travelling companion.','Wu Liuding: companion',[['chain_master',5,'Left the Sword Tomb by choice.']]),
p('wang','Wang Xianzhi','王仙芝','Martial Emperor City','One of the foremost martial masters of the age, whose city draws challengers seeking to test their cultivation.','Deng Tai’e: martial peer · Li Chungang: rival'),
p('li','Li Chungang','李淳罡','Independent','An elderly sword master who accompanied and taught Xu Fengnian, famed for his extraordinary sword intent.','Xu Fengnian: student · Wang Xianzhi: rival'),
p('zhao-kai','Zhao Kai','赵楷','Liyang court','An imperial son and disciple of Han Diaosi who wielded five talisman armours and sought to provoke a succession crisis. Fell at the series finale.','Han Diaosi: master'),
p('dapan','Xuanyuan Dapan','轩辕大磐','Mount Hui','The former patriarch of the Xuanyuan household, defeated by Jingcheng’s self-sacrifice.','Qingfeng: descendant · Jingcheng: opponent',[['shadow',7,'His remaining martial imprint was dispersed.']]),
p('jingcheng','Xuanyuan Jingcheng','轩辕敬城','Mount Hui','A scholar and Qingfeng’s father who sacrificed his life to end Dapan’s domination of the household.','Qingfeng: daughter'),
p('zhao-huangchao','Zhao Huangchao','赵黄巢','Liyang / Daoist lineage','A reclusive Daoist associated with the imperial clan and its interest in martial fortune.','Liyang: imperial lineage',[['wanderer',7,'His authorisation appears on the recovered ledger.']]),
p('tuoba','Tuoba Bodhisattva','拓跋菩萨','Northern Mang','A formidable Northern Mang military master whose unassuming appearance conceals extraordinary martial prowess.','Northern Mang: military allegiance'),
p('bai-yu','Bai Yu','白玉','Original campaign character','A former deathsworn companion from Qingniao’s childhood.','Qingniao: childhood companion',[['ronin',4,'Located alive.'],['ronin',7,'Freed and able to testify.']]),
p('lin-yue','Lin Yue','林月','Original campaign character','A young practitioner struggling to improve her cultivation.','Nangong: acquaintance',[['shadow',5,'Abandoned the altered form after learning its cost.']]),
p('a-shan','A-Shan','阿山','Original campaign character','A young swordsman accompanying Deng Tai’e.','Deng: mentor',[['chain_master',4,'Rejected the price of sanctioned ascension.']])
];
const introduced={'tuoba':['jujitsuka',6],'bai-yu':['ronin',2],'lin-yue':['shadow',1],'a-shan':['chain_master',1]};
export function visibleProfiles(s){return profiles.filter(p=>!introduced[p.id]||clearedTrials(s,introduced[p.id][0])>=introduced[p.id][1]).map(p=>({...p,notes:p.notes.filter(([h,d])=>clearedTrials(s,h)>=d).map(x=>x[2])}));}
export const factions=[
 ['Northern Liang','The Xu household’s northern military territory; a vital defence against Northern Mang and a source of imperial anxiety.'],
 ['Western Chu','A conquered kingdom whose surviving loyalists look to Jiang Ni for restoration.'],
 ['Liyang','The ruling empire; its court balances reliance on Northern Liang against fear of its army.'],
 ['Northern Mang','The northern rival power, home to formidable martial traditions.'],
 ['Wudang','A Daoist mountain school associated with Hong Xixiang and internal cultivation.'],
 ['Longhu','A major Daoist establishment with close links to the imperial court; Zhao Xituan teaches Xu Longxiang here.'],
 ['Wu Sword Tomb','An ancestral sword lineage with strict traditions and a long history of martial excellence.'],
 ['Mount Hui','The Xuanyuan household’s mountain estate, inherited by Qingfeng after Jingcheng’s sacrifice.'],
 ['Martial Emperor City','Wang Xianzhi’s seat and a destination for formidable martial challengers.'],
 ['Shangyin Academy','A prestigious centre of learning associated with Xu Weixiong.']
];
export function journalLocations(s){const places=new Map();for(const r of s.records??[])for(const p of r.places??[])places.set(p.place,{...p,hero:r.hero,day:r.day});return [...places.values()];}
export function journalChronicle(s){return (s.records??[]).map((r,i)=>({index:i+1,hero:r.hero,day:r.day,title:storyTrial(r.hero,r.day)[0],text:storyTrial(r.hero,r.day)[2],letter:correspondence(knowledgeBefore(s,r.hero,r.day),r.hero,r.day),choice:r.day===7&&Object.hasOwn(s.choices,r.hero)?chapters[order.indexOf(r.hero)].options[s.choices[r.hero]]:null}));}
