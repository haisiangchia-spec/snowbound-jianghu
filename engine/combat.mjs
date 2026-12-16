import {scheduleHazard,tickHazards} from './hazards.mjs';
import {initItems,itemTurnEnd,collectGround,useItem,sell,pickup} from './consumables.mjs';
import {level,attackBonus,comboEffects,comboStatuses} from './skills.mjs';
import {lights} from './boss-late.mjs';
import {formations,finals} from './boss-mid.mjs';
import {refreshIntents,makeEnemy,makeSpecial} from './enemy-ai.mjs';
import {validateHero,special,signature} from './characters.mjs';
import {hit,displace,swap,status,tickStatuses,shockwave,triggerTrap} from './effects.mjs';
import {targets, ready, recover, spend, resetEncounter} from './primitives.mjs';
const fail=m=>{throw Error(m)};
const live=a=>a.hp>0;
const supported=new Set(['front_1','back_1','both_1','front_1_2','front_2','both_1_2','both_2','nearest_front','furthest_front','nearest_back','nearest_both','nearest_two_front','nearest_front_max_3','wounded','center','mirror','locked_cell']);
const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
export function createBattle({cells,player,enemies=[],tiles=[],coins=0,policy,inventory=[],groundItems=[]}) {
 if(![5,7,9].includes(cells))fail('invalid arena');
 if(!['immediate','next_turn'].includes(policy?.cooldownTick))fail('explicit candidate cooldown timing required');
 player=structuredClone(player);validateHero(player);
 const actors=[{...player,id:'player',side:'player'},...enemies.map(e=>({...e,side:'enemy'}))].map(a=>({...a,shield:a.shield??0,initialHp:a.initialHp??a.hp}));
 if(new Set(actors.map(a=>a.id)).size!==actors.length||new Set(actors.filter(a=>!a.airborne).map(a=>a.position)).size!==actors.filter(a=>!a.airborne).length)fail('duplicate actor or position');
 for(const a of actors)if(typeof a.id!=='string'||!int(a.position,0,cells-1)||![-1,1].includes(a.facing)||!int(a.hp,1,100000)||!int(a.shield,0,100000))fail('invalid actor');
 if(new Set(tiles.map(t=>t.id)).size!==tiles.length)fail('duplicate tile instance');
 for(const t of tiles)if(typeof t.id!=='string'||!int(t.cooldown,0,8)||!int(t.damage,0,100000)||!int(t.remaining??0,0,t.cooldown))fail('invalid tile');
 if(!int(coins,0,100000000))fail('invalid coins');
 const state={cells,coins,traps:[],hazards:[],actors:structuredClone(actors),tiles:structuredClone(tiles).map(t=>({...t,remaining:t.remaining??0})),queue:[],turn:0,outcome:enemies.length?'active':'cleared',policy:{...policy},events:[],stats:{playerKills:0,friendlyFireKills:0,combos:0,largestCombo:0},turnKills:0};
 initItems(state,inventory,groundItems);for(const a of state.actors)if(a.kind==='nobunaga')a.lights=lights(state,a);if(policy.enemyAI)refreshIntents(state);return state;
}
const actor=(s,id)=>s.actors.find(a=>a.id===id);
const at=(s,x)=>s.actors.find(a=>live(a)&&!a.airborne&&a.position===x);
const tile=(s,id)=>s.tiles.find(t=>t.id===id)??fail('unknown tile');
const emit=(s,type,data={})=>s.events.push({turn:s.turn,type,...data});
function move(s,a,d){const x=a.position+d;if(x<0||x>=s.cells||at(s,x))return false; a.position=x;emit(s,'move',{id:a.id,position:x});triggerTrap(s,a);return true;}
// Presentation trace: events only, no RNG, action or state-rule changes.
function reverseFacing(s,a){a.facing*=-1;emit(s,'turn_facing',{id:a.id,facing:a.facing});}
function attack(s,a,t){
 const before=s.actors.map(x=>({id:x.id,position:x.position,facing:x.facing,hp:x.hp}));
 const start=s.events.length;
 emit(s,'technique_start',{id:a.id,tile:t.kind??t.id,ability:t.ability??null,mechanic:t.mechanic,target:t.target,position:a.position,facing:a.facing,actorKind:a.kind??null,boss:!!a.boss,side:a.side,lockedCell:t.lockedCell??null});
 try{return resolveAttack(s,a,t);}
 finally{emit(s,'technique_end',{id:a.id,tile:t.kind??t.id,position:a.position,before,after:s.actors.map(x=>({id:x.id,position:x.position,facing:x.facing,hp:x.hp})),cells:s.events.slice(start).filter(e=>e.type==='attack'&&e.id===a.id).flatMap(e=>e.cells??[])});}
}
function resolveAttack(s,a,t){
 if(['bomb','corrupted_wave','corrupted_barrage','corrupted_pulse','corrupted_explosion'].includes(t.mechanic)){scheduleHazard(s,a,t.mechanic,{direction:t.direction??a.facing});return false;}
 if(t.mechanic==='turn_only'){reverseFacing(s,a);return false;}
 const modes=['damage','push','pull','swap','queue_age_bonus','hookblade','nonlethal','kunai','crossbow','chakram','mon','smoke','apply_curse','sai','flip','meteor','blazing','recoil','charge','phase','sharp_turn','swap_toss','dash','teleport','trap','thorns','signature'];const ench=t.enchantment??null;
 if(!modes.includes(t.mechanic)||!supported.has(t.target)||![null,'poison','ice','curse','double_strike','shockwave','perfect_strike','free_play'].includes(ench))fail('unsupported attack: '+t.id);
 let perfect=false;
 const geometry=()=>t.target==='locked_cell'?(int(t.lockedCell,0,s.cells-1)?[t.lockedCell]:[]):t.target==='wounded'?s.actors.filter(b=>live(b)&&b.id!==a.id&&b.hp<(b.maxHp??b.initialHp)).map(b=>b.position):targets({cells:s.cells,position:a.position,facing:a.facing,occupied:s.actors.filter(b=>live(b)&&!b.airborne).map(b=>b.position)},t.target);
 function strike(b,damage){if(!b||b===a||!live(b)||!live(a))return false;const direction=Math.sign(b.position-a.position);
 if(t.mechanic==='smoke'&&!swap(s,a,b))return false; // displacement precedes death effects
 if(t.mechanic==='sai'&&b.intent?.type==='attack'&&!b.status?.freeze)damage*=2;
 damage+=attackBonus(s,a,b,t);const result=hit(s,a,b,damage,{nonlethal:t.mechanic==='nonlethal'});perfect||=result.exact;
 if(ench==='shockwave')shockwave(s,a,b);
 if(['poison','ice','curse'].includes(ench))status(s,b,ench==='ice'?'freeze':ench,ench==='curse'?1:3,a);
 if(t.mechanic==='apply_curse')status(s,b,'curse',1,a);
 if(t.mechanic==='push')displace(s,a,b,direction,t.distance??1);
 if(t.mechanic==='pull')displace(s,a,b,-direction,Math.max(0,Math.abs(b.position-a.position)-1));
 if(t.mechanic==='swap')swap(s,a,b);
 if(t.mechanic==='flip'&&live(b)&&!b.heavy)reverseFacing(s,b);
 if(t.mechanic==='blazing'&&!live(b))for(const d of [-1,1])hit(s,a,at(s,b.position+d),2,{kind:'explosion'});
 if(t.mechanic==='recoil'){displace(s,a,b,direction,1);displace(s,a,a,-direction,1);}
 return !live(b);}
 for(let repeat=0;repeat<(ench==='double_strike'?2:1)&&live(a);repeat++){
 if(t.mechanic==='signature'){signature(s,a);continue;}
 if(t.mechanic==='crossbow'&&t.unloaded){t.unloaded=false;emit(s,'reload',{id:t.id});continue;}
 if(t.mechanic==='mon'){if(s.coins<1){emit(s,'insufficient_coins',{id:t.id});continue;}s.coins--;}
 let damage=t.damage;
 if(t.mechanic==='queue_age_bonus')damage+=s.turn-(t.queuedAt??s.turn);
 if(t.mechanic==='chakram'){damage+=t.charge??0;t.charge=0;}
 let cells=geometry();
 const coverage=xs=>emit(s,'technique_coverage',{id:a.id,cells:[...new Set(xs.filter(x=>int(x,0,s.cells-1)))]});
 const d=t.target==='nearest_back'?-a.facing:a.facing;
 if(t.mechanic==='sharp_turn'){reverseFacing(s,a);cells=geometry();}
 if(t.mechanic==='dash'){while(live(a)&&move(s,a,d)){};continue;}
 if(t.mechanic==='teleport'){coverage(cells);const x=cells[0],b=at(s,x);if(b&&b!==a)swap(s,a,b);else if(!b){a.position=x;triggerTrap(s,a);}if(t.kind==='mirror')reverseFacing(s,a);continue;}
 if(t.mechanic==='swap_toss'){const x=a.position+a.facing,y=a.position-a.facing,b=at(s,x),c=at(s,y);coverage([x,y]);if(x>=0&&x<s.cells&&y>=0&&y<s.cells&&!b?.heavy&&!c?.heavy){if(b)b.position=y;if(c)c.position=x;if(b)triggerTrap(s,b);if(c)triggerTrap(s,c);}continue;}
 if(t.mechanic==='trap'||t.mechanic==='thorns'){coverage(cells);const x=cells[0];if(x!==undefined&&!at(s,x)&&!s.traps.some(o=>o.position===x)){if(t.mechanic==='trap')s.traps.push({position:x,damage,source:a.id,enchantment:ench});else s.actors.push({id:'barrier:'+s.turn+':'+t.id,side:a.side,position:x,facing:a.facing,hp:1,initialHp:1,shield:0,barrier:true,retaliation:damage});}continue;}
 if(t.mechanic==='charge'){if(cells.length){while(live(a)&&Math.abs(cells[0]-a.position)>1&&move(s,a,d)){};if(Math.abs(cells[0]-a.position)!==1)cells=[];}else while(live(a)&&move(s,a,d)){};}
 if(t.mechanic==='phase'){let x=a.position+d;const crossed=[];while(x>=0&&x<s.cells&&at(s,x)){crossed.push(at(s,x));x+=d;}if(x>=0&&x<s.cells){coverage(crossed.map(b=>b.position));a.position=x;triggerTrap(s,a);for(const b of crossed)strike(b,damage);}continue;}
 if(t.mechanic==='meteor'){const b=at(s,cells[0]);if(b){coverage([...cells,a.position-a.facing]);strike(b,damage);strike(at(s,a.position-a.facing),damage);}continue;}
 coverage(cells);
 if(t.mechanic==='kunai'){for(let i=0;i<damage&&live(a);i++){const xs=geometry();coverage(xs);strike(at(s,xs[0]),1);}}
 else if(t.mechanic==='hookblade'){while(damage>0&&live(a)){coverage([a.position+a.facing]);const b=at(s,a.position+a.facing);if(!strike(b,damage))break;if(!move(s,a,a.facing))break;damage--;}}
 else for(const x of cells)strike(at(s,x),damage);
 if(t.mechanic==='crossbow')t.unloaded=true;
 emit(s,'attack',{id:a.id,tile:t.id,cells});}
 return ench==='perfect_strike'&&perfect;
}
function outcome(s){s.outcome=!live(actor(s,'player'))?'defeat':s.actors.some(a=>a.side==='enemy'&&live(a)&&!a.barrier)?'active':'cleared';}
// Encounter-specific automatic reinforcements, independent of boss actions.
function spawnMid(s,a,kind,position){const e=(['blight_charger','barricade'].includes(kind)?makeSpecial:makeEnemy)(kind,{id:a.id+':support:'+s.turn+':'+s.actors.length,position,facing:position<actor(s,'player').position?1:-1,day:s.policy.day??a.day??1});s.actors.push({...e,side:'enemy',shield:0,initialHp:e.hp,summoned:true,summonOwner:a.id,bornTurn:s.turn});emit(s,'spawn',{id:e.id,parent:a.id,position:e.position,kind:e.kind});}
function midTick(s){for(const a of s.actors.filter(b=>live(b)&&b.boss)){const free=()=>Array.from({length:s.cells},(_,i)=>i).filter(x=>!at(s,x));const support=()=>s.actors.filter(b=>live(b)&&b.summonOwner===a.id);
 if(a.kind==='kowa'&&(s.turn===1||s.turn%4===0)){const pool=['ashigaru','yumi_sniper','guardian',...(a.bossCorrupted?['grappler']:[])];while(support().length<2&&free().length){const cells=free();spawnMid(s,a,pool[(s.turn+support().length)%pool.length],cells[(s.turn+support().length)%cells.length]);}}
 if(a.kind==='sato'&&a.act%2===0&&!support().length){a.act++;a.actActions=0;a.offstage=false;emit(s,'act',{id:a.id,act:a.act});if(a.act===5){const list=finals[(a.bossCorrupted?2:0)];for(const kind of list){const x=free()[0];if(x!==undefined)spawnMid(s,a,kind,x);}}}
 }}
