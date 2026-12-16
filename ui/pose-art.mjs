import {refinedHeroSource,refinedReady} from './refined-art.mjs';
import {posePixels} from './pose-data.mjs';
// 64×60 transparent frames are rendered into the same 160×150 coordinate space as the original art.
// Four poses per character; the original side sprite remains the idle/default fallback.
export const poseNames=Object.freeze(['front','ready','attack','air']);
import {accentPixel} from './hero-colours.mjs';
const palette=[null,20,72,135,194,245], art=new Map();
export const poseSource=(hero,pose)=>refinedHeroSource(hero,pose)??art.get(hero)?.[pose]??null;
export const poseReady=(async()=>{
 await refinedReady;
 if(typeof document==='undefined'||typeof DecompressionStream==='undefined')return false;
 for(const [hero,encoded] of Object.entries(posePixels)){
  try{
   const compressed=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
   const pixels=new Uint8Array(await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
   if(pixels.length!==64*60*4||pixels.some(v=>v>5))throw Error('Invalid pose pixels for '+hero);
   const canvas=document.createElement('canvas');canvas.width=64;canvas.height=60;
   const ctx=canvas.getContext('2d'),frames={};
   for(let p=0;p<4;p++){
    const image=ctx.createImageData(64,60);
    for(let i=0;i<64*60;i++){const index=pixels[p*64*60+i],gray=palette[index]??0;image.data.set([...accentPixel(hero,gray,Math.floor(i/64)/60,i%64/64),index?255:0],i*4);}
    ctx.putImageData(image,0,0);frames[poseNames[p]]=canvas.toDataURL('image/png');
   }
   // Decode every frame before it is used, so the first animation cannot flash a blank image.
   await Promise.all(Object.values(frames).map(src=>{const img=new Image();img.src=src;return img.decode();}));
   art.set(hero,frames);
  }catch(e){console.warn('Pose artwork unavailable for '+hero,e);}
 }
 return art.size===Object.keys(posePixels).length;
})();
export const nativeAttacks=Object.freeze({
 wanderer:['katana','swirl','back_strike','blade_patience','charge','back_charge','lightning','arrow','spear','shadow_kama','sharp_turn','nagiboku','ki_push','grappling_hook'],
 ronin:['spear','katana','back_strike','swirl','shadow_kama','nagiboku','charge','back_charge','sharp_turn','blade_patience','grappling_hook','bo','earth_impale','ki_push','tetsubo'],
 shadow:['swirl','katana','back_strike','shadow_kama','twin_tessen','shadow_dash','back_shadow_dash','hookblade','sai','nagiboku','sharp_turn','blade_patience','grappling_hook','charge','back_charge'],
 jujitsuka:['dragon_punch','scar_strike','ki_push','tanegashima','sai','katana','tetsubo','bo','charge','back_charge','swirl','sharp_turn','earth_impale','nagiboku','grappling_hook'],
 chain_master:['meteor_hammer','chakram','lightning','earth_impale','blazing_suisei','arrow','crossbow','kunai','shuriken','mon','grappling_hook','katana','swirl','spear','back_strike','blade_patience','charge','back_charge','ki_push','shadow_kama','nagiboku','hookblade','sharp_turn']
});
export const hasNativeAttack=(hero,tile)=>nativeAttacks[hero]?.includes(tile)??false;

// Shared stance art is selected by the actual move, not by damage dealt.
export function playerAttackPose(hero,tile,mechanic){
 if(!hasNativeAttack(hero,tile))return null;
 if(['dash','phase','teleport','smoke','swap_toss'].includes(mechanic))return null;
 // Deng commands remote swords from a composed stance rather than swinging a weapon.
 if(hero==='chain_master'&&['meteor_hammer','chakram','lightning','earth_impale','blazing_suisei','arrow','crossbow','kunai','shuriken','mon','grappling_hook','ki_push'].includes(tile))return 'ready';
 return 'attack';
}

