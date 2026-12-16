// Original score; no melodies or recordings taken from the television series.
// Scale degrees relative to a Chinese pentatonic collection, with octave extensions.
const motifs={
 road:[0,1,2,4,3,2,1,0,2,3,4,2,1,0,-1,0],
 bamboo:[2,4,3,2,1,3,2,0,1,2,4,3,2,1,0,-1],
 peril:[0,0,3,2,1,-1,0,2,3,4,2,3,1,0,-1,0],
 battle:[0,2,4,5,4,2,3,1,0,2,3,4,5,3,2,0],
 immortal:[0,2,3,5,7,5,4,2,3,5,6,7,5,3,2,0],
 pavilion:[0,2,1,0,-1,0,2,3,4,2,1,2,0,-1,-2,0],
 currents:[0,-1,2,1,-2,0,1,-1,2,3,1,0,-1,-2,0,-1],
 companions:[2,3,4,3,2,1,0,1,2,4,5,4,3,2,1,0],
 return:[0,1,2,3,4,3,2,0,2,4,5,4,2,1,-1,0]
};
export const tracks=Object.freeze({
 road:{title:'Blades in the Snow',style:'chip',bpm:112,root:62,bars:32},
 bamboo:{title:'Shadows in Bamboo',style:'chip',bpm:124,root:64,bars:32},
 peril:{title:'Perilous Roads',style:'chip',bpm:108,root:57,bars:32},
 battle:{title:'Beiliang Battle Hymn',style:'chip',bpm:132,root:60,bars:40},
 immortal:{title:'The Sword Immortal',style:'chip',bpm:140,root:62,bars:40},
 pavilion:{title:'Tingchao Pavilion',style:'acoustic',bpm:72,root:55,bars:24},
 currents:{title:'Hidden Currents',style:'acoustic',bpm:66,root:50,bars:24},
 companions:{title:'Old Companions',style:'acoustic',bpm:68,root:57,bars:24},
 return:{title:'Returning Through Snow',style:'acoustic',bpm:76,root:55,bars:24}
});
export function musicProfile({mode='home',region='',phase='',boss=false,day=1,mood}={}){
 if(phase==='defeat')return null;
 if(mode==='battle'){if(boss)return day>=6?'immortal':'battle';if(/bamboo|forest|grove/i.test(region))return 'bamboo';return day>=4||/forsaken|corrupt|fortress/i.test(region)?'peril':'road';}
 if(mood&&tracks[mood]?.style==='acoustic')return mood;
 if(phase==='victory')return 'return';
 if(mode==='story')return 'currents';
 return 'pavilion';
}
const scale=[0,2,4,7,9];
const pitch=(root,degree)=>440*2**((root+scale[((degree%5)+5)%5]+12*Math.floor(degree/5)-69)/12);
export function score(name){
 const track=tracks[name];if(!track)return null;
 const beat=60/track.bpm,length=track.bars*4*beat,notes=[],chip=track.style==='chip',melody=motifs[name];
 const add=(voice,degree,at,duration,volume)=>notes.push({voice,hz:pitch(track.root,degree),at:at*beat,duration:Math.min(duration*beat,length-at*beat),volume});
 for(let bar=0;bar<track.bars;bar++){
  const phrase=Math.floor(bar/4)%4,section=Math.floor(bar/8),i=(bar%4)*4,base=[0,-2,-1,-3][Math.floor(bar/2)%4],lift=section%2===1?2:0;
  if(chip){
   for(let k=0;k<4;k++){const d=melody[i+k]+lift;add('pulse',d,bar*4+k,k===3?.64:.8,.075);if((k+bar)%3===1)add('echo',d-5,bar*4+k+.5,.32,.025);add('bass',base-5+(k===2?2:0),bar*4+k,.72,.068);add(k%2===0?'drum':'hat',0,bar*4+k,.11,k%2===0?.055:.025);}
   if(phrase===2){add('pulse',melody[i]+5,bar*4+3.5,.34,.035);}
  }else{
   add('pad',base-5,bar*4,3.8,.045);add('pad',base-2,bar*4,3.7,.024);
   for(let k=0;k<4;k++){if(k===3&&bar%2===0)continue;add('plucked',base+(k===1?2:k===2?4:0),bar*4+k+.08,1.6,.055);}
   if(bar%2===0){add(name==='companions'?'bow':'flute',melody[i]+lift,bar*4+.2,1.65,.061);add(name==='companions'?'bow':'flute',melody[i+2]+lift,bar*4+2.1,1.55,.055);}
   else if(bar%4===3)add('flute',melody[i+3],bar*4+.3,2.4,.045);
  }
 }
 return {...track,length,notes};
}
// Render a whole loop once with offline Web Audio, then play a single looping buffer.
export async function renderScore(name,{sampleRate=22050}={}){
 const s=score(name);if(!s)throw Error('Unknown music track');
 const Offline=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext;
 if(!Offline)throw Error('Offline audio unavailable');
 const ctx=new Offline(1,Math.ceil(s.length*sampleRate),sampleRate);
 const noise=ctx.createBuffer(1,Math.ceil(sampleRate*.15),sampleRate),data=noise.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/(sampleRate*.035));
 const out=ctx.createGain();out.gain.value=.8;out.connect(ctx.destination);
 const periodic=ctx.createPeriodicWave(new Float32Array([0,1,.36,.18,.11,.05]),new Float32Array(6));
 for(const n of s.notes){
  const {voice,hz,at,duration:d,volume:v}=n;if(d<=.01)continue;
  const gain=ctx.createGain(),end=at+d,acoustic=['plucked','pad','bow','flute'].includes(voice);
  const attack=Math.min(d*.25,voice==='pad'?.32:voice==='bow'?.14:voice==='flute'?.08:.008);
  gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(v,at+attack);
  if(voice!=='plucked'&&voice!=='drum'&&voice!=='hat')gain.gain.setValueAtTime(v*.8,Math.max(at+attack,end-Math.min(d*.3,.2)));
  gain.gain.exponentialRampToValueAtTime(.0001,end);gain.connect(out);
  if(voice==='hat'||voice==='drum'){const src=ctx.createBufferSource(),f=ctx.createBiquadFilter();src.buffer=noise;f.type='bandpass';f.frequency.value=voice==='hat'?3800:170;f.Q.value=.9;src.connect(f);f.connect(gain);src.start(at);src.stop(end);continue;}
  const osc=ctx.createOscillator();osc.frequency.value=hz;
  if(voice==='plucked'||voice==='bow')osc.setPeriodicWave(periodic);else osc.type=voice==='pulse'?'square':voice==='echo'||voice==='bass'?'triangle':'sine';
  const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=acoustic?(voice==='plucked'?2200:voice==='bow'?1400:1000):4500;osc.connect(filter);filter.connect(gain);
  if(voice==='flute'||voice==='bow'){const vibrato=ctx.createOscillator(),depth=ctx.createGain();vibrato.frequency.value=voice==='flute'?4.5:5.2;depth.gain.value=voice==='flute'?2:3;vibrato.connect(depth);depth.connect(osc.frequency);vibrato.start(at);vibrato.stop(end);}
  if(voice==='pad'){const second=ctx.createOscillator(),g=ctx.createGain();second.type='sine';second.frequency.value=hz*1.003;g.gain.value=.65;second.connect(g);g.connect(filter);second.start(at);second.stop(end);}
  osc.start(at);osc.stop(end);
 }
 const buffer=await ctx.startRendering();
 // Short zero-crossing fades prevent a seam click without creating a long silence.
 const samples=buffer.getChannelData(0),edge=Math.min(128,Math.floor(samples.length/2));for(let i=0;i<edge;i++){samples[i]*=i/edge;samples[samples.length-1-i]*=i/edge;}
 return buffer;
}
// Prefer pre-rendered compressed audio; retain a local synthesis fallback.
export async function loadRecordedScore(context,name){
 try{const response=await fetch(new URL('./music/'+name+'.ogg',import.meta.url));if(!response.ok)throw Error('Missing recorded score');return await context.decodeAudioData(await response.arrayBuffer());}
 catch{return renderScore(name);}
}
export function createMusicPlayer(context,destination,{render=name=>loadRecordedScore(context,name)}={}){
 let wanted=null,current=null,pending=null,revision=0,enabled=true;const cache=new Map();
 function fadeOut(){if(!current)return;const old=current;current=null;const now=context.currentTime;old.gain.gain.cancelScheduledValues(now);old.gain.gain.setTargetAtTime(0,now,.14);try{old.source.stop(now+.8)}catch{}}
 async function select(name){
  name=tracks[name]?name:null;
  if(wanted===name&&(current?.name===name||pending?.name===name||!name||!enabled))return;
  wanted=name;const token=++revision;pending=null;
  if(!enabled||!name){fadeOut();return;}
  if(current?.name===name)return;
  pending={name,token};try{let promise=cache.get(name);if(!promise){promise=render(name);cache.set(name,promise);if(cache.size>3)cache.delete(cache.keys().next().value);}
   const buffer=await promise;if(token!==revision||!enabled||wanted!==name)return;
   fadeOut();const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffer;source.loop=true;gain.gain.value=0;source.connect(gain);gain.connect(destination);source.onended=()=>{source.disconnect();gain.disconnect();};source.start();gain.gain.setTargetAtTime(1,context.currentTime,.18);current={name,source,gain};
  }catch(error){cache.delete(name);if(token===revision){fadeOut();console.warn('Music unavailable:',name,error);}}finally{if(pending?.token===token)pending=null;}
 }
 return {select,setEnabled(value){if(enabled===value)return;enabled=value;revision++;pending=null;if(!enabled)fadeOut();else{const next=wanted;wanted=null;void select(next);}},get track(){return current?.name??null;}};
}
