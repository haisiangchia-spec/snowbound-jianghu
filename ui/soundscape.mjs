import {createMusicPlayer} from './music.mjs';
// Original procedural wuxia sound palette. No external samples or music.
// Each layer: [wave/filter, start Hz, end Hz, seconds, gain, offset seconds].
const n=(f,d,g,o=0,end=f)=>['noise',f,end,d,g,o];
const t=(w,f,end,d,g,o=0)=>[w,f,end,d,g,o];
export const palette=Object.freeze({
 silkWhip:[n(4200,.075,.12,0,1100),t('sine',1880,720,.12,.045),n(2900,.07,.07,.055,650)],
 chessQi:[t('triangle',1180,680,.045,.085),t('sine',440,660,.18,.055,.025),t('sine',880,1320,.15,.03,.035)],
 guCast:[n(1450,.13,.07,0,330),t('triangle',185,148,.17,.055),t('sine',197,151,.16,.035,.025)],
 talisman:[n(2350,.055,.085,0,900),t('sine',830,815,.25,.065),t('sine',1327,1301,.18,.035)],
 elementalFire:[n(650,.18,.14,0,2400),t('triangle',180,70,.15,.06)],
 elementalWater:[n(2100,.18,.09,0,430),t('sine',290,115,.17,.07)],
 armourStrike:[n(1200,.075,.12),t('triangle',270,95,.17,.13),t('sine',990,810,.12,.045)],
 palmForce:[t('sine',145,52,.23,.16),n(590,.15,.15,0,240)],
 celestialQi:[t('sine',523,784,.23,.065),t('sine',784,1176,.23,.045,.02),t('sine',1046,1568,.19,.025,.035)],
 groundExchange:[n(850,.13,.085,0,350),n(440,.085,.065,.07)],
 qiExchange:[t('sine',490,735,.15,.055),t('sine',735,490,.19,.045,.035),n(1200,.13,.055,0,700)],
 yielding:[t('triangle',320,245,.12,.045),n(520,.10,.05)],
 step:[n(460,.065,.15),t('sine',110,65,.055,.06)],
 turn:[n(1350,.10,.10,0,650)],
 swap:[n(1700,.17,.15,0,450),n(750,.18,.09,.035,2100)],
 leap:[n(700,.23,.13,0,2400)],
 land:[n(420,.075,.13),t('sine',130,65,.08,.08)],
 slide:[n(620,.16,.13,0,260)],
 slash:[n(3200,.12,.20,0,850),t('triangle',1350,670,.09,.045)],
 heavy:[n(1900,.20,.23,0,430),t('triangle',520,160,.18,.08)],
 spear:[n(2400,.14,.17,0,4700),t('sine',1100,1850,.11,.055)],
 twin:[n(3600,.085,.16,0,1000),n(2900,.10,.16,.075,900)],
 staff:[n(1000,.095,.16),t('triangle',260,135,.13,.12)],
 arrow:[t('triangle',640,210,.055,.12),n(2900,.16,.09,.025,1250)],
 swordFlight:[t('sine',980,1540,.23,.07),t('sine',1475,2310,.22,.035),n(2400,.19,.10)],
 chain:[n(3100,.045,.13),t('triangle',1350,800,.065,.08),n(2200,.04,.12,.065),n(3300,.04,.10,.13)],
 qi:[n(850,.23,.15,0,290),t('sine',155,62,.23,.17)],
 swordQi:[n(2600,.24,.19,0,540),t('triangle',660,330,.25,.08),t('sine',1320,660,.25,.045)],
 cultivate:[t('sine',85,160,.16,.12),n(330,.15,.08,0,1300)],
 cultivateSword:[t('sine',330,490,.16,.07),t('sine',660,980,.16,.045),n(850,.14,.06)],
 hit:[n(1100,.11,.22),t('sine',210,80,.13,.13)],
 heavyHit:[n(680,.19,.23),t('sine',135,48,.22,.19)],
 hurt:[n(580,.15,.18),t('triangle',160,54,.18,.13)],
 block:[t('triangle',1550,850,.18,.10),t('sine',2310,1500,.16,.05),n(3200,.08,.12)],
 death:[n(350,.23,.15),t('sine',160,55,.29,.09)],
 spawn:[t('triangle',140,90,.15,.08),n(550,.09,.10,.08)],
 queue:[t('triangle',660,340,.055,.08),n(1400,.035,.07)],
 remove:[t('triangle',390,180,.05,.06)],
 execute:[t('triangle',230,145,.07,.10),n(700,.045,.07)],
 invalid:[t('triangle',155,100,.09,.06)],
 coin:[t('sine',1480,1300,.10,.07),t('sine',1975,1800,.12,.05,.055)],
 upgrade:[t('triangle',440,440,.12,.07),t('triangle',660,660,.14,.07,.08),t('sine',880,880,.18,.06,.16)],
 reroll:[n(1100,.06,.08),n(1800,.06,.07,.07),n(800,.065,.08,.14)],
 poison:[n(540,.17,.12,0,230),t('sine',190,120,.17,.05)],
 freeze:[n(4800,.09,.10),t('sine',2400,1600,.19,.06)],
 curse:[t('triangle',220,155,.20,.07),t('sine',233,150,.22,.06)],
 shield:[t('sine',880,1320,.18,.08),t('triangle',1320,1760,.14,.05)],
 revive:[t('sine',330,440,.21,.08),t('sine',660,880,.24,.07,.07)],
 heal:[t('sine',660,880,.14,.06),t('sine',990,1320,.15,.05,.06)],
 boss:[t('sine',82,55,.38,.16),t('triangle',165,82,.35,.08),n(420,.3,.10)],
 hazard:[n(700,.20,.15,0,140),t('sine',125,65,.22,.10)],
 wave:[t('triangle',330,330,.16,.07),t('sine',495,495,.22,.08,.12)],
 victory:[t('triangle',330,330,.18,.07),t('triangle',440,440,.19,.07,.12),t('sine',660,660,.3,.09,.24)],
 defeat:[t('triangle',330,260,.22,.07),t('sine',220,165,.32,.07,.16)]
});
export function techniqueCue(b,visual,context={}){
 if(['dash','teleport','phase','smoke','swap_toss','turn_only'].includes(b.mechanic)||String(b.tile).startsWith('innate:'))return null;
 if(b.side==='enemy'){
  const art=context.technique?.visual,style=context.style,key=context.identity;
  if(key==='cao')return 'chessQi';
  if(art==='silk')return 'silkWhip';
  if(art==='gu')return 'guCast';
  if(art==='fire')return 'elementalFire';
  if(art==='water')return 'elementalWater';
  if(style==='spirit')return 'celestialQi';
  if(art==='talisman'||style==='daoist'&&art==='qi-binding')return 'talisman';
  if(art==='flying-sword')return 'swordFlight';
  if(art==='sword-qi'||art==='qi-binding')return 'swordQi';
  if(style==='construct')return 'armourStrike';
  if(art==='palm')return 'palmForce';
 }
 // Player technique IDs are inherited from Shogun Showdown; their audio is wuxia-specific.
 if(b.side!=='enemy'){
  if(['arrow','lightning','blazing_suisei','earth_impale','grappling_hook'].includes(b.tile))return 'swordQi';
  if(['crossbow','shuriken','kunai','mon','meteor_hammer','chakram'].includes(b.tile))return 'swordFlight';
  if(b.tile==='tetsubo')return 'swordQi';
  if(['twin_tessen','dragon_punch','scar_strike','ki_push','tanegashima','sai','bo'].includes(b.tile))return 'qi';
  if(b.tile==='nagiboku')return 'slash';
 }
 if(b.tile==='lightning'||['blazing_suisei','earth_impale'].includes(b.tile))return 'swordQi';
 if(['meteor_hammer','chakram'].includes(b.tile)||b.mechanic==='meteor')return 'swordFlight';
 if(['swirl','twin_tessen'].includes(b.tile))return 'twin';
 if(['bo','tetsubo','nagiboku'].includes(b.tile))return 'staff';
 return ({spear:'spear',projectile:'arrow',chain:'chain',qi:'qi',hazard:'cultivate'})[visual]??'slash';
}
export const audioDefaults=Object.freeze({master:.75,combat:.85,interface:.45,ambient:.20,music:.35});
export function audioLevels(input={}){return Object.fromEntries(Object.entries(audioDefaults).map(([k,v])=>[k,Number.isFinite(input?.[k])?Math.max(0,Math.min(1,input[k])):v]));}
// Shared geographic classification keeps the story and combat soundscape aligned.
export function ambienceProfile(region='',mode='battle',place=''){
 if(mode==='home'||mode==='management')return 'courtyard';
 const p=String(place).toLowerCase();
 if(p){
  if(/river|waterfront|dock|ferry|coastal|quay|harbou?r/.test(p))return 'water';
  if(/spring/.test(p))return 'springs';
  if(/cave|cavern|tomb|vault|inner.*chamber/.test(p))return 'cavern';
  if(/ruin|abandoned.*compound|failed anchor|ancient.*altar/.test(p))return 'ruins';
  if(/bamboo|forest|grove|garden/.test(p))return 'bamboo';
  if(/sanctuary|shrine|temple|pavilion|wudang|longhu|qingcheng/.test(p))return 'temple';
  if(/estate|court|library|archive|repository|hall|compound|city|facility|prison|laboratory|headquarters|observatory/.test(p))return 'courtyard';
  if(/road|outskirts|mount|frontier|border|plain|pass|post/.test(p))return 'snow';
 }
 if(/bamboo|forest|grove/i.test(region))return 'bamboo';
 if(/port|river|coast/i.test(region))return 'water';
 if(/spring/i.test(region))return 'springs';
 if(/cave/i.test(region))return 'cavern';
 if(/forsaken|ruin/i.test(region))return 'ruins';
 if(/shrine|temple|castle|palace/i.test(region))return 'courtyard';
 return mode==='story'&&!region?'courtyard':'snow';
}
// Long seamless beds with distinct layers and sparse non-musical environmental details.
const environments={
 snow:{layers:[[320,.7,.22,.11],[1050,.65,.08,.073]],detail:'gust'},
 bamboo:{layers:[[1600,.65,.15,.22],[450,.8,.10,.11]],detail:'bird'},
 water:{layers:[[390,.6,.23,.18],[1900,.55,.11,.29]],detail:'lap'},
 courtyard:{layers:[[720,.8,.09,.09],[250,.8,.05,.12]],detail:'footstep'},
 temple:{layers:[[450,.6,.13,.09],[1250,.6,.06,.17]],detail:'chime'},
 ruins:{layers:[[220,1.2,.19,.11],[850,1.4,.06,.07]],detail:'creak'},
 cavern:{layers:[[160,1.3,.10,.08],[680,1.2,.035,.1]],detail:'drop'},
 springs:{layers:[[550,.8,.18,.24],[1700,.6,.09,.31]],detail:'bubble'}
};
export function renderAmbience(context,name){
 const spec=environments[name];if(!spec)throw Error('Unknown ambience '+name);
 const rate=context.sampleRate,N=rate*32,out=context.createBuffer(2,N,rate);
 let seed=123456+name.split('').reduce((s,x)=>s+x.charCodeAt(0),0);
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 // One-pole band-limited noise, independent stereo layers, slow periodic gusts.
 for(let ch=0;ch<2;ch++){
  const data=out.getChannelData(ch);
  for(const [hz,q,amp,mod] of spec.layers){
   const a=1-Math.exp(-2*Math.PI*hz/rate),b=1-Math.exp(-2*Math.PI*hz/(rate*(2+q*2)));let hi=0,lo=0;
   for(let i=0;i<N;i++){const white=random()*2-1;hi+=a*(white-hi);lo+=b*(hi-lo);const t=i/rate;const swell=.7+.22*Math.sin(2*Math.PI*Math.round(mod*32)*t/32+ch*.55)+.08*Math.cos(2*Math.PI*3*t/32);data[i]+=(hi-lo)*amp*3.6*swell;}
  }
 }
 // Each detail is a quiet, widely spaced sound with natural decay and stereo placement.
 function event(at,dur,kind,pan){
  const n=Math.floor(dur*rate),start=Math.floor(at*rate);let smooth=0;
  for(let i=0;i<n;i++){
   const t=i/rate,x=t/dur,noise=random()*2-1;smooth=.94*smooth+.06*noise;let v=0;
   const env=Math.min(1,t/.018)*Math.max(0,1-x);
   if(kind==='bird')v=Math.sin(2*Math.PI*(2200*t+460*t*t/dur)+.7*Math.sin(2*Math.PI*18*t))*.035*env*Math.sin(Math.PI*x)**2;
   if(kind==='chime')v=(Math.sin(2*Math.PI*830*t)+.32*Math.sin(2*Math.PI*1327*t)+.18*Math.sin(2*Math.PI*2110*t))*.026*Math.exp(-t*2.8)*Math.min(t/.012,1)*Math.min(1,(dur-t)/.08);
   if(kind==='drop'||kind==='bubble')v=Math.sin(2*Math.PI*(520*t+680*.035*(1-Math.exp(-t/.035))))*.046*Math.exp(-t*13)*env;
   if(kind==='creak')v=(Math.sin(2*Math.PI*(90*t+25*Math.sin(t*3)))+.3*noise)*.012*Math.sin(Math.PI*x)**2;
   if(kind==='footstep')v=smooth*.13*Math.exp(-t*10)*env;
   if(kind==='gust'||kind==='lap')v=smooth*.16*Math.sin(Math.PI*x)**2;
   const j=(start+i)%N;out.getChannelData(0)[j]+=v*Math.sqrt((1-pan)/2);out.getChannelData(1)[j]+=v*Math.sqrt((1+pan)/2);
  }
 }
 const kind=spec.detail, count=kind==='bubble'?14:kind==='drop'?7:kind==='lap'?8:kind==='footstep'?5:kind==='bird'?5:3;
 for(let i=0;i<count;i++){const at=1+(i+random()*.7)*30/count,pan=random()*1.4-.7;const dur=kind==='gust'||kind==='lap'?2.1:kind==='chime'?2.8:kind==='creak'?.9:kind==='bird'?.35:.3;event(at,dur,kind,pan);if(kind==='bird')event(at+.46,.22,kind,pan);if(kind==='drop')event(at+.18,.24,kind,pan*.7);}
 // Blend the loop boundary, preserving a continuous bed rather than restarting per screen.
 const edge=Math.floor(rate*.06);
 for(let ch=0;ch<2;ch++){const data=out.getChannelData(ch);for(let i=0;i<edge;i++){const a=i/edge;const m=(data[i]+data[N-edge+i])*.5;data[i]=m*(1-a)+data[i]*a;data[N-edge+i]=data[N-edge+i]*(1-a)+m*a;}}
 return out;
}
const ui=new Set(['queue','remove','execute','invalid','coin','upgrade','reroll']);
export function createSoundscape(context){
 const master=context.createGain(),combat=context.createGain(),interfaceBus=context.createGain(),ambientBus=context.createGain(),musicBus=context.createGain(),limiter=context.createDynamicsCompressor();
 let levels={...audioDefaults};master.gain.value=levels.master;combat.gain.value=levels.combat;interfaceBus.gain.value=levels.interface;ambientBus.gain.value=levels.ambient;musicBus.gain.value=levels.music;
 limiter.threshold.value=-14;limiter.ratio.value=6;limiter.attack.value=.003;limiter.release.value=.12;
 combat.connect(master);interfaceBus.connect(master);ambientBus.connect(master);musicBus.connect(master);const music=createMusicPlayer(context,musicBus);let musicName=null;master.connect(limiter);limiter.connect(context.destination);
 const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*.45),context.sampleRate),data=buffer.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 let active=0,muted=false;const sources=new Set();
 let environment=null,bed=null;const bedCache=new Map();
 function stopBed(){if(!bed)return;const old=bed;bed=null;const now=context.currentTime;old.gain.gain.cancelScheduledValues(now);old.gain.gain.setTargetAtTime(0,now,.18);try{old.source.stop(now+.9);}catch{}}
 function updateBed(){
  if(muted||!environment||context.state!=='running'||levels.ambient===0){stopBed();return;}
  if(bed?.name===environment)return;
  let buffer=bedCache.get(environment);if(!buffer){buffer=renderAmbience(context,environment);bedCache.set(environment,buffer);if(bedCache.size>3)bedCache.delete(bedCache.keys().next().value);}
  stopBed();const source=context.createBufferSource(),gain=context.createGain(),now=context.currentTime;
  source.buffer=buffer;source.loop=true;gain.gain.value=0;gain.gain.setTargetAtTime(1,now,.22);source.connect(gain);gain.connect(ambientBus);
  source.onended=()=>{source.disconnect();gain.disconnect();};source.start();bed={name:environment,source,gain};
 }
 function play(name,delay=0){
  if(muted||context.state!=='running'||!palette[name]||active+palette[name].length>48)return;
  const start=context.currentTime+Math.max(0,delay)/1000+.008,variation=.95+Math.random()*.10,bus=ui.has(name)?interfaceBus:combat;
  for(const [wave,f,end,d,level,offset] of palette[name]){
   const at=start+offset,g=context.createGain();g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+d);
   let src,filter;
   if(wave==='noise'){src=context.createBufferSource();src.buffer=buffer;filter=context.createBiquadFilter();filter.type='bandpass';filter.Q.value=.8;filter.frequency.setValueAtTime(f*variation,at);filter.frequency.exponentialRampToValueAtTime(end*variation,at+d);src.connect(filter);filter.connect(g);}
   else{src=context.createOscillator();src.type=wave;src.frequency.setValueAtTime(f*variation,at);src.frequency.exponentialRampToValueAtTime(end*variation,at+d);src.connect(g);}
   g.connect(bus);active++;sources.add(src);src.onended=()=>{sources.delete(src);active--;src.disconnect();filter?.disconnect();g.disconnect();};src.start(at);src.stop(at+d+.005);
  }
 }
 return {play,setMusic(name){musicName=name;music.setEnabled(!muted&&levels.music>0);void music.select(name);},setMuted(value){if(muted===value)return;muted=value;master.gain.setTargetAtTime(muted?0:levels.master,context.currentTime,.012);if(muted)for(const source of sources)try{source.stop(context.currentTime+.02)}catch{};music.setEnabled(!muted&&levels.music>0);updateBed();},setLevels(input){levels=audioLevels(input);const now=context.currentTime;master.gain.setTargetAtTime(muted?0:levels.master,now,.02);combat.gain.setTargetAtTime(levels.combat,now,.02);interfaceBus.gain.setTargetAtTime(levels.interface,now,.02);ambientBus.gain.setTargetAtTime(levels.ambient,now,.02);musicBus.gain.setTargetAtTime(levels.music,now,.02);music.setEnabled(!muted&&levels.music>0);updateBed();},setEnvironment(name){environment=Object.hasOwn(environments,name)?name:null;updateBed();}};
}
