// Presentation only: chronological traces from the resolved turn, never changes battle state.
export const chineseTechniques=Object.freeze({
katana:'快剑',tetsubo:'破山棍',sai:'截脉手',blade_patience:'蓄剑意',hookblade:'追魂刀',dragon_punch:'龙象劲',bo:'回身棍',back_strike:'回锋剑',swirl:'双刀横扫',twin_tessen:'两袖青蛇',spear:'刹那枪',shadow_kama:'藏月刃',nagiboku:'慈悲棍',earth_impale:'六剑阵',meteor_hammer:'御剑术',blazing_suisei:'爆裂剑气',shuriken:'飞镖',arrow:'弓射',kunai:'千针雨',mon:'金钱镖',crossbow:'连弩',grappling_hook:'红丝缚',ki_push:'气劲推掌',tanegashima:'惊雷掌',chakram:'聚魂剑',lightning:'剑开天门',scar_strike:'寻血掌',trap:'暗蒺藜',thorns:'剑障',charge:'进身斩',shadow_dash:'无影步',smoke_bomb:'烟云步',back_charge:'回身冲斩',back_shadow_dash:'逆影步',back_smoke_bomb:'逆云步',curse:'封脉印',sharp_turn:'转身斩',signature_move:'绝学',swap_toss:'逆转劲',dash:'踏云步',origin_symmetry:'归中式',mirror:'镜影步'});
const innate={wanderer:'诡步',ronin:'枪震',shadow:'白狐步',jujitsuka:'龙象摔',chain_master:'飞剑移位'};
const projectile=new Set(['arrow','crossbow','shuriken','kunai','mon','meteor_hammer','chakram']);
const qi=new Set(['ki_push','tanegashima','lightning','blazing_suisei','earth_impale','scar_strike','curse','dragon_punch']);
const movement=new Set(['move','displace','swap']);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function choreographyPlan(before,events,after){
 const positions=new Map(before.map(a=>[a.id,a.position])),beats=[];
 let active=null;
 function shift(id,to,kind='move',list=beats){const from=positions.get(id);if(!Number.isInteger(from)||!Number.isInteger(to)||from===to)return;list.push({type:'move',id,from,to,kind});positions.set(id,to);}
 function moveEvent(e,list){if(e.type==='swap'){const a=positions.get(e.id),b=positions.get(e.target);shift(e.id,b,'swap',list);shift(e.target,a,'swap',list);}else shift(e.id,e.position,e.type,list);}
 for(const e of events){
  if(e.type==='technique_start'){active={...e,type:'technique',moves:[],hits:[],cells:[]};continue;}
  if(e.type==='technique_end'&&active){
   for(const a of e.after??[])shift(a.id,a.position,active.mechanic==='teleport'?'teleport':'technique',active.moves);
   active.cells=[...new Set([...(e.cells??[]),...active.hits.map(h=>h.position)].filter(Number.isInteger))];beats.push(active);active=null;continue;
  }
  if(movement.has(e.type)){moveEvent(e,active?.moves??beats);continue;}
  if(active&&['damage','block'].includes(e.type)){active.hits.push({...e,position:positions.get(e.target)});continue;}
  if(e.type==='special'&&!active)beats.push({type:'technique',id:'player',tile:'innate:'+e.hero,position:positions.get('player'),facing:e.direction,moves:[],hits:[],cells:[]});
 }
 // Direct position assignments (phase, toss, special, boss movement) need not emit individual moves.
 for(const a of after??[])if(!a.offstage)shift(a.id,a.position,'direct');
 return beats;
}
function chinese(beat){if(beat.tile.startsWith('innate:'))return innate[beat.tile.slice(7)]??'绝学';return chineseTechniques[beat.tile]??(beat.mechanic==='pull'?'牵引':beat.mechanic==='push'?'气劲':beat.target?.includes('nearest')?'远击':'出招');}
export function playChoreography(field,before,events,after){
 if(!field||!events?.length||matchMedia('(prefers-reduced-motion: reduce)').matches)return 0;
 const beats=choreographyPlan(before,events,after);if(!beats.length)return 0;
 const cells=[...field.querySelectorAll('.cell')],rect=field.getBoundingClientRect(),box=cells.map(c=>c.getBoundingClientRect()),actors=new Map([...field.querySelectorAll('[data-actor]')].map(a=>[a.dataset.actor,a.querySelector('button[data-info]')]));
 if(!box.length)return 0;
 const center=x=>box[x]?box[x].left-rect.left+box[x].width/2:0;
 const baseline=new Map(before.map(a=>[a.id,a.position]));
 const offsets=new Map(),tracks=new Map();
 const layer=document.createElement('div');layer.className='choreo-layer';layer.setAttribute('aria-hidden','true');field.append(layer);
 const ground=box[0].bottom-rect.top-(field.querySelector('.floor')?.getBoundingClientRect().height??18)-35;
 let clock=0;
 const scale=Math.min(1,1350/Math.max(1,beats.reduce((n,b)=>n+(b.type==='technique'?240+b.moves.length*55:90),0)));
 const mark=(className,x,y,delay,duration,txt)=>{const el=document.createElement('span');el.className=className;el.style.left=x+'px';el.style.top=y+'px';el.textContent=txt??'';layer.append(el);return {el,delay,duration};};
 const animate=(el,frames,delay,duration)=>el.animate(frames,{delay,duration,fill:'both',easing:'linear'});
 function move(b,at){const actor=actors.get(b.id);if(!actor||!baseline.has(b.id))return 0;const from=offsets.get(b.id)??0,to=center(b.to)-center(baseline.get(b.id)),duration=clamp(70+Math.abs(b.to-b.from)*45,100,320)*scale;const track=tracks.get(b.id)??[{time:0,x:0,y:0}];track.push({time:at,x:from,y:0},{time:at+duration*.5,x:(from+to)/2,y:b.kind==='swap'?-12:0},{time:at+duration,x:to,y:0});tracks.set(b.id,track);offsets.set(b.id,to);return duration;}
 function effect(b,at){
  const x=center(b.position),y=ground-30,actor=actors.get(b.id);
  const bubble=mark('choreo-callout',x,y-50,at,220*scale,chinese(b));
  animate(bubble.el,[{opacity:0,transform:'translate(-50%,-100%) scale(.85)'},{opacity:1,transform:'translate(-50%,-100%) scale(1)'},{opacity:1},{opacity:0}],at,Math.max(150,230*scale));
  const targets=b.cells.length?b.cells:[clamp(b.position+(b.facing??1),0,box.length-1)];
  const kind=b.mechanic==='pull'?'chain':projectile.has(b.tile)?'projectile':qi.has(b.tile)||b.mechanic==='push'?'qi':b.mechanic==='damage'&&targets.some(t=>Math.abs(t-b.position)>2)?'projectile':'slash';
  for(const t of targets){if(t===b.position||!box[t])continue;const dx=center(t)-x;
   if(kind==='chain'){const {el}=mark('choreo-chain',Math.min(x,center(t)),y,at,180*scale);el.style.width=Math.abs(dx)+'px';animate(el,[{opacity:0,transform:'scaleX(.05)'},{opacity:1,transform:'scaleX(1)'},{opacity:1},{opacity:0,transform:'scaleX(.05)'}],at+35*scale,Math.max(110,200*scale));el.style.transformOrigin=dx>0?'left':'right';}
   else if(kind==='projectile'){const {el}=mark('choreo-projectile',x,y,at,160*scale);animate(el,[{opacity:0,transform:'translateX(0)'},{opacity:1,transform:'translateX(0)'},{opacity:1,transform:'translateX('+dx+'px)'},{opacity:0,transform:'translateX('+dx+'px)'}],at+25*scale,Math.max(100,175*scale));}
   else if(kind==='qi'){const {el}=mark('choreo-qi',x,y,at,180*scale);animate(el,[{opacity:0,transform:'translateX(0) scale(.3)'},{opacity:.9,transform:'translateX('+dx*.4+'px) scale(.8)'},{opacity:.8,transform:'translateX('+dx+'px) scale(1.2)'},{opacity:0,transform:'translateX('+dx+'px) scale(1.6)'}],at+20*scale,Math.max(120,210*scale));}
   else if(!['dash','teleport','phase','trap','thorns','swap_toss'].includes(b.mechanic)){const {el}=mark('choreo-cut',center(t),y,at,130*scale);animate(el,[{opacity:0,transform:'rotate(-35deg) scale(.3)'},{opacity:1,transform:'rotate(-20deg) scale(1)'},{opacity:0,transform:'rotate(15deg) scale(1.3)'}],at+45*scale,Math.max(90,150*scale));}
  }
 }
 for(const beat of beats){
  if(beat.type==='move'){clock+=move(beat,clock);continue;}
  effect(beat,clock);let t=clock+65*scale;
  for(const m of beat.moves)t+=move(m,t);
  clock=Math.max(clock+Math.max(150,240*scale),t);
 }
 const total=Math.max(clock,240*scale);
 for(const [id,track] of tracks){const actor=actors.get(id);if(!actor)continue;const last=track.at(-1);track.push({...last,time:total});animate(actor,track.map(p=>({transform:'translate('+p.x+'px,'+p.y+'px)',offset:clamp(p.time/total,0,1)})),0,total);}
 setTimeout(()=>layer.remove(),total+30);
 return Math.ceil(total+35);
}