function lateTransitions(s){for(const a of s.actors.filter(b=>live(b)&&b.boss)){
 if(a.kind==='shogun'&&a.phase===1&&a.hp<=a.maxHp/2){a.phase=2;delete a.pending;for(const b of s.actors)if(b!==a&&b.side==='enemy')b.hp=0;a.intent={type:'wait'};emit(s,'boss_phase',{id:a.id,phase:2});}
 if(a.kind==='corrupted_soul'&&!a.soulHalf&&a.hp<=35){a.soulHalf=true;a.airborne=true;if(a.status)delete a.status.poison;a.soulPulse=true;delete a.pending;a.intent={type:'wait'};emit(s,'boss_phase',{id:a.id,phase:2});}
 }}
function lateTick(s){for(const a of s.actors.filter(live)){if(a.kind==='nobunaga'&&a.lightDirty){a.lightCycle++;a.lights=lights(s,a);a.lightDirty=false;}if(a.kind==='ieyasu')a.patience++;}}
function enemyStep(s,a){if(a.offstage)return;if(a.status?.freeze>0){emit(s,'frozen_skip',{id:a.id});return;}const i=a.intent;if(!i)fail('missing scripted intention: '+a.id);if(a.ai&&s.policy.enemyAI){if(i.type!=='prepare'&&!i.holdPending)delete a.pending;if(i.type!=='move'||i.retreat)delete a.retreat;}
 if(a.boss&&i.type!=='prepare'&&i.type!=='turn')a.bossActions++;
 if(a.kind==='sato'&&a.act%2===1&&i.type!=='turn')a.actActions++;switch(i.type){case 'boss_swap':{const b=actor(s,i.targetId);if(b)swap(s,a,b);break;}case 'support_summon':{if(!at(s,i.position))spawnMid(s,a,i.kind,i.position);break;}case 'soul_cancel':a.soulCycle=0;a.skipSecondTriad=false;break;case 'soul_summon':{for(let j=0;j<2;j++){const x=Array.from({length:s.cells},(_,k)=>k).find(k=>!at(s,k));if(x!==undefined)spawnMid(s,a,'shadow_charger',x);}a.soulCycle++;break;}case 'soul_triad':{if(a.soulCycle===2)a.skipSecondTriad=!s.actors.some(b=>live(b)&&b.summonOwner===a.id);for(const x of [i.position-1,i.position,i.position+1]){const b=at(s,x);if(b)hit(s,a,b,1);}a.position=i.position;a.airborne=Boolean(at(s,i.position));a.soulCycle=(a.soulCycle+1)%4;break;}case 'soul_rise':a.airborne=true;if(a.status)delete a.status.poison;emit(s,'rise',{id:a.id,position:a.position});break;case 'soul_pulse':a.soulPulse=false;scheduleHazard(s,a,'corrupted_pulse');break;case 'statue_add':a.statueQueue.push(structuredClone(i.attack));break;case 'maku':{a.act++;a.actActions=0;a.offstage=true;const count=a.bossCorrupted?5:4;const index=a.act===2?(s.policy.satoFormation??0)%count:((a.lastFormation??0)+1)%count;a.lastFormation=index;for(const kind of formations[index]){const x=Array.from({length:s.cells},(_,j)=>j).find(j=>!at(s,j));if(x!==undefined)spawnMid(s,a,kind,x);}emit(s,'act',{id:a.id,act:a.act});break;}case 'sequence':if(!a.boss)fail('unsupported sequence');for(const action of i.actions){if(!live(a)||!live(actor(s,'player')))break;attack(s,a,{...action,id:'boss_sequence'});}if(i.comboIndex!==undefined)a.lastCombo=i.comboIndex;if(i.openingBarrage)a.openingBarrage=true;if(i.followup)a.followup=true;if(i.clearFollowup)a.followup=false;if(i.clearPatience)a.patience=0;if(i.clearStatue){a.statueQueue=[];a.statueCycle++;}break;case 'wait':break;case 'move':if(![-1,1].includes(i.direction))fail('invalid enemy direction');if(move(s,a,i.direction)&&a.ai&&i.dash)while(live(a)&&move(s,a,i.direction)){};if(i.clearRetreat)a.fumikoRetreat=false;break;case 'turn':reverseFacing(s,a);break;
 case 'prepare':if(!a.ai||!s.policy.enemyAI)fail('unsupported enemy intention');a.pending=structuredClone(i.next);break;
 case 'shield':{if(!a.ai||!s.policy.enemyAI)fail('unsupported enemy intention');const b=actor(s,i.targetId);if(b&&live(b)&&!b.shield){b.shield=1;emit(s,'shield_gain',{target:b.id,source:a.id});}break;}
 case 'mark':if(!a.ai||!s.policy.enemyAI)fail('unsupported enemy intention');status(s,actor(s,'player'),'curse',1,a);break;
 case 'summon':if(i.cycle!==undefined)a.lastCycle=i.cycle;if(i.count===2){for(let j=0;j<2;j++){const x=Array.from({length:s.cells},(_,k)=>k).find(k=>!at(s,k));if(x===undefined||s.actors.filter(b=>live(b)&&b.summonOwner===a.id).length>=i.cap)break;spawnMid(s,a,i.kind,x);}break;}if(!a.ai||!s.policy.enemyAI)fail('unsupported enemy intention');if(!at(s,i.position)&&i.position>=0&&i.position<s.cells&&(a.boss?s.actors.filter(b=>live(b)&&b.summonOwner===a.id).length<(i.cap??2):s.actors.filter(b=>live(b)&&b.side==='enemy'&&!b.barrier).length<(s.cells+1)/2)){const kind=a.boss?i.kind:a.kind==='warden'?'blight_charger':'ashigaru';const e=(['blight_charger','barricade'].includes(kind)?makeSpecial:makeEnemy)(kind,{id:a.id+':summon:'+s.turn,position:i.position,facing:a.facing,day:s.policy.day??1});s.actors.push({...e,side:'enemy',shield:0,initialHp:e.hp,summoned:true,...(a.boss?{summonOwner:a.id}:{})});emit(s,'spawn',{id:e.id,parent:a.id,position:e.position,kind:e.kind});}break;
 case 'attack':if(!int(i.damage,0,100000))fail('invalid enemy damage');attack(s,a,{...i,id:'scripted',mechanic:a.ai&&s.policy.enemyAI?i.mechanic:'damage',enchantment:i.enchantment??(a.doubleStriker&&i.ability!=='copy'?'double_strike':null)});if(i.flag&&a.boss)a[i.flag]=true;if(a.ai&&a.kind==='ashigaru')a.retreat=true;if(a.ai&&(a.kind==='guardian'||a.boss&&a.aggro)&&live(a))move(s,a,a.facing);break;default:fail('unsupported enemy intention');}emit(s,'enemy_action',{id:a.id,action:i.type});}
