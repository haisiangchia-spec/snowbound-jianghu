import {createMusicPlayer} from './music.mjs';
// Original procedural wuxia sound palette. No external samples or music.
// Each layer: [wave/filter, start Hz, end Hz, seconds, gain, offset seconds].
const n=(f,d,g,o=0,end=f)=>['noise',f,end,d,g,o];
const t=(w,f,end,d,g,o=0)=>[w,f,end,d,g,o];
export const palette=Object.freeze({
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
export function techniqueCue(b,visual){
 if(['dash','teleport','phase','smoke','swap_toss','turn_only'].includes(b.mechanic)||String(b.tile).startsWith('innate:'))return null;
 if(b.tile==='lightning'||['blazing_suisei','earth_impale'].includes(b.tile))return 'swordQi';
 if(['meteor_hammer','chakram'].includes(b.tile)||b.mechanic==='meteor')return 'swordFlight';
 if(['swirl','twin_tessen'].includes(b.tile))return 'twin';
 if(['bo','tetsubo','nagiboku'].includes(b.tile))return 'staff';
 return ({spear:'spear',projectile:'arrow',chain:'chain',qi:'qi',hazard:'cultivate'})[visual]??'slash';
}
export const audioDefaults=Object.freeze({master:.75,combat:.85,interface:.45,ambient:.20,music:.35});
export function audioLevels(input={}){return Object.fromEntries(Object.entries(audioDefaults).map(([k,v])=>[k,Number.isFinite(input?.[k])?Math.max(0,Math.min(1,input[k])):v]));}
export function ambienceProfile(region='',mode='battle'){if(mode==='home'||mode==='management')return 'courtyard';if(mode==='story')return 'courtyard';if(/bamboo|forest|grove/i.test(region))return 'bamboo';if(/port|river|coast/i.test(region))return 'water';if(/shrine|temple|castle|palace/i.test(region))return 'courtyard';return 'snow';}
const environments={snow:[420,.55,.075],bamboo:[1250,.75,.047],water:[300,.42,.085],courtyard:[720,.5,.035]};
const ui=new Set(['queue','remove','execute','invalid','coin','upgrade','reroll']);
export function createSoundscape(context){
 const master=context.createGain(),combat=context.createGain(),interfaceBus=context.createGain(),ambientBus=context.createGain(),musicBus=context.createGain(),limiter=context.createDynamicsCompressor();
 let levels={...audioDefaults};master.gain.value=levels.master;combat.gain.value=levels.combat;interfaceBus.gain.value=levels.interface;ambientBus.gain.value=levels.ambient;musicBus.gain.value=levels.music;
 limiter.threshold.value=-14;limiter.ratio.value=6;limiter.attack.value=.003;limiter.release.value=.12;
 combat.connect(master);interfaceBus.connect(master);ambientBus.connect(master);musicBus.connect(master);const music=createMusicPlayer(context,musicBus);let musicName=null;master.connect(limiter);limiter.connect(context.destination);
 const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*.45),context.sampleRate),data=buffer.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 let active=0,muted=false;const sources=new Set();
 let environment=null,bed=null,bedBuffer=null;
 function stopBed(){if(!bed)return;const old=bed;bed=null;const now=context.currentTime;old.gain.gain.cancelScheduledValues(now);old.gain.gain.setTargetAtTime(0,now,.07);try{old.source.stop(now+.35);old.lfo.stop(now+.35);}catch{}}
 function updateBed(){if(muted||!environment||context.state!=='running'||levels.ambient===0){stopBed();return;}if(bed?.name===environment)return;stopBed();
  if(!bedBuffer){bedBuffer=context.createBuffer(1,context.sampleRate*4,context.sampleRate);const samples=bedBuffer.getChannelData(0);let last=0;for(let i=0;i<samples.length;i++){last=.97*last+.03*(Math.random()*2-1);samples[i]=last*3;}const edge=Math.min(256,samples.length/2);for(let i=0;i<edge;i++){samples[i]*=i/edge;samples[samples.length-1-i]*=i/edge;}}
  const [hz,q,amp]=environments[environment],source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain(),lfo=context.createOscillator(),depth=context.createGain(),now=context.currentTime;
  source.buffer=bedBuffer;source.loop=true;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q;gain.gain.value=0;gain.gain.setTargetAtTime(amp,now,.18);lfo.frequency.value=.17;depth.gain.value=amp*.28;source.connect(filter);filter.connect(gain);gain.connect(ambientBus);lfo.connect(depth);depth.connect(gain.gain);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();lfo.disconnect();depth.disconnect();};source.start();lfo.start();bed={name:environment,source,lfo,gain};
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
