// Shared artwork selection for narrative and combat. District names take precedence.
const groups={
'northern-garrison':['Northern Liang Garrison','Lieutenant’s Garrison','Armour Depot District'],
'western-chu-camp':['Western Chu Camp'],
'handler-estate':['River Estate','Handler’s Estate'],
'marketplace':['Restoration Broker’s Quarter'],
'imperial-headquarters':['Imperial Headquarters'],
'courier-station':['Courier Station'],
'prison':['Prisoner Transit Station'],
'apothecary':['Treatment Compound','Medicine Depot'],
'research-compound':['Regional Research Compound','Central Research Compound','Experimental Storage Compound'],
'manual-collector-estate':['Manual Collector’s Estate'],
'wu-sword-tomb':['Wu Sword Tomb','Sword Crown’s Grounds'],
'library':['Manuscript School','Correspondence Archive','Covenant Archive'],
'jingcheng-study':['Jingcheng’s Study Grounds','Mount Hui Estate'],
'great-snowfield':['Great Snowfield Estate'],
'longhu':['Longhu Foothills','Longhu Examination Grounds','Longhu Restricted Precinct'],
'ancestral-sanctuary':['Celestial Passage Grounds','Longhu Ancestral Grounds'],
'northern-grassland':['Northern Envoy’s Camp'],
'coastal-relay':['Coastal Relay Grounds'],
'sword-forge':['Thirteenth Sword Forge Grounds'],
'martial-emperor-city':['Martial Emperor City'],
'tingchao-pavilion':['Tingchao Pavilion'],
'northern-liang-residence':['Northern Liang Prince’s Residence','Northern Liang Residence'],
'wudang':['Wudang Mountain'],
'reed-marsh':['Reed Marsh'],
'shangyin-academy':['Shangyin Academy']
};
const norm=s=>String(s??'').toLowerCase().replace(/[’‘]/g,"'").trim();
const names=new Map(Object.entries(groups).flatMap(([id,ns])=>ns.map(n=>[norm(n),id])));
const regions={'Bamboo Grove':'wudang','Whispering Caves':'prison','Hibiku Wastelands':'northern-grassland','Moonlit Port':'coastal-relay','Spirit Gateway':'longhu','Forsaken Grounds':'great-snowfield','Hot Springs':'apothecary','Theatre of Illusions':'wu-sword-tomb',"Hideyoshi's Keep":'handler-estate',"Nobunaga's Fortress":'northern-garrison',"Ieyasu's Garden":'jingcheng-study',"The Shogun's Castle":'imperial-headquarters','Crimson Shrine':'ancestral-sanctuary'};
export function landscapeKey(region,place=''){
 const p=norm(place).split(/\s+—\s+/)[0];
 return names.get(p)??[...names].sort((a,b)=>b[0].length-a[0].length).find(([n])=>p.startsWith(n+' '))?.[1]??regions[region]??'courier-station';
}
export function landscapeUrl(key,combat=false){return new URL('./assets/landscapes/'+key+(combat?'-combat':'')+'.webp',import.meta.url).href;}
const snow=new Set(['northern-garrison','northern-grassland','northern-liang-residence','western-chu-camp']);
const water=new Set(['coastal-relay','shangyin-academy','tingchao-pavilion']);
export function landscapeMotion(key){return snow.has(key)?'snow':key==='great-snowfield'?'rain':water.has(key)?'mist':key==='reed-marsh'?'wind':'none';}