// Inputs are transactional: the source state never changes, even when a rule is unsupported.
export function step(previous,input){if(previous.outcome!=='active')fail('battle ended');if(input.type==='use_item')return useItem(previous,input.index,{reroll:input.reroll});if(input.type==='sell_item')return sell(previous,input.index);if(input.type==='pickup_item')return pickup(previous,input.index);const s=structuredClone(previous),p=actor(s,'player');s.events=[];s.turnKills=0;s.comboStatusApplied=false;s.tileMoved=false;let advance=true;const used=new Set();let specialUsed=false;switch(input.type){
 case 'move':{const d=input.direction;if(![-1,1].includes(d))fail('invalid direction');if(at(s,p.position+d)&&p.hero){if(p.specialRemaining>0||!special(s,p,d))fail('blocked special movement');p.specialRemaining=p.specialCooldown;specialUsed=true;}else{if(!move(s,p,d))fail('blocked movement');if(p.hero==='shadow')while(live(p)&&move(s,p,d)){};}break;}
 case 'turn':if(level(s,'Two-Faced Dancer')){advance=false;if(p.lastInput==='turn')status(s,p,'curse',1,p);}reverseFacing(s,p);break;
 case 'wait':break;
 case 'queue':{const t=tile(s,input.id);if(!ready(t)||s.queue.includes(t.id)||s.queue.length>=3)fail('cannot queue');s.queue.push(t.id);t.queuedAt=s.turn;advance=!(t.freePlay||t.enchantment==='free_play');emit(s,'queue',{id:t.id});break;}
 case 'remove':if(!s.queue.includes(input.id))fail('not queued');s.queue=s.queue.filter(x=>x!==input.id);advance=false;break;
 case 'reorder':if(!Array.isArray(input.ids)||input.ids.length!==s.queue.length||new Set(input.ids).size!==s.queue.length||input.ids.some(x=>!s.queue.includes(x)))fail('invalid reorder');s.queue=[...input.ids];advance=false;break;
 case 'execute':if(!s.queue.length)fail('empty queue');for(const id of s.queue){const t=tile(s,id);if(!live(p))break;const pos=p.position,kills=s.turnKills;const perfect=attack(s,p,t);if(p.position!==pos)s.tileMoved=true;Object.assign(t,spend(t));if(s.turnKills>kills&&s.turnKills>=2)t.remaining=Math.max(0,t.remaining-4*level(s,'Combo Recharge'));if(perfect)t.remaining=0;used.add(id);}s.queue=[];break;
 default:fail('unsupported player input');}
 if(p.skills)p.lastInput=input.type;if(advance){s.turn++;comboStatuses(s,status);lateTransitions(s);outcome(s);if(s.outcome==='active')for(const a of s.actors.filter(a=>a.side==='enemy')){if(!live(p))break;if(live(a)&&!a.barrier&&a.bornTurn!==s.turn&&!(a.kind==='corrupted_progeny'&&!a.intent))enemyStep(s,a);}tickHazards(s);tickStatuses(s);lateTransitions(s);lateTick(s);if(live(p))midTick(s);comboEffects(s,used,status);s.stats.combos+=Math.max(0,s.turnKills-1);s.stats.largestCombo=Math.max(s.stats.largestCombo,s.turnKills);if(p.hero&&(!specialUsed||s.policy.cooldownTick==='immediate'))p.specialRemaining=Math.max(0,p.specialRemaining-1-(input.type==='wait'?level(s,'Mindfulness'):0));s.tiles=s.tiles.map(t=>used.has(t.id)&&s.policy.cooldownTick==='next_turn'?t:recover(t,1+(input.type==='wait'?level(s,'Mindfulness'):0)));itemTurnEnd(s);outcome(s);if(s.outcome==='cleared'&&!s.wave)collectGround(s);if(s.policy.enemyAI&&s.outcome==='active')refreshIntents(s);emit(s,'tick',{outcome:s.outcome});}return s;}
export function nextEncounter(s,{cells=s.cells,position,facing,enemies}){if(s.outcome!=='cleared')fail('encounter not cleared');return createBattle({cells,player:{...actor(s,'player'),position,facing,...(actor(s,'player').skills?{shield:level(s,'Fortress')?level(s,'Fortress'):level(s,'Shield Retention')?actor(s,'player').shield:0} :{}),...(actor(s,'player').hero?{specialRemaining:0}:{})},enemies,tiles:resetEncounter(s.tiles),coins:s.coins,policy:{...s.policy,itemSeed:s.itemSeed??s.policy.itemSeed},inventory:s.inventory});}
