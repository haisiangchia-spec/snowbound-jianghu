// Decorative district-specific ink motifs. No gameplay dependencies.
const groups=[
 ['garrison','chu','armour','river','market','garrison','imperial'],
 ['courier','prison','medicine','estate','medicine','research','research'],
 ['library','sword','library','archive','study','mount','snow'],
 ['mount','temple','temple','research','celestial','frontier','temple'],
 ['coast','sword','sword','forge','archive','city','city']
];
const districts=[
 ['Northern Liang Garrison','Western Chu Camp','Armour Depot District','River Estate','Restoration Broker’s Quarter','Lieutenant’s Garrison','Imperial Headquarters'],
 ['Courier Station','Prisoner Transit Station','Treatment Compound','Handler’s Estate','Medicine Depot','Regional Research Compound','Central Research Compound'],
 ['Manual Collector’s Estate','Wu Sword Tomb','Manuscript School','Correspondence Archive','Jingcheng’s Study Grounds','Mount Hui Estate','Great Snowfield Estate'],
 ['Longhu Foothills','Longhu Examination Grounds','Longhu Restricted Precinct','Experimental Storage Compound','Celestial Passage Grounds','Northern Envoy’s Camp','Longhu Ancestral Grounds'],
 ['Coastal Relay Grounds','Wu Sword Tomb','Sword Crown’s Grounds','Thirteenth Sword Forge Grounds','Covenant Archive','Martial Emperor City','Martial Emperor City']
];
const known=new Map(districts.flatMap((row,i)=>row.map((name,j)=>[name,groups[i][j]])));
export const districtNames=Object.freeze([...known.keys()]);
export function districtStyle(place=''){const name=String(place).split(' — ')[0];return known.get(name)??(/snow|mount hui/i.test(name)?'snow':/longhu|wudang/i.test(name)?'temple':/sword|tomb/i.test(name)?'sword':/imperial|palace/i.test(name)?'imperial':/martial emperor|wudi/i.test(name)?'city':/river|ferry|coast/i.test(name)?'river':null);}
const stroke=(d,extra='')=>'<path d="'+d+'" fill="none" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
const wash=(d,opacity=.13)=>'<path d="'+d+'" fill="#414744" opacity="'+opacity+'"/>';
const tree=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+stroke('M0 0Q-8-40 5-87M-2-24Q-22-37-38-34M1-40Q28-58 42-53M3-58Q-16-76-27-67','stroke-width="3"')+wash('M-48-34Q-34-60-7-40Q-20-24-48-34M3-54Q18-77 49-56Q31-45 3-54M-32-70Q-17-89 6-72L-4-63Z',.35)+'</g>';
const ridge=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+wash('M0 110Q18 90 38 49L65 25 84 4 100 36 126 59 143 43 180 98 220 110Z',.18)+stroke('M9 103L40 55 65 28 84 4 101 37M58 90L76 49 88 34M120 100L143 43 181 98','stroke-width="1.6" opacity=".55"')+'</g>';
const roof=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+wash('M-4 32Q22 24 36 0H118Q133 24 158 32L140 38H14Z',.36)+stroke('M-4 32Q22 24 36 0H118Q133 24 158 32M14 38H140V100H14ZM28 39V100M72 39V100M112 39V100M5 101H150M46 3L29 30M65 3L56 30M88 3L90 30M108 3L125 30','stroke-width="2"')+'</g>';
const standard=(x,y)=>'<g transform="translate('+x+' '+y+')" class="ink-motion ink-sway" style="transform-origin:0px 0px">'+stroke('M0 0V76M0 6H38L32 23 40 36H0','stroke-width="2.2"')+wash('M1 6H38L32 23 40 36H1Z',.28)+'</g>';
const swords=()=>[30,65,105,815,854,905].map((x,i)=>'<g transform="translate('+x+' '+(156-i%3*13)+') rotate('+(-15+i*6)+')">'+stroke('M0 10V-47L-3-39M-8-12H8','stroke-width="2.5"')+'</g>').join('');
const shelves=()=>stroke('M20 63H185V155H20ZM20 92H185M20 123H185M775 63H935V155H775ZM775 92H935M775 123H935','stroke-width="2.5"')+Array.from({length:12},(_,i)=>stroke('M'+(25+i*13)+' 67v21m0 9v21m0 10v21M'+(780+i*12)+' 67v21m0 9v21m0 10v21','opacity=".5"')).join('');
const waters=()=>stroke('M0 125Q90 114 170 125T350 125T530 125T710 125T960 125M0 151Q90 145 170 151T350 151T530 151T710 151T960 151','opacity=".45"')+wash('M30 122L179 122 151 139H55Z',.35)+stroke('M100 122V57L153 116H100','stroke-width="1.8"');
const snow=()=>'<g class="ink-motion ink-snow">'+Array.from({length:23},(_,i)=>'<circle cx="'+((i*137+19)%960)+'" cy="'+((i*37+11)%150)+'" r="'+(1+i%2)+'" fill="#66737a" opacity=".35"/>').join('')+'</g>';
const jars=()=>[32,73,118,803,852,901].map((x,i)=>'<g transform="translate('+x+' '+(146-i%2*12)+')">'+wash('M-13 0Q-18-22-8-30H8Q18-22 13 0Z',.24)+stroke('M-13 0Q-18-22-8-30H8Q18-22 13 0ZM-10-31H10','stroke-width="1.6"')+'</g>').join('');
export function districtInk(place){const type=districtStyle(place);if(!type)return '';const mountain=ridge(0,5,1.4)+ridge(690,-5,1.25),walls=roof(35,47,1.05)+roof(755,47,1.05),trees=tree(63,164,1.2)+tree(886,160,1.1);
const motifs={
garrison:mountain+standard(65,62)+standard(865,55)+snow(),chu:waters()+roof(760,55,.9)+tree(65,162),armour:walls+swords(),river:waters()+tree(880,155)+roof(745,55,.8),market:roof(20,42,1.1)+roof(760,42,1.1)+standard(810,50),imperial:roof(5,25,1.45)+roof(735,25,1.45)+standard(85,40),
courier:mountain+roof(720,76,.7)+standard(60,60),prison:stroke('M20 34H190V158H20ZM770 34H940V158H770Z','stroke-width="3"')+Array.from({length:8},(_,i)=>stroke('M'+(35+i*19)+' 36V156M'+(785+i*19)+' 36V156','stroke-width="2.5"')).join(''),medicine:roof(25,47,1)+jars(),estate:walls+trees,research:walls+jars()+stroke('M40 58L110 25 180 58 110 91ZM780 58L850 25 920 58 850 91Z','opacity=".45"'),library:shelves(),archive:shelves()+roof(5,13,.9),study:trees+roof(740,55,.85),sword:mountain+swords(),mount:mountain+trees,snow:mountain+trees+snow(),temple:mountain+roof(33,45,.95)+roof(760,35,1.05)+trees,celestial:mountain+stroke('M60 109Q120 10 180 109M780 109Q840 10 900 109','stroke-width="3" opacity=".5"'),frontier:mountain+standard(70,58)+standard(855,48),coast:waters()+ridge(700,5,1.1),forge:swords()+roof(735,35,1.15),city:roof(0,34,1.3)+roof(750,34,1.3)+roof(100,77,.7)};
return '<g class="district-ink" data-district="'+type+'" stroke="#343a37" fill="none">'+(motifs[type]??'')+'</g>';}
export function inkWash(){return '<g aria-hidden="true">'+ridge(0,15,1.65)+ridge(610,4,1.65)+wash('M0 155Q180 122 315 152T650 149T960 155V180H0Z',.07)+stroke('M0 165Q145 150 260 166M720 164Q830 151 960 164','stroke="#4d524e" opacity=".25"')+'</g>';}
