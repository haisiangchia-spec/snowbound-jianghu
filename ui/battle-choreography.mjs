import {techniqueCue} from './soundscape.mjs';
import {poseSource,playerAttackPose} from './pose-art.mjs?v=refined-2';
// Presentation only: chronological traces from the resolved turn, never changes battle state.
import {reskin,techniqueName} from './reskin.mjs';
export const chineseTechniques=reskin.tileChinese;
const innate={wanderer:'游鱼式',ronin:'回枪震敌',shadow:'白狐步',jujitsuka:'龙象摔',chain_master:'飞剑移位'};
const projectile=new Set(['arrow','crossbow','shuriken','kunai','mon','meteor_hammer','chakram']);
const qi=new Set(['ki_push','tanegashima','lightning','blazing_suisei','earth_impale','scar_strike','curse','dragon_punch']);
// Cosmetic identities complement the actual technique; they never add a hit or change its range.
export const martialStyles=Object.freeze({
 wanderer:'adaptive',ronin:'spear',shadow:'twin-blade',jujitsuka:'dragon-elephant',chain_master:'sword-god'
});
import {spriteSource} from './wuxia-art.mjs?v=refined-2';
const sceneEvents=new Set(['status','shield_gain','spawn','wave_spawn','death','revive','boss_phase','rise','frozen_skip','hazard_hit','hazard_heal']);
const movement=new Set(['move','displace','swap','relocate']);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Exchange staging follows the executed technique, not a universal vault.
export function exchangeStyle(hero,tile,mechanic){
 if(tile==='mirror'||mechanic==='teleport'||hero==='chain_master'&&(!tile||tile.startsWith('innate:')||mechanic==='signature'))return 'transposition';
 if(tile==='swap_toss'||mechanic==='swap_toss'||hero==='jujitsuka'&&(!tile||tile.startsWith('innate:')||mechanic==='signature'))return 'throw';
 if(hero==='ronin'||tile==='smoke_bomb'||tile==='back_smoke_bomb'||mechanic==='smoke'||hero==='wanderer')return 'grounded';
 if(hero==='shadow')return 'qinggong';
 return 'grounded';
}
export function choreographyPlan(before,events,after){
 const positions=new Map(before.map(a=>[a.id,a.position])),beats=[],finalActors=new Map((after??[]).map(a=>[a.id,a]));
 let active=null;
 const facings=new Map(before.map(a=>[a.id,a.facing]));
 function turn(id,to,list){const from=facings.get(id);if(![-1,1].includes(from)||![-1,1].includes(to)||from===to)return;list.push({type:'turn',id,from,to});facings.set(id,to);}
 function shift(id,to,kind='move',list=beats,light=false){const from=positions.get(id);if(!Number.isInteger(from)||!Number.isInteger(to)||from===to)return;list.push({type:'move',id,from,to,kind,light});positions.set(id,to);}
 function exchange(id,target,list){const a=positions.get(id),b=positions.get(target);if(!Number.isInteger(a)||!Number.isInteger(b)||a===b||id===target)return;const pair=[{type:'move',id,from:a,to:b,kind:'swap'},{type:'move',id:target,from:b,to:a,kind:'swap'}];positions.set(id,b);positions.set(target,a);list.push({type:'exchange',moves:pair});}
 function moveEvent(e,list){if(e.type==='swap')exchange(e.id,e.target,list);else shift(e.id,e.position,e.type,list,!!e.light);}
 function reconcile(snapshot,list,kind){const pending=snapshot.filter(a=>!a.offstage&&Number.isInteger(a.position)&&Number.isInteger(positions.get(a.id))&&positions.get(a.id)!==a.position);const done=new Set();for(const a of pending){if(done.has(a.id))continue;const other=pending.find(b=>b.id!==a.id&&!done.has(b.id)&&b.position===positions.get(a.id)&&a.position===positions.get(b.id));if(other){exchange(a.id,other.id,list);done.add(other.id);}else shift(a.id,a.position,kind,list);done.add(a.id);}}
 for(const e of events){
  if(e.type==='technique_start'){active={...e,type:'technique',moves:[],hits:[],cells:[],aftermath:[]};continue;}
  if(e.type==='technique_coverage'&&active){active.cells.push(...e.cells);continue;}
  if(e.type==='technique_end'&&active){
   reconcile(e.after??[],active.moves,active.mechanic==='teleport'?'teleport':'technique');
   for(const a of e.after??[])turn(a.id,a.facing,active.moves);
   active.cells=[...new Set([...active.cells,...(e.cells??[]),...active.hits.map(h=>h.position)].filter(Number.isInteger))];beats.push(active);active=null;continue;
  }
  if(e.type==='turn_facing'){turn(e.id,e.facing??-facings.get(e.id),active?.moves??beats);continue;}
  if(movement.has(e.type)){moveEvent(e,active?.moves??beats);continue;}
  if(['damage','block'].includes(e.type)){const hit={...e,position:positions.get(e.target),event:e};if(active)active.hits.push(hit);else beats.push({type:'impact',hit});continue;}
  if(sceneEvents.has(e.type)){const id=e.target??e.id,position=e.position??positions.get(id)??finalActors.get(id)?.position;const cue={type:'scene',event:e,id,position};if(e.type==='spawn'||e.type==='wave_spawn'){if(Number.isInteger(position))positions.set(id,position);}if(active)active.aftermath.push(cue);else beats.push(cue);continue;}
  if(e.type==='special'&&!active)beats.push({type:'technique',id:'player',tile:'innate:'+e.hero,position:positions.get('player'),facing:e.direction,moves:[],hits:[],cells:[]});
 }
 // Direct position assignments (phase, toss, special, boss movement) need not emit individual moves.
 reconcile(after??[],beats,'direct');
 for(const a of after??[])turn(a.id,a.facing,beats);
 return beats;
}
// Enemy names describe the executed action, not a new move or an additional hit.
const enemyNames={sword:'斩击',swirl:'双刃斩',charge:'冲阵',spear:'长枪刺',volley:'箭雨',arrow:'射箭',hook:'锁缚',shuriken:'飞镖',smoke:'烟云步',copy:'仿式'};
const enemyMechanics={pull:'锁缚',push:'震退',charge:'冲阵',phase:'穿影步',teleport:'移形',dash:'疾步',apply_curse:'封脉',meteor:'御剑',corrupted_wave:'浊气浪',corrupted_barrage:'浊气连击',corrupted_pulse:'浊气震',corrupted_explosion:'浊气爆',bomb:'爆阵',turn_only:'转身'};
export function attackVisual(b){
 if(b.side==='enemy'){
  if(['arrow','volley','shuriken'].includes(b.ability))return 'projectile';
  if(b.ability==='spear')return 'spear';
  if(b.mechanic==='meteor')return 'projectile';
  if(b.mechanic==='pull')return 'chain';
  if(b.mechanic==='push'||b.mechanic==='apply_curse')return 'qi';
  if(b.mechanic?.startsWith('corrupted_')||b.mechanic==='bomb')return 'hazard';
 }
 return b.mechanic==='pull'?'chain':projectile.has(b.tile)?'projectile':qi.has(b.tile)||b.mechanic==='push'?'qi':b.mechanic==='damage'&&b.cells?.some(t=>Math.abs(t-b.position)>2)?'projectile':'slash';
}
function chinese(beat,hero,custom){if(beat.side==='enemy'&&custom?.zh)return custom.zh;if(beat.side==='enemy')return enemyNames[beat.ability]??enemyMechanics[beat.mechanic]??(beat.target==='front_1_2'?'长击':beat.target?.startsWith('both')?'横扫':'斩击');if(beat.tile.startsWith('innate:'))return innate[beat.tile.slice(7)]??'绝学';return (chineseTechniques[beat.tile]?techniqueName(beat.tile,hero,'zh'):null)??(beat.mechanic==='pull'?'牵引':beat.mechanic==='push'?'气劲':beat.target?.includes('nearest')?'远击':'出招');}
export function playChoreography(field,before,events,after,onImpact,onCue,options={}){
 if(!field||!events?.length||matchMedia('(prefers-reduced-motion: reduce)').matches)return 0;
 const beats=choreographyPlan(before,events,after);if(!beats.length)return 0;
 const cells=[...field.querySelectorAll('.cell')],rect=field.getBoundingClientRect(),box=cells.map(c=>c.getBoundingClientRect()),wrappers=new Map([...field.querySelectorAll('.actor[data-actor]')].map(a=>[a.dataset.actor,a])),actors=new Map([...wrappers].map(([id,a])=>[id,a.querySelector(':scope > button[data-info]')]));
 if(!box.length)return 0;
 const center=x=>box[x]?box[x].left-rect.left+box[x].width/2:0;
 const baseline=new Map(before.map(a=>[a.id,a.position]));
 const nextActors=new Map((after??[]).map(a=>[a.id,a]));
 const offsets=new Map(),tracks=new Map(),handled=new Set(),identities=new Map(before.map(a=>[a.id,a.hero])),actorData=new Map(before.map(a=>[a.id,a])),poseOverlays=[];
 const layer=document.createElement('div');layer.className='choreo-layer';layer.setAttribute('aria-hidden','true');field.append(layer);
 const ground=box[0].bottom-rect.top-(field.querySelector('.floor')?.getBoundingClientRect().height??18)-35;
 const floorTop=p=>cells[p]?.querySelector('.floor')?.getBoundingClientRect().top-rect.top;
 const template=[...wrappers.values()].find(a=>!a.classList.contains('airborne')&&!a.classList.contains('hero'))??[...wrappers.values()].find(a=>!a.classList.contains('airborne'));
 const templateSprite=template?.querySelector(':scope > button[data-info] > .sprite');
 const templateRect=templateSprite?.getBoundingClientRect();
 const templateFloor=template?.closest('.cell')?.querySelector('.floor')?.getBoundingClientRect().top;
 const footGap=templateRect&&Number.isFinite(templateFloor)?Math.max(0,templateFloor-templateRect.bottom):0;
 const defeated=new Map(events.filter(e=>e.type==='death').map(e=>[e.target,e]));
 const hitUntil=new Map();
 const collapsing=new Set(),lifecycle=new Map([...wrappers].map(([id,wrapper])=>[id,{wrapper,state:'alive'}]));
 let lifecycleEnd=0;
 const state=(id,value)=>{const entry=lifecycle.get(id);if(!entry)return;entry.state=value;entry.wrapper.dataset.visualState=value;};
 for(const id of lifecycle.keys())state(id,'alive');
 let clock=0;
 const scale=Math.min(1,1500/Math.max(1,beats.reduce((n,b)=>n+(b.type==='technique'?310+b.moves.length*55:90),0)));
 const mark=(className,x,y,delay,duration,txt)=>{const el=document.createElement('span');el.className=className;el.style.left=x+'px';el.style.top=y+'px';el.textContent=txt??'';layer.append(el);return {el,delay,duration};};
 const animate=(el,frames,delay,duration)=>el.animate(frames,{delay,duration,fill:'both',easing:'linear'});
 function poseWindow(id,pose,at,duration,direction,transition=null){
  const actor=actors.get(id),sprite=actor?.querySelector('.sprite:not(.choreo-pose)'),src=poseSource(identities.get(id),pose)??options.enemyPose?.(actorData.get(id)??nextActors.get(id),pose);
  if(!sprite||!src||duration<35)return null;
  const overlay=sprite.cloneNode(false);overlay.src=src;overlay.dataset.pose=pose;overlay.classList.add('choreo-pose');overlay.classList.toggle('left',!transition?.unmirrored&&(pose!=='front'||!identities.get(id))&&(direction??actorData.get(id)?.facing??1)<0);
  if(transition?.kind)overlay.dataset.transition=transition.kind;
  overlay.style.width=sprite.offsetWidth+'px';overlay.style.height=sprite.offsetHeight+'px';overlay.style.left=sprite.offsetLeft+'px';overlay.style.top=sprite.offsetTop+'px';overlay.style.bottom='auto';overlay.style.translate='none';overlay.style.margin='0';actor.append(overlay);poseOverlays.push(overlay);
  const frames=transition?.frames??[{opacity:0,offset:0},{opacity:1,offset:.08},{opacity:1,offset:.92},{opacity:0,offset:1}];
  overlay.animate(frames,{delay:at,duration,fill:'none',easing:'linear'});
  sprite.animate(frames.map(f=>({...f,opacity:1-f.opacity})),{delay:at,duration,fill:'none',easing:'linear'});
  return overlay;
 }
 function move(b,at,light=false,swapLift=0,sharedDuration=null){const actor=actors.get(b.id);if(!actor||!baseline.has(b.id))return 0;const from=offsets.get(b.id)??0,to=center(b.to)-center(baseline.get(b.id)),duration=sharedDuration??clamp(70+Math.abs(b.to-b.from)*45,100,320)*scale;const track=tracks.get(b.id)??[{time:0,x:0,y:0}];const hero=identities.get(b.id),rise=light?clamp((actor.getBoundingClientRect().height||70)*.35+Math.abs(b.to-b.from)*3,18,43)*(hero==='chain_master'?.65:hero==='jujitsuka'?.8:hero==='ronin'?1.05:1):swapLift;track.push({time:at,x:from,y:0},{time:at+duration*.22,x:from+(to-from)*.2,y:-rise*.64},{time:at+duration*.5,x:(from+to)/2,y:-rise},{time:at+duration*.78,x:from+(to-from)*.8,y:-rise*.64},{time:at+duration,x:to,y:0});tracks.set(b.id,track);offsets.set(b.id,to);
 if(sharedDuration===null){onCue?.(light?'leap':b.kind==='displace'?'slide':'step',at);if(light)onCue?.('land',at+duration);}
 if(light){poseWindow(b.id,'air',at,duration,Math.sign(b.to-b.from));const sprite=actor.querySelector('.sprite'),r=actor.getBoundingClientRect();if(sprite)for(let i=0;i<2;i++){const {el}=mark('choreo-afterimage',center(b.from)+(center(b.to)-center(b.from))*i/3,r.top-rect.top-rise*(i? .75:.12),at,150*scale);el.style.width=r.width+'px';el.style.height=r.height+'px';const echo=sprite.cloneNode(true),air=poseSource(identities.get(b.id),'air')??options.enemyPose?.(actorData.get(b.id),'air');if(air&&echo.tagName==='IMG'){echo.src=air;echo.classList.toggle('left',b.to<b.from);}el.append(echo);animate(el,[{opacity:0},{opacity:.28},{opacity:0}],at+i*duration/3,Math.max(100,150*scale));}}
 return duration;}
 function turnMotion(b,at){
  const actor=actors.get(b.id),sprite=actor?.querySelector('.sprite:not(.choreo-pose)'),indicator=actor?.querySelector('.facing-indicator');
  if(!sprite)return 0;
  const duration=Math.max(85,140*scale),next=b.to<0?-1:1;
  onCue?.('turn',at);
  // A true front frame bridges the two profiles while the original sprite flips invisibly.
  // Use opacity only: preserve stature, sprite slot, foot line and any per-character scale.
  const front=poseWindow(b.id,'front',at,duration,0,{kind:'turn',unmirrored:true,frames:[
   {opacity:0,offset:0},{opacity:0,offset:.12},{opacity:1,offset:.32},{opacity:1,offset:.68},{opacity:0,offset:.88},{opacity:0,offset:1}
  ]});
  // Switch orientation under the opaque front frame; never squash even if no pose exists.
  setTimeout(()=>{if(!actor.isConnected)return;sprite.classList.toggle('left',next<0);},Math.ceil(at+duration*.5));
  setTimeout(()=>{
   if(!actor.isConnected||!indicator)return;
   indicator.textContent=next<0?'◀':'▶';indicator.title=next<0?'Facing left':'Facing right';indicator.setAttribute('aria-label',indicator.title);
  },Math.ceil(at+duration*(front ? .78 : .5)));
  return duration;
 }

 function exchangeMotion(pair,at,initiator,technique={}){
  const [a,b]=pair.moves;
  const lead=b.id===initiator?b:a,other=lead===a?b:a;
  const hero=identities.get(initiator);
  const style=exchangeStyle(hero,technique.tile,technique.mechanic);
  const duration=Math.max(220,Math.min(340,160+Math.abs(a.to-a.from)*50))*scale;
  const upper=style==='throw'?other:lead,lower=upper===a?b:a;
  const sprite=actors.get(upper.id)?.querySelector('.sprite');
  const lift=style==='qinggong'?Math.max(48,(sprite?.getBoundingClientRect().height??70)*.95):style==='throw'?Math.max(25,(sprite?.getBoundingClientRect().height??70)*.45):0;
  onCue?.(style==='grounded'?'groundExchange':style==='transposition'?'qiExchange':'swap',at);
  if(lift)onCue?.('land',at+duration);
  move(upper,at,false,lift,duration);move(lower,at,false,0,duration);
  if(style==='qinggong')poseWindow(upper.id,'air',at,duration,Math.sign(upper.to-upper.from));
  else if(style==='throw')poseWindow(initiator,'attack',at,duration);
  else if(style==='grounded')poseWindow(initiator,'ready',at,duration,Math.sign(lead.to-lead.from));
  // A narrow depth cue resolves silhouette overlap without moving either combatant off the ground.
  if(style==='grounded'||style==='transposition'){
   for(const m of [a,b]){
    const img=actors.get(m.id)?.querySelector('.sprite:not(.choreo-pose)');
    img?.animate([{opacity:1},{opacity:style==='transposition'?.12:m.id===initiator?1:.36,offset:.5},{opacity:1}],{delay:at,duration,fill:'none',easing:'linear'});
   }
   const {el}=mark('choreo-exchange '+(style==='transposition'?'exchange-qi':'exchange-ground'),(center(a.from)+center(a.to))/2,ground-24,at,duration);
   el.innerHTML=style==='transposition'?'<svg viewBox="0 0 80 44"><path d="M6 22Q40 -7 74 22Q40 51 6 22M40 3V41" stroke="#82958e" stroke-width="2" fill="none" stroke-dasharray="5 3"/></svg>':'<svg viewBox="0 0 80 44"><path d="M3 30Q38 12 77 30M11 36Q39 22 70 36" stroke="#777" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
   animate(el,[{opacity:0,transform:'translate(-50%,-50%) scale(.7)'},{opacity:.85,transform:'translate(-50%,-50%) scale(1)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.15)'}],at,duration);
  }
  return duration;
 }
 function impact(h,at){if(!Number.isInteger(h.position)||!box[h.position])return;hitUntil.set(h.target,Math.max(hitUntil.get(h.target)??0,at+420));handled.add(h.event);const x=center(h.position),y=ground-55;const {el}=mark('choreo-impact',x,y,at,420,h.type==='block'?'BLOCK':'−'+h.amount);if(h.target==='player')el.classList.add('choreo-hurt');animate(el,[{opacity:0,transform:'translate(-50%,0) scale(.8)'},{opacity:1,transform:'translate(-50%,-7px) scale(1.1)'},{opacity:1,transform:'translate(-50%,-16px)'},{opacity:0,transform:'translate(-50%,-30px)'}],at,420);el.dataset.cell=String(h.position);el.dataset.targetId=h.target;const target=actors.get(h.target)?.querySelector('.sprite');if(h.type==='damage'&&h.amount>0){const ring=mark('choreo-event event-damage-ring'+(h.target==='player'?' event-damage-hurt':''),x,ground-26,at,420);ring.el.dataset.cell=String(h.position);animate(ring.el,[{opacity:0,transform:'translate(-50%,-50%) scale(.25)'},{opacity:1,transform:'translate(-50%,-50%) scale(.75)',offset:.18},{opacity:.7,transform:'translate(-50%,-50%) scale(1.1)',offset:.55},{opacity:0,transform:'translate(-50%,-50%) scale(1.65)'}],at,420);}target?.animate([{filter:'brightness(2) contrast(1.8)'},{filter:'none'}],{delay:at,duration:120,fill:'none'});if(h.type==='block'){const shield=mark('choreo-event event-shield-break',x,ground-26,at,160*scale);animate(shield.el,[{opacity:0,transform:'translate(-50%,-50%) scale(.8)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.5)'}],at,Math.max(100,180*scale));}onImpact?.(h.event,at);}
 function scene(cue,at){
  const e=cue.event,kind=e.type,id=cue.id,actor=actors.get(id),sprite=actor?.querySelector('.sprite:not(.choreo-pose)'),next=nextActors.get(id);
  const duration=Math.max(100,180*scale),x=center(cue.position),y=ground-26;
  if(kind==='hazard_hit'){onCue?.('hazard',at);for(const p of e.cells??[]){if(!box[p])continue;const {el}=mark('choreo-event event-hazard',center(p),ground+12,at,duration);animate(el,[{opacity:0,transform:'translate(-50%,0) scale(.4)'},{opacity:.8,transform:'translate(-50%,0) scale(1)'},{opacity:0,transform:'translate(-50%,0) scale(1.2)'}],at,duration);}return 50*scale;}
  if(!Number.isInteger(cue.position)||!box[cue.position])return 0;
  const flash=(cls,txt='',d=duration)=>{const {el}=mark('choreo-event '+cls,x,y,at,d,txt);animate(el,[{opacity:0,transform:'translate(-50%,-50%) scale(.65)'},{opacity:.9,transform:'translate(-50%,-50%) scale(1)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.18)'}],at,d);return el;};
  if(kind==='death'){
   const entry=lifecycle.get(id);
   if(!entry||collapsing.has(id))return 0;
   const yielding=options.nonlethal?.(actorData.get(id)??next)===true;
   collapsing.add(id);onCue?.(yielding?'yielding':'death',at);
   const wrapper=entry.wrapper,collapse=Math.max(150,210*scale);
   // Single owner of existence: the live actor wrapper. Do not rotate the sprite
   // or animate independent opacity on children that may be replaced by poses.
   lifecycleEnd=Math.max(lifecycleEnd,at+collapse+35);
   if(yielding){poseWindow(id,'yield',at,collapse);const {el}=mark('choreo-yield',x,y-25,at,Math.max(220,collapse),'Yielded');animate(el,[{opacity:0,transform:'translate(-50%,-50%)'},{opacity:1,offset:.2,transform:'translate(-50%,-70%)'},{opacity:0,transform:'translate(-50%,-90%)'}],at,Math.max(220,collapse));}
   const visual=wrapper.animate(yielding?[{opacity:1},{opacity:1,offset:.65},{opacity:0}]:[{opacity:1},{opacity:.65,offset:.35},{opacity:0,offset:.85},{opacity:0}],{delay:at,duration:collapse,fill:'both',easing:'linear'});
   sprite?.animate(yielding?[{scale:'1 1',translate:'0 0'},{scale:'1 .85',translate:'0 4px',offset:.45},{scale:'1 .85',translate:'0 4px'}]:[{scale:'1 1'},{scale:'1 .72',offset:.4},{scale:'1 .2'}],{delay:at,duration:collapse,fill:'forwards',easing:'linear'});
   setTimeout(()=>{if(wrapper.isConnected)state(id,yielding?'yielding':'dying');},Math.ceil(at));
   const hide=()=>{if(!wrapper.isConnected)return;state(id,'removed');wrapper.style.setProperty('visibility','hidden','important');wrapper.style.setProperty('opacity','0','important');};
   setTimeout(hide,Math.ceil(at+collapse*.85));
   visual.finished.then(hide).catch(()=>{});
   return 40*scale;
  }
  if(kind==='spawn'||kind==='wave_spawn'){
   onCue?.('spawn',at);flash('event-summon');
   const data=next??{kind:e.kind,side:'enemy'},src=options.spriteSource?.(data)??spriteSource(data);
   if(src){const foot=Number.isFinite(floorTop(cue.position))?floorTop(cue.position)-footGap:ground;const {el}=mark('choreo-emergence',x,foot,at,duration);el.dataset.actorId=id;el.dataset.cell=String(cue.position);el.style.width=Math.min(box[cue.position].width,templateSprite?.offsetWidth??70)+'px';el.style.height=(templateSprite?.offsetHeight??(rect.width<600?65:86))+'px';const img=document.createElement('img');img.src=src;img.className='sprite'+(data.facing<0?' left':'');el.append(img);animate(el,[{opacity:0,transform:'translate(-50%,-100%)'},{opacity:1,transform:'translate(-50%,-100%)'}],at+40*scale,duration);}
   return 45*scale;
  }
  if(kind==='status'){const status=e.status;if(['poison','freeze','curse'].includes(status)){onCue?.(status,at);flash('event-'+status);}return 35*scale;}
  if(kind==='shield_gain'){onCue?.('shield',at);flash('event-shield');return 35*scale;}
  if(kind==='frozen_skip'){onCue?.('freeze',at);flash('event-freeze');return 30*scale;}
  if(kind==='revive'){onCue?.('revive',at);flash('event-revive','',Math.max(160,240*scale));sprite?.animate([{scale:'1 .5',opacity:.5},{scale:'1 1.06',opacity:1},{scale:'1 1',opacity:1}],{delay:at,duration:Math.max(160,240*scale)});return 80*scale;}
  if(kind==='boss_phase'||kind==='rise'){onCue?.('boss',at);flash('event-transform','',Math.max(160,260*scale));sprite?.animate([{filter:'none',translate:'0 0'},{filter:'brightness(2) contrast(1.3)',translate:kind==='rise'?'0 -15px':'0 -4px'},{filter:'none',translate:'0 0'}],{delay:at,duration:Math.max(160,240*scale)});return 100*scale;}
  if(kind==='hazard_heal'){onCue?.('heal',at);flash('event-heal','+'+e.amount);return 35*scale;}
  return 0;
 }
 function prepare(b,at){
  const actor=actors.get(b.id),sprite=actor?.querySelector('.sprite');if(!sprite)return 0;
  const enemyArt=b.side==='enemy'?options.enemyTechnique?.(actorData.get(b.id),b):null;
  const enemyCultivation=b.side==='enemy'&&b.boss&&['silk','gu','talisman','qi-binding','sword-qi','palm'].includes(enemyArt?.visual);
  if(enemyCultivation){poseWindow(b.id,'front',at,Math.max(35,40*scale));return 0;}
  const major=b.tile==='lightning'||b.tile==='dragon_punch';
  if(!major)return 0;
  const length=150*scale,x=center(b.position),y=ground-22;onCue?.(b.tile==='lightning'?'cultivateSword':'cultivate',at);
  // Use authentic front-facing cultivation art when available, with a brace fallback for enemies.
  const stance=poseWindow(b.id,'front',at,length)??sprite;
  stance.animate([{scale:'1 1',translate:'0 0'},{scale:'1.07 .91',translate:'0 2px',offset:.42},{scale:'1.03 1.05',translate:'0 -3px',offset:.8},{scale:'1 1',translate:'0 0'}],{delay:at,duration:length,fill:'none',easing:'ease-in-out'});
  const {el}=mark('choreo-powerup '+(b.tile==='lightning'?'power-sword':'power-palm'),x,y,at,length);
  animate(el,[{opacity:0,transform:'translate(-50%,-50%) scale(1.4)'},{opacity:.7,transform:'translate(-50%,-50%) scale(.65)'},{opacity:0,transform:'translate(-50%,-50%) scale(.25)'}],at,length);
  return length;
 }
 function effect(b,at,moveTime,contact,lastHit){
  const custom=b.side==='enemy'?options.enemyTechnique?.(actorData.get(b.id),b):null;
  const cue=techniqueCue(b,attackVisual(b),{...options.enemyAudio?.(actorData.get(b.id)),technique:custom});if(cue)onCue?.(cue,at);
  const x=center(b.position),y=ground-30,actor=actors.get(b.id),style=martialStyles[identities.get(b.id)];
  const direction=(b.facing??actorData.get(b.id)?.facing??1)<0?-1:1;
  const cards=[...field.querySelectorAll('[data-actor]')].find(el=>el.dataset.actor===b.id)?.querySelectorAll('.intentcard,.queuecard');
  const card=cards?.length?cards[cards.length-1].getBoundingClientRect():null;
  const anchorX=card?card.left-rect.left+card.width/2+x-center(baseline.get(b.id)):x;
  const anchorY=card?card.top-rect.top+card.height/2:y-50;
  const bubble=mark('choreo-callout',anchorX,anchorY,at,220*scale,chinese(b,identities.get(b.id),custom));
  bubble.el.dataset.actorId=b.id; bubble.el.dataset.facing=String(direction);
  const bw=bubble.el.offsetWidth, bh=bubble.el.offsetHeight, gap=4;
  const sideX=anchorX+direction*((card?.width??30)/2+bw/2+gap);
  bubble.el.style.left=clamp(sideX,bw/2+2,rect.width-bw/2-2)+'px';
  // At an outside edge, keep facing-side alignment and clear the card vertically.
  const boundedX=parseFloat(bubble.el.style.left);
  const overlaps=card&&Math.abs(boundedX-anchorX)<(card.width+bw)/2+gap;
  bubble.el.style.top=(overlaps?Math.max(bh/2+2,anchorY-(card.height+bh)/2-gap):anchorY)+'px';
  if(style)bubble.el.dataset.martialStyle=style;
  if(b.side==='enemy')bubble.el.classList.add('enemy-callout');if(b.boss)bubble.el.classList.add('boss-callout');
  const calloutDuration=Math.max(320,lastHit-at+420);animate(bubble.el,[{opacity:0,transform:'translate(-50%,-50%) scale(.85)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.12},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.82},{opacity:0,transform:'translate(-50%,-50%) scale(1)'}],at,calloutDuration);
  const targets=[...new Set(b.cells)].filter(t=>Number.isInteger(t)&&box[t]);
  // Square-level effects describe the executed footprint, not the presence of an enemy.
  for(const t of targets){const ring=mark('choreo-event event-technique-area',center(t),ground-26,contact,420);ring.el.dataset.cell=String(t);ring.el.dataset.actorId=b.id;animate(ring.el,[{opacity:0,transform:'translate(-50%,-50%) scale(.3)'},{opacity:.85,transform:'translate(-50%,-50%) scale(.8)',offset:.12},{opacity:.65,transform:'translate(-50%,-50%) scale(1.1)',offset:.65},{opacity:0,transform:'translate(-50%,-50%) scale(1.4)'}],contact,420);}
  if(attackVisual(b)==='hazard'){const {el}=mark('choreo-hazard-cast',x,y,at,200*scale);animate(el,[{opacity:0,transform:'translate(-50%,-50%) scale(.4)'},{opacity:.8,transform:'translate(-50%,-50%) scale(1)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.4)'}],at,Math.max(120,220*scale));return;}
  const kind=attackVisual(b);
  for(const t of targets){if(t===b.position||!box[t])continue;const dx=center(t)-x;
   // Local wind-up accents are distinct from the shared mechanical attack visual.
   if(kind==='spear'||style==='spear'&&['spear','shadow_kama','katana'].includes(b.tile)){
    const {el}=mark('choreo-spear-thrust',Math.min(x,center(t)),y,at,160*scale);el.style.width=Math.abs(dx)+'px';el.style.transformOrigin=dx>0?'left':'right';el.style.setProperty('--direction',dx>0?1:-1);
    el.innerHTML='<svg viewBox="0 0 120 16" preserveAspectRatio="none"><path d="M3 8H108" stroke="#444" stroke-width="2"/><path d="M105 3L120 8L105 13L109 8Z" fill="#222"/></svg>';
    animate(el,[{opacity:0,transform:'scaleX(.2)'},{opacity:.9,transform:'scaleX(1)'},{opacity:0,transform:'scaleX(.25)'}],at+20*scale,Math.max(110,155*scale));
   }
   if(style==='spear'&&['swirl','back_strike','back_charge','sharp_turn','nagiboku','bo'].includes(b.tile)){
    const {el}=mark('choreo-spear-sweep',center(t),y,at,160*scale);
    el.innerHTML='<svg viewBox="0 0 80 40"><path d="M4 33Q39 -4 76 14M10 36Q40 8 72 16" fill="none" stroke="#454b4a" stroke-width="2.5"/><path d="M63 8L76 14L65 19" fill="#454b4a"/></svg>';
    animate(el,[{opacity:0,transform:'translate(-50%,-50%) rotate(-22deg) scale(.5)'},{opacity:.9,transform:'translate(-50%,-50%) rotate(0deg) scale(1)'},{opacity:0,transform:'translate(-50%,-50%) rotate(18deg) scale(1.15)'}],at+30*scale,Math.max(100,165*scale));
   }
   if(style==='twin-blade'&&kind==='slash'&&!['dash','teleport','phase','trap','thorns','swap_toss'].includes(b.mechanic)){
    const {el}=mark('choreo-second-edge',center(t),y,at,150*scale);
    animate(el,[{opacity:0,transform:'translate(-50%,-50%) rotate(-30deg) scale(.5)'},{opacity:.9,transform:'translate(-50%,-50%) rotate(-5deg) scale(1)'},{opacity:0,transform:'translate(-50%,-50%) rotate(25deg) scale(1.15)'}],at+75*scale,Math.max(90,135*scale));
   }
   if(style==='sword-god'&&kind==='slash'&&!['dash','teleport','phase','trap','thorns','swap_toss'].includes(b.mechanic)){
    const {el}=mark('choreo-peach-swords',center(t),y,at,160*scale);
    el.innerHTML='<svg viewBox="0 0 68 40"><path d="M6 35L44 6L55 3L48 14L13 39Z M21 30L58 3L65 2L61 11L27 35Z" fill="#d9d9d1" stroke="#454846" stroke-width="1.3"/></svg>';
    animate(el,[{opacity:0,transform:'translate(-50%,-70%) scale(.5)'},{opacity:.9,transform:'translate(-50%,-50%) scale(1)'},{opacity:0,transform:'translate(-50%,-30%) scale(1.1)'}],at+30*scale,Math.max(100,165*scale));
   }
   if(style==='twin-blade'&&kind==='slash'&&!['dash','teleport','phase','trap','thorns','swap_toss'].includes(b.mechanic)){
    const {el}=mark('choreo-twin-edge',center(t),y,at,150*scale);
    animate(el,[{opacity:0,transform:'rotate(30deg) scale(.5)'},{opacity:.85,transform:'rotate(5deg) scale(1)'},{opacity:0,transform:'rotate(-25deg) scale(1.15)'}],at+50*scale,Math.max(100,150*scale));
   }
   if(style==='dragon-elephant'&&['dragon_punch','scar_strike','ki_push','tanegashima','tetsubo','katana'].includes(b.tile)){
    const {el}=mark('choreo-earth-impact',center(t),ground+22,at,180*scale);
    animate(el,[{opacity:0,transform:'translateX(-50%) scale(.3)'},{opacity:.8,transform:'translateX(-50%) scale(1)'},{opacity:0,transform:'translateX(-50%) scale(1.5)'}],at+160*scale,Math.max(100,180*scale));
   }
   if(style==='adaptive'&&kind==='slash'&&!['dash','teleport','phase','trap','thorns','swap_toss'].includes(b.mechanic)){
    const {el}=mark('choreo-ink-edge',center(t),y,at,120*scale);
    animate(el,[{opacity:0,transform:'rotate(-40deg) scaleX(.3)'},{opacity:.85,transform:'rotate(-25deg) scaleX(1)'},{opacity:0,transform:'rotate(-10deg) scaleX(1.2)'}],at+40*scale,Math.max(90,135*scale));
   }

   // Contextual accents overlay the same resolved footprint; travel and hit timing are unchanged.
   if(custom?.visual){
    const art=custom.visual;
    const shapes={
     'flying-sword':'<path d="M3 12H13M13 6V18M14 9H42L61 12L42 15H14Z" fill="#e7e7df" stroke="#34342f" stroke-width="1.5"/>',
     'sword-qi':'<path d="M3 18Q29 -4 61 8Q36 9 13 23M8 14Q30 2 50 8" fill="none" stroke="#8eaaa7" stroke-width="2.4" stroke-linecap="round"/>',
     'talisman':'<rect x="22" y="2" width="20" height="23" rx="1" fill="#e5cf91" stroke="#92763b"/><path d="M26 7H38M32 7V21M27 14H37" fill="none" stroke="#8d4938" stroke-width="1.5"/>',
     'gu':'<path d="M4 13Q13 1 22 13T40 13T59 13M8 20Q17 8 26 20T44 20" fill="none" stroke="#7a8655" stroke-width="2.4"/><circle cx="50" cy="6" r="2" fill="#7a8655"/>',
     'silk':'<path d="M1 5Q16 23 31 7T63 12M1 12Q18 -2 34 17T63 8M1 20Q20 7 38 22T63 17" fill="none" stroke="#9a2637" stroke-width="1.6" stroke-linecap="round"/>',
     'qi-binding':'<path d="M2 13Q17 2 32 13T62 13M2 17Q17 6 32 17T62 17" fill="none" stroke="#7c9b96" stroke-width="2" stroke-dasharray="5 2"/>',
     'palm':'<path d="M10 21L12 12L16 12L16 3H20V12H23V1H27V12H30V4H34V15L39 11L42 14L34 25H17Z" fill="#d6d4c6" stroke="#6b6c5a"/><path d="M45 4Q60 14 45 24" fill="none" stroke="#8b907c" stroke-width="2"/>',
     'fire':'<path d="M8 21Q15 10 21 15Q20 2 33 2Q28 13 38 11Q44 3 52 8Q60 19 48 24H20Z" fill="#d89a65" stroke="#a15a36" stroke-width="1.2"/>',
     'water':'<path d="M2 13Q13 0 24 13T46 13T62 13M2 19Q13 6 24 19T46 19T62 19" fill="none" stroke="#648b9d" stroke-width="3"/>',
     'spear':'<path d="M2 13H50M48 8L62 13L48 18Z" fill="#9e9e95" stroke="#333" stroke-width="1.8"/>'
    };
    if(shapes[art]){
     const {el}=mark('choreo-enemy-art enemy-art-'+art,x,y,at,190*scale);
     el.innerHTML='<svg viewBox="0 0 64 28" aria-hidden="true">'+shapes[art]+'</svg>';
     el.style.setProperty('--art-dir',dx<0?-1:1);
     animate(el,[{opacity:0,transform:'translate(0,-50%) scaleX('+(dx<0?-1:1)+')'},{opacity:.95,offset:.15,transform:'translate(0,-50%) scaleX('+(dx<0?-1:1)+')'},{opacity:1,offset:.8,transform:'translate('+dx+'px,-50%) scaleX('+(dx<0?-1:1)+')'},{opacity:0,transform:'translate('+dx+'px,-50%) scaleX('+(dx<0?-1:1)+')'}],at+15*scale,Math.max(100,180*scale));
     // Retain the coverage ring and shared hit feedback, not the obsolete arrow/chain artwork.
     if(!['charge','dash','phase','teleport','smoke','swap_toss'].includes(b.mechanic))continue;
    }
   }
   if(kind==='chain'){const {el}=mark('choreo-chain',Math.min(x,center(t)),y,at,180*scale);if(b.side!=='enemy')el.classList.add('choreo-sword-pull');el.style.width=Math.abs(dx)+'px';const end=b.moves.flatMap(m=>m.type==='exchange'?m.moves:[m]).filter(m=>m.from===t||m.id===b.hits.find(h=>h.position===t)?.target).at(-1)?.to??t;const ratio=Math.abs(center(end)-x)/Math.abs(dx);const stretch=140*scale, retract=Math.max(80,moveTime);el.style.transformOrigin=dx>0?'left':'right';animate(el,[{opacity:0,transform:'scaleX(.05)',offset:0},{opacity:1,transform:'scaleX(1)',offset:stretch/(stretch+retract)},{opacity:1,transform:'scaleX('+ratio+')',offset:.98},{opacity:0,transform:'scaleX('+ratio+')',offset:1}],at+20*scale,stretch+retract);}
   else if(kind==='projectile'){const {el}=mark('choreo-projectile',x,y,at,160*scale);if(b.side!=='enemy'||b.mechanic==='meteor'){el.classList.add('choreo-flying-sword');el.innerHTML='<svg viewBox="0 0 48 16" aria-hidden="true"><path d="M3 8H11M11 3V13M12 5L36 5L47 8L36 11L12 11Z" fill="#ddd" stroke="#111" stroke-width="1.4"/></svg>';el.style.setProperty('--direction',dx<0?-1:1);if(b.side!=='enemy'&&b.tile==='arrow'){el.classList.add('choreo-dragon-wall');el.innerHTML='<svg viewBox="0 0 64 24" aria-hidden="true"><path d="M2 19Q23 -3 62 7Q35 11 14 22M4 13Q26 2 50 7" fill="none" stroke="#536d60" stroke-width="2.4" stroke-linecap="round"/></svg>';}if(style==='sword-god'||['crossbow','chakram','kunai'].includes(b.tile)&&b.side!=='enemy'){el.classList.add('choreo-sword-god');el.insertAdjacentHTML('beforeend','<svg class="sword-echo" viewBox="0 0 48 16" aria-hidden="true"><path d="M3 8H11M11 3V13M12 5L36 5L47 8L36 11L12 11Z" fill="#ddd" stroke="#777" stroke-width="1"/></svg>');}}animate(el,[{opacity:0,transform:'translateX(0)'},{opacity:1,transform:'translateX(0)'},{opacity:1,transform:'translateX('+dx+'px)'},{opacity:0,transform:'translateX('+dx+'px)'}],at+25*scale,Math.max(100,175*scale));}
   else if(b.side!=='enemy'&&b.tile==='lightning'){const {el}=mark('choreo-heaven-gate',center(t),y,at,220*scale);el.innerHTML='<svg viewBox="0 0 54 118"><path d="M8 12Q27 0 46 12M12 7L7 22M42 7L47 22" fill="none" stroke="#b39b64" stroke-width="2"/><path d="M27 4L33 65L27 112L21 65Z" fill="#e8e0c9" stroke="#5d5139" stroke-width="1.2"/><path d="M27 16V95" stroke="#fff" stroke-width="2"/></svg>';animate(el,[{opacity:0,transform:'translate(-50%,-100%) scaleY(.2)'},{opacity:1,transform:'translate(-50%,-100%) scaleY(1)',offset:.55},{opacity:0,transform:'translate(-50%,-100%) scaleY(1.1)'}],at+20*scale,Math.max(120,210*scale));}
   else if(b.side!=='enemy'&&b.tile==='swirl'&&style!=='twin-blade'){const {el}=mark('choreo-green-snake',center(t),y,at,150*scale);el.innerHTML='<svg viewBox="0 0 64 34"><path d="M3 29Q15 2 32 17T61 5M6 32Q19 8 34 21T62 10" fill="none" stroke="#557c62" stroke-width="2.5" stroke-linecap="round"/></svg>';animate(el,[{opacity:0,transform:'translate(-50%,-50%) scale(.4)'},{opacity:.9,transform:'translate(-50%,-50%) scale(1)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.3)'}],at+35*scale,Math.max(100,165*scale));}
   else if(kind==='qi'){const {el}=mark('choreo-qi',x,y,at,180*scale);el.classList.add(['lightning','blazing_suisei','earth_impale'].includes(b.tile)?'qi-sword':['ki_push','tanegashima','dragon_punch','scar_strike'].includes(b.tile)?'qi-palm':'qi-seal');animate(el,[{opacity:0,transform:'translateX(0) scale(.3)'},{opacity:.9,transform:'translateX('+dx*.4+'px) scale(.8)'},{opacity:.8,transform:'translateX('+dx+'px) scale(1.2)'},{opacity:0,transform:'translateX('+dx+'px) scale(1.6)'}],at+20*scale,Math.max(120,210*scale));}
   else if(kind!=='spear'&&!['dash','teleport','phase','trap','thorns','swap_toss','turn_only'].includes(b.mechanic)){const {el}=mark('choreo-cut',center(t),y,at,130*scale);animate(el,[{opacity:0,transform:'rotate(-35deg) scale(.3)'},{opacity:1,transform:'rotate(-20deg) scale(1)'},{opacity:0,transform:'rotate(15deg) scale(1.3)'}],at+45*scale,Math.max(90,150*scale));}
  }
 }
 let latestImpact=0;
 for(let i=0;i<beats.length;i++){
  let beat=beats[i];
  if(beat.type==='turn'){clock=Math.max(clock,hitUntil.get(beat.id)??0);clock+=turnMotion(beat,clock);continue;}
  if(beat.type==='exchange'){clock=Math.max(clock,...beat.moves.map(m=>hitUntil.get(m.id)??0));const special=events.find(e=>e.type==='special');const initiator=special?'player':beat.moves[0].id;clock+=exchangeMotion(beat,clock,initiator,special?{tile:'innate:'+special.hero}:{});continue;}
  if(beat.type==='move'){
   clock=Math.max(clock,hitUntil.get(beat.id)??0);
   const swift=beat.light||beat.kind==='move'&&(identities.get(beat.id)==='shadow'||['strider','shinobi','shadow_charger'].includes(actorData.get(beat.id)?.kind));
   if(swift){while(beats[i+1]?.type==='move'&&beats[i+1].id===beat.id&&beats[i+1].kind==='move'&&beats[i+1].from===beat.to){beat={...beat,to:beats[++i].to};}}
   const other=beats[i+1];if(beat.kind==='swap'&&other?.type==='move'&&other.kind==='swap'&&other.from===beat.to&&other.to===beat.from){clock+=exchangeMotion({moves:[beat,other]},clock,beat.id);i++;}else clock+=move(beat,clock,swift);continue;
  }
  if(beat.type==='scene'){const d=scene(beat,clock);latestImpact=Math.max(latestImpact,clock);clock+=d;continue;}
  if(beat.type==='impact'){impact(beat.hit,clock);latestImpact=Math.max(latestImpact,clock);clock+=70*scale;continue;}
  const light=['dash','phase'].includes(beat.mechanic)&&identities.get(beat.id)!=='ronin'||beat.tile==='innate:shadow';
  clock=Math.max(clock,hitUntil.get(beat.id)??0);
  clock+=prepare(beat,clock);
  const travel=['chain','projectile','qi','spear'].includes(attackVisual(beat));
  const contact=clock+(travel?160:80)*scale;
  let t=light||beat.mechanic==='charge'?clock+40*scale:contact;
  for(let j=0;j<beat.moves.length;j++){let m=beat.moves[j];if(m.type==='turn'){t=Math.max(t,hitUntil.get(m.id)??0);t+=turnMotion(m,t);continue;}if(m.type==='exchange'){t=Math.max(t,...m.moves.map(p=>hitUntil.get(p.id)??0));t+=exchangeMotion(m,t,beat.id,beat);continue;}t=Math.max(t,hitUntil.get(m.id)??0);const leap=light&&m.id===beat.id&&m.kind!=='displace';if(leap)while(beat.moves[j+1]?.id===m.id&&beat.moves[j+1]?.kind==='move'&&beat.moves[j+1]?.from===m.to)m={...m,to:beat.moves[++j].to};const other=beat.moves[j+1];if(other&&m.from===other.to&&m.to===other.from&&m.id!==other.id&&(m.kind==='swap'||other.kind==='swap')){t+=exchangeMotion({moves:[m,other]},t,beat.id,beat);j++;}else t+=move(m,t,leap);}
  const hitStart=beat.mechanic==='charge'||beat.moves.some(m=>m.type==='exchange'||m.type==='turn')?Math.max(t,contact):contact,lastHit=hitStart+Math.max(0,beat.hits.length-1)*35*scale;
  effect(beat,clock,Math.max(0,t-contact),hitStart,lastHit);
  latestImpact=Math.max(latestImpact,lastHit);
  const nativePose=beat.side==='enemy'?(options.enemyPose?.(actorData.get(beat.id),'attack')?'attack':null):playerAttackPose(identities.get(beat.id),beat.tile,beat.mechanic);
  if(nativePose&&!light){const start=beat.mechanic==='charge'?t:contact;poseWindow(beat.id,nativePose,Math.max(clock,start-35*scale),Math.max(180,220*scale),beat.facing);}
  beat.hits.forEach((h,i)=>{const at=hitStart+i*35*scale;impact(h,at);latestImpact=Math.max(latestImpact,at);});
  for(const cue of beat.aftermath??[]){const at=Math.max(contact+70*scale,t);scene(cue,at);latestImpact=Math.max(latestImpact,at);}
  const heavy=beat.boss||['tetsubo','dragon_punch','tanegashima','lightning'].includes(beat.tile);
  clock=Math.max(clock+Math.max(150,260*scale),t,latestImpact+(heavy?90:40)*scale);
 }
 // Any death recorded by the engine must complete even if a technique trace was incomplete.
 for(const [id,e] of defeated)if(!collapsing.has(id)&&lifecycle.has(id)){scene({event:e,id,position:e.position??baseline.get(id)},Math.max(0,latestImpact));}
 const total=Math.max(clock,240*scale,latestImpact+440,lifecycleEnd);
 for(const [id,track] of tracks){const actor=wrappers.get(id);if(!actor)continue;const last=track.at(-1);track.push({...last,time:total});animate(actor,track.map(p=>({transform:'translate('+p.x+'px,'+p.y+'px)',offset:clamp(p.time/total,0,1)})),0,total);}
 // The old field is replaced by the caller after duration; do not expose its original sprites for an intermediate frame.
 setTimeout(()=>{if(!field.isConnected){layer.remove();for(const pose of poseOverlays)pose.remove();}},total+80);
 return {duration:Math.ceil(total+35),handled};
}
