import {refinedEnemySource} from './refined-art.mjs?v=story-sprites-1';
// Narrative SVG sprites: consistent 200x172 canvas, transparent background and shared foot line.
// Original stylised game artwork, not likenesses of television actors.
import {encounterFaction} from './narrative-enemies.mjs';
const palettes={
 Beiliang:['#51565b','#d5d5cc','#777f85'],Chu:['#6e6260','#ded8cc','#9a776a'],Imperial:['#464343','#b8b2a5','#a08055'],'Fu Jiang':['#6e3437','#d0b5a3','#a3684d'],'River Alliance':['#666663','#ccc9bd','#797e70'],Restoration:['#625452','#c8c0b6','#95706b'],Research:['#484c50','#bfc2c0','#687a80'],Gu:['#42443c','#c0c2ab','#7c8963'],School:['#696a67','#e0dfd6','#8e9590'],'Wu Clan':['#444e52','#e0e2dc','#879b9e'],'Mount Hui':['#58515f','#d7ceda','#8e779d'],Longhu:['#555c58','#d7d8ce','#8f9c87'],'Northern Mang':['#6a6054','#c3b8a6','#99856b'],Celestial:['#a3a6a0','#ecece4','#a9a48b'],'Wudi City':['#62625d','#deddd2','#9a9684'],Vessel:['#505653','#c0c5bc','#7d8c82']
};
const roleWeapon={ashigaru:'sabre',twin_tachi:'twin',spike_charger:'spear',yari_master:'spear',yumi_sniper:'bow',guardian:'shield',ashigaru_archer:'bow',grappler:'rope',shinobi:'dart',shielder:'seal',warden:'seal',strider:'sabre',kabukai:'sword',shadow_charger:'spear',daisuke:'sabre',rei:'spear',iwao:'staff',baru:'bow',twins:'spear',statue:'fist',fumiko:'dart',kowa:'seal',sato:'sword',hideyoshi:'sabre',nobunaga:'sword',ieyasu:'spear',shogun:'fist',corrupted_soul:'seal',summoner:'seal',shogun_summoner:'seal',swapper:'seal',blight_charger:'spear',corrupted_progeny:'seal'};
const named={
 'wanderer:1':{key:'chen',p:['#45474a','#f5f2e8','#a38a61'],head:'general',weapon:'spear',robe:'armour'},
 'wanderer:2':{key:'cao',p:['#555d65','#e1dcd2','#87827a'],head:'scholar',weapon:'chess',robe:'long'},
 'wanderer:3':{key:'fire-armour',p:['#713d36','#d0b7a0','#b76c49'],head:'mask',weapon:'fist',robe:'armour'},
 'wanderer:7':{key:'han',p:['#28272b','#bdb6b2','#a63042'],head:'eunuch',weapon:'silk',robe:'long'},
 'ronin:7':{key:'shu',p:['#39383a','#d7c8bb','#9b5c56'],head:'woman',weapon:'gu',robe:'long'},
 'shadow:2':{key:'wu',p:['#626b59','#e3e0d8','#9a8b70'],head:'swordsman',weapon:'sword',robe:'long'},
 'shadow:7':{key:'qingfeng',p:['#65526c','#ded2da','#9d7da6'],head:'woman',weapon:'sword',robe:'long'},
 'jujitsuka:6':{key:'tuoba',p:['#62584e','#cec4b1','#b39960'],head:'rugged',weapon:'fist',robe:'long'},
 'jujitsuka:7':{key:'xuansu-host',p:['#454954','#e1ddd2','#b29a67'],head:'young',weapon:'seal',robe:'long'},
 'chain_master:3':{key:'wu',p:['#626b59','#e3e0d8','#9a8b70'],head:'swordsman',weapon:'sword',robe:'long'},
 'chain_master:6':{key:'wang',p:['#e1dfd4','#faf8ed','#8d897d'],head:'elder',weapon:'fist',robe:'long'},
 'chain_master:7':{key:'wang',p:['#e1dfd4','#faf8ed','#8d897d'],head:'elder',weapon:'fist',robe:'long'}
};
const guardians={
 wanderer:{key:'red-silk-seal',p:['#514347','#c8bbb6','#ab3948'],head:'spirit',weapon:'silk',robe:'long'},
 ronin:{key:'gu-seal',p:['#505747','#d7d8bd','#8b9b63'],head:'spirit',weapon:'gu',robe:'long'},
 shadow:{key:'dapan-remnant',p:['#3e4859','#ded3d9','#92816c'],head:'elder',weapon:'seal',robe:'long'},
 jujitsuka:{key:'xuansu-remnant',p:['#777c70','#e5e7da','#9aab91'],head:'spirit',weapon:'seal',robe:'long'},
 chain_master:{key:'heavenly-immortal',p:['#a5a398','#f0eee1','#b9aa76'],head:'spirit',weapon:'sword',robe:'long'}
};
const cache=new Map();
export function narrativeSpriteProfile(run,a){
 if(!a||a.side==='player')return null;
 const f=encounterFaction(run);if(!f)return null;
 if(a.kind==='shogun'&&a.boss&&named[run.hero+':'+run.day])return {...named[run.hero+':'+run.day],phase:a.phase===2?2:1};
 if(a.kind==='corrupted_soul'&&guardians[run.hero])return {...guardians[run.hero],floating:true};
 if(['barricade','thorns','dummy','swapper'].includes(a.kind))return null;
 const p=palettes[f.prefix]??palettes.School;
 let weapon=roleWeapon[a.kind]??'sabre';
 if(['sword','daoist','spirit','sorcery','martial','construct'].includes(f.style)){
  if(weapon==='bow')weapon=f.style==='sword'?'flying':f.style==='sorcery'?'gu':f.style==='martial'?'fist':f.style==='construct'?'element':'seal';
  if(weapon==='dart'&&f.style==='sorcery')weapon='gu';
  if(weapon==='rope')weapon='seal';
 }
 let head=f.style==='construct'?'mask':f.prefix==='Northern Mang'?'frontier':f.style==='daoist'?'daoist':f.style==='spirit'?'spirit':f.style==='military'?'helmet':'swordsman';
 if(a.boss&&head==='helmet')head='general';
 const robe=['military','construct'].includes(f.style)?'armour':'long';
 const elemental=f.style==='construct'&&a.kind==='twins'?(String(a.id).endsWith(':1')?'wood':'gold'):f.style==='construct'&&a.kind==='statue'?'earth':null;
 const colors=elemental==='wood'?['#52674f','#d1d5bc','#81966a']:elemental==='gold'?['#807049','#e0d3a8','#b7a05c']:elemental==='earth'?['#76614c','#cdbca3','#9f825c']:p;
 return {key:a.kind==='shogun'&&a.boss?'trial-boss:'+run.hero+':'+run.day:f.prefix+':'+a.kind+(elemental?':'+elemental:''),p:colors,head,weapon,robe,boss:!!a.boss,phase:a.phase===2?2:1};
}
function draw(profile){
 const {p:[cloth,light,accent],head,weapon,robe,phase,floating}=profile;
 const ink='#292b2b',skin=head==='mask'?'#b8b1a7':head==='spirit'?'#dddcd3':'#d3c3b2';
 const hair=head==='elder'?'#d7d4c9':ink;
 const tall=head==='young'?false:true;
 const top=tall?27:37;
 const headArt={
 general:'<path d="M83 34L85 22L101 17L113 24L116 35Z"/><path d="M99 18Q94 4 109 7L113 12" fill="none"/>',
 helmet:'<path d="M83 35L86 24L104 21L116 29L116 36L109 34L106 45L103 34Z"/>',
 scholar:'<path d="M83 34L84 22L108 22L114 34Z"/><path d="M83 24L70 19M109 24L121 19" fill="none"/>',
 eunuch:'<path d="M83 35L84 19L112 19L116 35Z"/><path d="M82 25H116" fill="none" stroke="'+accent+'"/>',
 woman:'<path d="M81 39Q76 16 99 18Q119 20 116 43L110 38L107 27L92 29L87 47L80 67L76 66Z"/><path d="M97 20L101 11L106 19" fill="none" stroke="'+accent+'"/>',
 swordsman:'<path d="M82 35Q81 17 104 20L115 31L108 34L103 25L92 30L86 45Z"/><path d="M94 20L95 10L102 17" fill="none"/>',
 rugged:'<path d="M81 35Q80 20 98 19L115 30L109 35L103 25L91 29L86 45Z"/><path d="M94 21L96 11L104 14L106 21"/><path d="M88 48L98 61L108 54L111 47L105 50L98 53Z"/><path d="M87 25L108 22" stroke="'+accent+'" fill="none"/>',
 frontier:'<path d="M80 36L82 25L95 19L109 23L117 35Z"/><path d="M83 33L78 48L85 54L90 39M112 34L116 49L109 53" fill="'+accent+'"/>',
 daoist:'<path d="M83 35L88 20L108 20L115 35Z"/><path d="M97 20V10L103 10V20M84 30H114" fill="none"/>',
 young:'<path d="M82 36Q81 20 103 23L115 34L105 31L92 31L86 43Z"/>',
 elder:'<path d="M81 35Q80 17 102 19L115 31L107 31L103 24L91 28L87 45Z"/><path d="M91 46L101 66L108 49L106 56L101 58L96 53Z"/>',
 spirit:'<path d="M82 35Q84 16 101 19L116 34L107 31L103 24L89 31Z"/><path d="M81 32Q63 49 69 65M113 30Q130 48 125 67" fill="none" stroke="'+accent+'"/>',
 mask:'<path d="M81 37L83 22L96 17L111 22L118 37L111 51H88Z" fill="'+cloth+'"/><path d="M88 37L97 39M103 39L112 35M96 45H107" fill="none" stroke="'+light+'"/>'
 }[head]??'';
 const weapons={
 spear:'<path d="M119 88L179 35" stroke="'+ink+'" stroke-width="5"/><path d="M168 36L188 23L179 45L174 39Z" fill="'+light+'"/><path d="M161 45L166 57L155 51Z" fill="'+accent+'"/>',
 sabre:'<path d="M121 89Q153 70 176 40Q174 62 133 99Z" fill="'+light+'"/><path d="M119 84L133 100" stroke-width="4"/>',
 sword:'<path d="M123 91L169 40L178 30L173 46L131 99Z" fill="'+light+'"/><path d="M119 85L136 101" stroke-width="4"/>',
 twin:'<path d="M122 89L169 40L176 34L172 48L130 96Z M79 90L41 53L34 44L39 61L72 99Z" fill="'+light+'"/>',
 bow:'<path d="M147 49Q181 85 147 120L147 49M123 86H181" fill="none" stroke-width="3"/><path d="M181 86L172 81V91Z" fill="'+accent+'"/>',
 shield:'<path d="M123 68L150 77V100Q145 117 135 120Q121 112 116 100V77Z" fill="'+accent+'"/><path d="M135 79V110M122 90H146" fill="none" stroke="'+light+'"/>',
 rope:'<path d="M125 84Q160 64 166 90T144 110" fill="none" stroke="'+accent+'" stroke-width="3"/>',
 dart:'<path d="M127 84L152 73L157 74L153 79L129 90Z" fill="'+light+'"/>',
 staff:'<path d="M115 100L161 28" stroke-width="5"/><path d="M155 26L165 33" stroke="'+accent+'" stroke-width="6"/>',
 fist:'<path d="M120 72L134 67L140 74L137 87L124 92L117 83Z" fill="'+skin+'"/><path d="M122 74L128 79L135 74" fill="none"/>',
 seal:'<path d="M126 65L141 62L145 86L130 90Z" fill="#ddd5b7"/><path d="M132 69L138 68M135 69L137 83M132 77L141 75" fill="none" stroke="'+accent+'"/>',
 chess:'<circle cx="137" cy="78" r="7" fill="'+light+'"/><circle cx="156" cy="63" r="4" fill="'+cloth+'"/><circle cx="163" cy="88" r="4" fill="'+light+'"/>',
 silk:'<path d="M126 81Q150 35 190 65M126 83Q161 58 191 94M126 86Q154 111 190 83M123 87Q143 128 178 117" stroke="'+accent+'" fill="none" stroke-width="2.1"/>',
 gu:'<path d="M126 79Q147 48 161 71T177 89M126 85Q146 104 165 83" stroke="'+accent+'" fill="none" stroke-width="2"/><circle cx="165" cy="54" r="3" fill="'+accent+'"/><circle cx="174" cy="74" r="3" fill="'+accent+'"/>',
 flying:'<path d="M137 56L175 37L184 35L178 45L140 63Z" fill="'+light+'"/><path d="M132 51L143 68" stroke-width="3"/>',
 element:'<path d="M128 78Q152 51 179 76Q156 70 144 96Z" fill="'+accent+'" stroke="'+light+'"/>'
 }[weapon]??'';
 const armour=robe==='armour';
 const body=armour?'<path d="M79 57L105 55L119 65L118 105L108 114H84L76 103Z" fill="'+cloth+'"/><path d="M79 61L91 70L106 61L116 70L112 89H81Z" fill="'+accent+'"/><path d="M83 72H111M83 79H111M83 86H111M84 95H110" fill="none" stroke="'+light+'" stroke-width="2"/><path d="M78 100L66 130L88 127L96 112L105 127L127 130L116 100Z" fill="'+cloth+'"/>':'<path d="M79 56L102 54L118 66L112 100L130 145L103 141L96 126L85 145L64 146L80 100Z" fill="'+cloth+'"/><path d="M84 57L99 77L111 61L104 91L94 101L87 83Z" fill="'+light+'"/><path d="M79 99H115L113 106H78Z" fill="'+accent+'"/><path d="M93 107L79 139M103 110L116 139" stroke="'+light+'" fill="none" opacity=".6"/>';
 const phaseArt=phase===2?'<path d="M69 48Q53 87 65 133M122 45Q142 90 130 134" stroke="'+accent+'" stroke-width="2.5" fill="none" opacity=".8"/>':'';
 // Each pose uses the same canvas and foot baseline. Weapon and hand geometry move together.
 const pose=profile.pose??'idle';
 const gesture=weapon==='silk'||weapon==='gu'||weapon==='chess'||weapon==='seal'||weapon==='element';
 const unarmed=weapon==='fist';
 const attack=pose==='attack',ready=pose==='ready',air=pose==='air',front=pose==='front',yielding=pose==='yield';
 const extended=attack&&!(gesture||unarmed);
 const sleeve=yielding?'<path d="M80 60L70 82L81 105L88 98L82 79M113 62L123 82L115 103L107 97L113 79" fill="'+cloth+'"/>':
 attack?(gesture?'<path d="M80 60L59 50L50 64L69 79L83 77M113 62L130 51L147 62L142 72L113 80" fill="'+cloth+'"/>':
 unarmed?'<path d="M80 60L69 76L82 91L92 79L83 69M113 62L135 69L151 75L148 87L113 82" fill="'+cloth+'"/>':
 '<path d="M80 60L67 77L81 92L89 81L82 70M113 62L136 68L150 77L146 89L113 82" fill="'+cloth+'"/>'):
 front?'<path d="M80 60L66 77L90 96L96 87L79 76M113 62L127 78L107 96L101 87L115 76" fill="'+cloth+'"/>':
 ready?'<path d="M80 60L68 75L84 86L91 78L80 70M113 62L122 57L133 68L127 80L113 76" fill="'+cloth+'"/>':
 air?'<path d="M80 60L59 69L49 83L58 89L84 75M113 62L134 56L149 69L142 79L113 76" fill="'+cloth+'"/>':
 '<path d="M80 60L67 75L73 98L83 91L80 77M113 62L123 72L135 78L130 88L113 82" fill="'+cloth+'"/>';
 const hands=yielding?'<path d="M80 99L87 105L91 101L86 95Z M108 97L115 105L121 100L114 94Z"/>':
 attack?(gesture?'<path d="M48 59L55 55L62 60L59 67L50 69Z M143 60L152 58L156 65L148 71L141 67Z"/>':
 '<path d="M82 80L90 77L94 83L88 91Z M146 74L155 72L160 79L154 88L146 86Z"/>'):
 front?'<path d="M88 87L98 85L101 92L94 98Z M103 87L111 89L109 97L100 95Z"/>':
 ready?'<path d="M84 77L93 76L97 81L88 88Z M128 64L138 64L141 71L133 77Z"/>':
 air?'<path d="M48 80L57 77L61 85L55 91Z M143 66L153 65L157 73L149 79Z"/>':
 '<path d="M73 93L77 101L84 97L83 90Z M129 78L138 79L140 85L132 91L126 86Z"/>';
 const weaponTransform=yielding?'translate(-17 25) rotate(22 130 85)':attack?(gesture?'translate(15 -17)':unarmed?'translate(18 -2)':'translate(15 -5) rotate(22 130 85)'):front?'translate(-28 7) scale(.92 1)':ready?'translate(0 -12) rotate(-18 130 85)':air?'translate(13 -10) rotate(-10 130 85)':'';
 const posture=yielding?'translate(0 18) scale(1 .88)':air?'translate(0 -10)':attack&&!gesture?'rotate(4 100 142)':'';
 const extra=attack&&weapon==='silk'?'<path d="M145 67Q165 22 196 44M147 67Q172 58 195 83M148 67Q179 105 196 103" stroke="'+accent+'" fill="none" stroke-width="2"/>':
 attack&&weapon==='chess'?'<circle cx="53" cy="48" r="5" fill="'+light+'"/><circle cx="169" cy="32" r="4" fill="'+cloth+'"/>':
 front&&gesture?'<path d="M77 82Q100 67 123 82M77 103Q100 117 123 103" stroke="'+accent+'" fill="none" stroke-width="2"/>':'';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 172" width="200" height="172"><g stroke="'+ink+'" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">'+(floating?'<path d="M64 150Q98 159 132 150M76 156Q100 163 124 156" stroke="'+accent+'" fill="none" opacity=".6"/>':'<path d="M75 126L90 126L90 151L81 157H65L65 151L76 147ZM103 126L116 126L123 151L134 153V158H113L105 149Z" fill="'+ink+'"/>')+'<g transform="'+posture+'">'+phaseArt+body+sleeve+'<g fill="'+skin+'">'+hands+'</g><path d="M94 48V57L102 64L107 56V48Z" fill="'+skin+'"/><g transform="translate(0 '+(top-27)+')"><path d="M86 29L109 28L114 38L108 50L98 54L88 48L83 39Z" fill="'+skin+'"/><g fill="'+hair+'">'+headArt+'</g>'+(head==='mask'?'':'<path d="M101 38H109M106 46L110 45" fill="none" stroke-width="1.5"/>')+'</g><g transform="'+weaponTransform+'">'+weapons+'</g>'+extra+'</g></g></svg>';
}
export function narrativeSpriteSource(run,a,pose='idle'){
 const profile=narrativeSpriteProfile(run,a);if(!profile)return null;
 const refined=refinedEnemySource(profile,pose);if(refined)return refined;
 profile.pose=pose;
 const key=profile.key+':'+(profile.phase??1)+':'+pose;
 if(!cache.has(key))cache.set(key,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(draw(profile)));
 return cache.get(key);
}

