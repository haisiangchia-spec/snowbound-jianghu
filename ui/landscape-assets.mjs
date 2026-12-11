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
'longhu':['Longhu Mountain','Mount Longhu','Longhu Foothills','Longhu Examination Grounds','Longhu Restricted Precinct'],
'ancestral-sanctuary':['Celestial Passage Grounds','Longhu Ancestral Grounds'],
'northern-grassland':['Northern Envoy’s Camp','Northern Liang Outskirts'],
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

 // Coordinates refer to the full 2:1 narrative master; combat uses its top crop.
 const details={
 'ancestral-sanctuary':['smoke',49,58],
 'jingcheng-study':['smoke',35,65],
 'library':['smoke',20,64],
 'sword-forge':['fire',17,47],
 'research-compound':['smoke',69,48],
 'prison':['fire',40,24],
 'handler-estate':['smoke',14,57],
 'apothecary':['lantern',30,35],
 'marketplace':['lantern',20,37],
 'courier-station':['lantern',29,43],
 'imperial-headquarters':['fire',42,68],
 'longhu':['smoke',76,65],
 'coastal-relay':['ripples',78,72],
 'shangyin-academy':['ripples',64,85],
 'tingchao-pavilion':['ripples',74,81],
 'reed-marsh':['leaves',28,37],
 'wudang':['leaves',12,22],
 'wu-sword-tomb':['leaves',27,12],
 'manual-collector-estate':['mist',65,40],
 'martial-emperor-city':['leaves',20,12]
 };
 export function landscapeDetail(key,combat=false){
 const d=details[key];if(!d)return '';
 const [kind,x,y]=d;
 // Combat assets crop the top 66% of the master. Never animate within the white band.
 const top=combat?y/0.66:y;
 if(combat&&top>42)return '';
 return '<span aria-hidden="true" class="landscape-detail detail-'+kind+'" style="--detail-x:'+x+'%;--detail-y:'+top+'%"></span>';
 }

// Finale artwork follows the narrative focus, with branch-specific epilogues.
const finalePlaces=['Tingchao Pavilion','Imperial Headquarters','Longhu Mountain','Martial Emperor City','Northern Liang Outskirts'];
const epiloguePlaces={wanderer:['Western Chu Camp','Northern Liang Prince’s Residence','Courier Station'],ronin:['River Estate','River Estate','Courier Station'],shadow:['Handler’s Estate','Correspondence Archive','Manuscript School'],jujitsuka:['Northern Liang Prince’s Residence','Longhu Mountain','Northern Liang Outskirts'],chain_master:['Wu Sword Tomb','Tingchao Pavilion','Imperial Headquarters']};
export function finaleLandscapePlace(index,hero,choice){return hero?epiloguePlaces[hero]?.[choice]??'Tingchao Pavilion':finalePlaces[index]??'Tingchao Pavilion';}
