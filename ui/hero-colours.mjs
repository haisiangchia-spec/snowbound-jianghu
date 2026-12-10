// Restrained ink-wash accents. Preserve shadows, face highlights, silhouettes and alpha.
export const heroColours=Object.freeze({
 wanderer:[132,153,178],ronin:[71,108,99],shadow:[165,175,197],jujitsuka:[156,147,100],chain_master:[195,142,151]
});
export function accentPixel(hero,g,y,x=.5){
 const hue=heroColours[hero];if(!hue||g<36||g>232||y<.30||y>.94)return [g,g,g];
 const intensity=Math.max(0,1-Math.abs(g-139)/110)*.48*(hero==='chain_master'?.63:1);
 const mean=hue.reduce((a,b)=>a+b,0)/3;
 return hue.map(v=>Math.round(Math.max(0,Math.min(255,g+(v-mean)*intensity))));
}
export const colourIdle={};
export async function prepareIdleColours(spriteArt){
 if(typeof document==='undefined')return;
 await Promise.all(Object.entries(spriteArt).map(async ([hero,src])=>{
 if(!heroColours[hero])return;
 try{const img=new Image();img.src=src;await img.decode();const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);const f=ctx.getImageData(0,0,canvas.width,canvas.height);
 for(let i=0;i<f.data.length;i+=4){if(!f.data[i+3])continue;const r=f.data[i],g=f.data[i+1],b=f.data[i+2];if(Math.max(r,g,b)-Math.min(r,g,b)>12)continue;const rgb=accentPixel(hero,Math.round((r+g+b)/3),Math.floor(i/4/canvas.width)/canvas.height,(i/4%canvas.width)/canvas.width);f.data.set(rgb,i);}
 ctx.putImageData(f,0,0);const result=canvas.toDataURL('image/png');const decoded=new Image();decoded.src=result;await decoded.decode();colourIdle[hero]=result;
 }catch(e){console.warn('Idle accent unavailable',hero,e);}
 }));
}
