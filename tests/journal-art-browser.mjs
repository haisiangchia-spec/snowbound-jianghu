import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {routeDistricts} from '../ui/story-routes.mjs';
import {districtStyle,districtInk} from '../ui/district-art.mjs';
import {landscapeSvg,locationKeys} from '../ui/location-art.mjs';
import {battleBackdrop} from '../ui/battle-backdrop.mjs';
import {heroColours,accentPixel} from '../ui/hero-colours.mjs';
for(const district of routeDistricts.flat())for(const region of locationKeys){
 const place=district+' — Outer Road';
 assert(districtStyle(place));assert(districtInk(place).includes('data-district'));
 assert(landscapeSvg(region,place).includes('district-ink'));
 assert(battleBackdrop(region,place).includes('district-ink'));
}
for(const h of Object.keys(heroColours)){assert.deepEqual(accentPixel(h,20,.5),[20,20,20]);assert.deepEqual(accentPixel(h,135,.1),[135,135,135]);assert(new Set(accentPixel(h,135,.6)).size>1);}
const browser=await chromium.launch({headless:true});
await mkdir('test-results',{recursive:true});
try{
for(const viewport of [{width:1280,height:900},{width:390,height:844},{width:844,height:390}]){
 const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8765/');await page.locator('[data-journal]').first().waitFor();
 const check=async()=>{
  const before=await page.evaluate(()=>({save:JSON.stringify(localStorage),game:document.querySelector('#game').innerHTML}));
  await page.locator('[data-journal]').first().click();const dialog=page.locator('#jianghu-journal');await dialog.waitFor();
  for(const tab of ['Prologue','Characters','Factions','Locations','Chronicle']){
   await dialog.locator('[data-journal-tab="'+tab+'"]').click();
   assert.equal(await dialog.locator('.journal-body').count(),1);
   assert(await dialog.locator('.journal-body').evaluate(el=>el.clientWidth>=el.scrollWidth-2),'horizontal journal overflow');
   if(tab==='Characters'){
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
 await page.locator('[data-enter-battle]').click();await page.locator('.field').waitFor();
 assert.equal(await page.locator('[data-journal]').count(),0);
 assert(await page.locator('.field .battle-backdrop .district-ink').count());
 await page.screenshot({path:'test-results/district-combat-'+viewport.width+'.png'});
 assert.deepEqual(errors,[]);console.log(JSON.stringify({viewport,journal:'pass',district:'pass'}));await page.close();
}
}finally{await browser.close();}
