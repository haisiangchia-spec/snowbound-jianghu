import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8765/');
 await page.locator('#audio-settings').click();
 await page.locator('#audio-dialog[open]').waitFor();
 const slider=page.locator('[data-audio-level="combat"]');
 assert.equal(await slider.inputValue(),'85');
 await slider.fill('30');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('snowbound-audio-levels')).combat),.3);
 await page.locator('[data-audio-preview]').click();
 await page.locator('[data-audio-close]').click();
 await page.reload();await page.locator('#audio-settings').click();
 assert.equal(await slider.inputValue(),'30');
 await page.locator('[data-audio-reset]').click();assert.equal(await slider.inputValue(),'85');
 const result=await page.evaluate(async()=>{
  const {palette,createSoundscape,audioLevels,ambienceProfile,techniqueCue}=await import('/ui/soundscape.mjs');
  const samples=[];
  for(const name of Object.keys(palette)){
   const ctx=new OfflineAudioContext(1,44100,44100);
   const mix=createSoundscape(ctx);
   // Offline contexts begin suspended; temporarily expose the running state to schedule before rendering.
   Object.defineProperty(ctx,'state',{value:'running',configurable:true});
   mix.play(name);
   const rendered=await ctx.startRendering();const data=rendered.getChannelData(0);
   let peak=0,energy=0,finite=true;for(const x of data){finite&&=Number.isFinite(x);peak=Math.max(peak,Math.abs(x));energy+=x*x;}
   samples.push({name,peak,energy,finite});
  }
  return {samples,clamped:audioLevels({master:9,combat:-2,ambient:0}),profiles:['Bamboo Grove','Port','Crimson Shrine','Snow'].map(x=>ambienceProfile(x)),missCue:techniqueCue({tile:'spear',mechanic:'damage'},'spear'),swapCue:techniqueCue({tile:'smoke_bomb',mechanic:'smoke'},'slash')};
 });
 assert(result.samples.length>=40);
 for(const s of result.samples){assert(s.finite&&s.peak>0.0001&&s.peak<1&&s.energy>0,'invalid audio '+JSON.stringify(s));}
 assert.equal(result.clamped.master,1);assert.equal(result.clamped.combat,0);assert.equal(result.clamped.ambient,0);
 assert.deepEqual(result.profiles,['bamboo','water','courtyard','snow']);assert.equal(result.missCue,'spear');assert.equal(result.swapCue,null);
 const ambience=await page.evaluate(async()=>{
  const {ambienceProfile,renderAmbience,createSoundscape}=await import('/ui/soundscape.mjs');
  const locations=['Northern Liang road','Bamboo forest','River ferry','Imperial compound','Wudang mountain temple','Abandoned ruins','Underground cavern','Mountain springs'];
  const profiles=locations.map(p=>[ambienceProfile('Bamboo Grove','story',p),ambienceProfile('Bamboo Grove','battle',p)]);
  const ctx=new OfflineAudioContext(2,8000,8000);
  const samples=profiles.map(([name])=>{const b=renderAmbience(ctx,name);let peak=0,energy=0,finite=true;for(let ch=0;ch<2;ch++)for(const v of b.getChannelData(ch)){finite&&=Number.isFinite(v);peak=Math.max(peak,Math.abs(v));energy+=v*v;}return {name,peak,energy,finite,duration:b.duration,channels:b.numberOfChannels};});
  const live=new OfflineAudioContext(2,8000,8000);Object.defineProperty(live,'state',{value:'running',configurable:true});let sources=0;const make=live.createBufferSource.bind(live);live.createBufferSource=()=>{sources++;return make();};const mixer=createSoundscape(live);mixer.setEnvironment('water');const initial=sources;mixer.setEnvironment('water');const repeated=sources;mixer.setEnvironment('temple');return {profiles,samples,initial,repeated,changed:sources};
 });
 assert.deepEqual(ambience.profiles.map(p=>p[0]),['snow','bamboo','water','courtyard','temple','ruins','cavern','springs']);
 for(const p of ambience.profiles)assert.equal(p[0],p[1]);
 for(const s of ambience.samples)assert(s.finite&&s.energy>0&&s.peak<1&&s.duration===32&&s.channels===2,JSON.stringify(s));
 assert.equal(ambience.initial,ambience.repeated);assert.equal(ambience.changed,ambience.initial+1);
 console.log(JSON.stringify(ambience));
 const music=await page.evaluate(async()=>{
 const {tracks,score,musicProfile,renderScore,createMusicPlayer}=await import('/ui/music.mjs');
 const plans=Object.keys(tracks).map(name=>{const s=score(name);return {name,style:s.style,length:s.length,voices:[...new Set(s.notes.map(n=>n.voice))],valid:s.notes.every(n=>n.at>=0&&n.duration>0&&n.at+n.duration<=s.length+.00001)};});
 const renders=[];for(const name of ['road','companions']){const b=await renderScore(name,{sampleRate:12000});let peak=0,energy=0;for(const x of b.getChannelData(0)){peak=Math.max(peak,Math.abs(x));energy+=x*x;}renders.push({name,peak,energy,duration:b.duration});}
 return {plans,renders,selection:[musicProfile({mode:'battle',region:'Bamboo Grove'}),musicProfile({mode:'battle',boss:true,day:7}),musicProfile({mode:'story',mood:'companions'}),musicProfile({mode:'story',phase:'victory'}),musicProfile({mode:'story',phase:'defeat'})]};
 });
 assert.equal(music.plans.length,9);for(const p of music.plans){assert(p.valid&&p.length>60);assert.equal(p.voices.includes('pulse'),p.style==='chip');}
 for(const r of music.renders)assert(r.peak>0&&r.peak<1&&r.energy>0&&r.duration>60);
 assert.deepEqual(music.selection,['bamboo','immortal','companions','return',null]);
 assert.equal(await page.locator('[data-audio-level="music"]').inputValue(),'35');
 console.log(JSON.stringify(music));
 assert.deepEqual(errors,[]);console.log(JSON.stringify(result));
}finally{await browser.close();}
