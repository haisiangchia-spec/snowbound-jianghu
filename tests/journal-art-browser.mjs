import './inspection-browser.mjs';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {routeDistricts} from '../ui/story-routes.mjs';
import {districtStyle,districtInk} from '../ui/district-art.mjs';
import {landscapeSvg,locationKeys} from '../ui/location-art.mjs';
import {landscapeKey,landscapeUrl} from '../ui/landscape-assets.mjs';
import {battleBackdrop} from '../ui/battle-backdrop.mjs';
import {heroColours,accentPixel} from '../ui/hero-colours.mjs';
for(const district of routeDistricts.flat())for(const region of locationKeys){
 const place=district+' — Outer Road';
 assert(districtStyle(place));assert(districtInk(place).includes('data-district'));
 const key=landscapeKey(region,place);
 assert(landscapeSvg(region,place).includes(landscapeUrl(key)));
 assert(battleBackdrop(region,place).includes(landscapeUrl(key,true)));
}
for(const h of Object.keys(heroColours)){assert.deepEqual(accentPixel(h,20,.5),[20,20,20]);assert.deepEqual(accentPixel(h,135,.1),[135,135,135]);assert(new Set(accentPixel(h,135,.6)).size>1);}
import {profiles} from '../ui/journal.mjs';
import {readdir,readFile} from 'node:fs/promises';
const textOnly=new Set(['li','zhao-kai','jingcheng','bai-yu','lin-yue','a-shan']);
const portraitIds=profiles.filter(p=>!textOnly.has(p.id)).map(p=>p.id);
assert.equal(portraitIds.length,25);
assert.deepEqual((await readdir('ui/assets/portraits')).filter(f=>f.endsWith('.webp')).sort(),portraitIds.map(id=>id+'.webp').sort());
for(const id of portraitIds){
 const b=await readFile('ui/assets/portraits/'+id+'.webp');
 assert.equal(b.toString('ascii',0,4),'RIFF',id);
 assert.equal(b.toString('ascii',8,12),'WEBP',id);
}
const browser=await chromium.launch({headless:true});
await mkdir('test-results',{recursive:true});
try{
for(const viewport of [{width:1280,height:900},{width:390,height:844},{width:844,height:390}]){
 const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8765/');
 const landscapeFiles=(await readdir('ui/assets/landscapes')).filter(f=>f.endsWith('.webp'));
 assert.equal(landscapeFiles.length,50);
 const art=await page.evaluate(async files=>{
  const results=[];
  for(const file of files){
   const img=new Image();img.src='./ui/assets/landscapes/'+file;await img.decode();
   const combat=file.endsWith('-combat.webp');let white=true,gray=true;
   if(combat){const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);const d=ctx.getImageData(0,0,canvas.width,canvas.height).data;for(let i=0;i<d.length;i+=4){if(d[i]!==d[i+1]||d[i]!==d[i+2])gray=false;if(i/4>=canvas.width*(canvas.height-158)&&(d[i]!==255||d[i+1]!==255||d[i+2]!==255))white=false;}}
   results.push({file,w:img.naturalWidth,h:img.naturalHeight,combat,white,gray});
  }return results;
 },landscapeFiles);
 for(const x of art){assert.equal(x.w,x.combat?940:1728,x.file);assert.equal(x.h,x.combat?310:864,x.file);assert(x.white&&x.gray,x.file+' pixel validation');}
 const decoded=await page.evaluate(async ids=>Promise.all(ids.map(async id=>{const img=new Image();img.src='./ui/assets/portraits/'+id+'.webp';await img.decode();return {id,w:img.naturalWidth,h:img.naturalHeight};})),portraitIds);
 assert(decoded.every(p=>p.w>0&&p.h>0),'All 25 portraits must decode');await page.locator('[data-journal]').first().waitFor();
 if(viewport.width===1280){
  const audit=await browser.newPage({viewport:{width:1280,height:950}});
  await audit.goto('http://127.0.0.1:8765/');
  await audit.evaluate(async()=>{
   const {spriteArt}=await import('/ui/sprite-art.mjs');
   const {prepareIdleColours,colourIdle,heroColours}=await import('/ui/hero-colours.mjs');
   const {poseReady,poseNames,poseSource}=await import('/ui/pose-art.mjs');
   await Promise.all([prepareIdleColours(spriteArt),poseReady]);
   const ids=Object.keys(heroColours);
   const panel=document.createElement('div');
   panel.style.cssText='background:white;color:#222;padding:20px;font:16px sans-serif;display:grid;gap:12px';
   for(const id of ids){
    const row=document.createElement('section');row.style.cssText='display:flex;align-items:center;gap:10px;border-bottom:1px solid #bbb;padding:4px';
    const label=document.createElement('strong');label.textContent=id;label.style.width='120px';row.append(label);
    for(const [name,src] of [['portrait','./ui/assets/portraits/'+id+'.webp'],['idle',colourIdle[id]??spriteArt[id]],...poseNames.map(p=>[p,poseSource(id,p)])]){
     if(!src)throw Error('Missing '+id+' '+name);
     const fig=document.createElement('figure');fig.style.cssText='margin:0;width:150px;text-align:center';
     const img=new Image();img.src=src;await img.decode();img.style.cssText='width:145px;height:145px;object-fit:contain;image-rendering:'+ (name==='portrait'?'auto':'pixelated');
     const caption=document.createElement('figcaption');caption.textContent=name;fig.append(img,caption);row.append(fig);
    }panel.append(row);
   }
   document.body.replaceChildren(panel);
  });
  await audit.screenshot({path:'test-results/hero-portrait-pose-comparison.png',fullPage:true});await audit.close();
 }
 const check=async()=>{
  const before=await page.evaluate(()=>({save:JSON.stringify(localStorage),game:document.querySelector('#game').innerHTML}));
  await page.locator('[data-journal]').first().click();const dialog=page.locator('#jianghu-journal');await dialog.waitFor();
  for(const tab of ['Prologue','Characters','Factions','Locations','Chronicle']){
   await dialog.locator('[data-journal-tab="'+tab+'"]').click();
   assert.equal(await dialog.locator('.journal-body').count(),1);
   assert(await dialog.locator('.journal-body').evaluate(el=>el.clientWidth>=el.scrollWidth-2),'horizontal journal overflow');
   if(tab==='Characters'){
    for(const id of await dialog.locator('[data-journal-character]').evaluateAll(els=>els.map(el=>el.dataset.journalCharacter))){
     await dialog.locator('[data-journal-character="'+id+'"]').click();
     if(textOnly.has(id)){
      assert.equal(await dialog.locator('.journal-portrait').count(),0);
      assert(await dialog.locator('.journal-portrait-placeholder').isVisible());
     }else{
      await dialog.locator('.journal-portrait').waitFor({state:'visible'});
      assert(await dialog.locator('.journal-portrait').evaluate(el=>el.complete&&el.naturalWidth>0));
      assert(!(await dialog.locator('.journal-portrait-placeholder').isVisible()));
     }
     assert(await dialog.locator('.journal-body').evaluate(el=>el.clientWidth>=el.scrollWidth-2),'profile overflow '+id);
    }
    await dialog.locator('[data-journal-character="shadow"]').click();
    assert((await dialog.locator('.journal-profile').innerText()).includes('Nangong Pushe'));
    assert(!(await dialog.locator('.journal-profile').innerText()).includes('Uncovered the source'));
    await page.screenshot({path:'test-results/journal-profile-'+viewport.width+'.png'});
   }
  }
  await dialog.locator('[data-journal-close]').click();assert.equal(await dialog.evaluate(el=>el.open),false);
  const after=await page.evaluate(()=>({save:JSON.stringify(localStorage),game:document.querySelector('#game').innerHTML}));assert.deepEqual(after,before,'journal modified the active screen or save');
 };
 await check();
 await page.locator('[data-start="wanderer"][data-fixed-day="1"]').click();await page.locator('[data-depart]').waitFor();await check();
 await page.locator('[data-depart]').click();await page.locator('[data-enter-battle]').waitFor();await check();
 for(const img of await page.locator('.story-speaker-portrait').all()){
  await img.evaluate(el=>el.decode());
  assert(await img.evaluate(el=>el.naturalWidth>0&&el.getBoundingClientRect().width<=96));
 }
 assert(await page.locator('.story-scene').evaluate(el=>el.scrollWidth<=el.clientWidth+2),'narrative overflow');

 const narrative=page.locator('.scene-landscape img');await narrative.evaluate(el=>el.decode());
 const master=await narrative.getAttribute('src');
 await page.screenshot({path:'test-results/landscape-narrative-'+viewport.width+'.png'});
 await page.locator('[data-enter-battle]').click();await page.locator('.field').waitFor();
 assert.equal(await page.locator('[data-journal]').count(),0);
 const combat=page.locator('.field .combat-landscape');await combat.evaluate(el=>el.decode());
 assert.equal(await combat.getAttribute('src'),master.replace('.webp','-combat.webp'));
 assert(await page.locator('.field').evaluate(el=>el.scrollWidth<=el.clientWidth+2),'combat overflow');
 assert(await combat.evaluate(el=>getComputedStyle(el).filter.includes('grayscale')));
 await page.screenshot({path:'test-results/district-combat-'+viewport.width+'.png'});
 assert.deepEqual(errors,[]);console.log(JSON.stringify({viewport,journal:'pass',district:'pass'}));await page.close();
}
}finally{await browser.close();}

