import {hit,at,live,emit} from './effects.mjs';
// Candidate timing: first wave/ring/pulse resolves on cast turn, bomb two turns later.
// Healing equals listed attack damage, capped at maximum HP; exact original healing unverified.
export function scheduleHazard(s,a,kind,{direction=a.facing}={}){
 if(!['bomb','corrupted_wave','corrupted_barrage','corrupted_pulse','corrupted_explosion'].includes(kind))throw Error('unknown hazard');
 if(![-1,1].includes(direction))throw Error('invalid hazard direction');
 // Corrupted Wave always starts at the left edge, regardless of caster facing.
 if(kind==='corrupted_wave')direction=1;
 const position=kind==='bomb'?a.position+a.facing:kind==='corrupted_wave'?(direction===1?0:s.cells-1):a.position;
 if(position<0||position>=s.cells)return false;
 const h={kind,source:a.id,position,direction,age:0,next:s.turn+(kind==='bomb'?2:0)};
 (s.hazards??=[]).push(h);emit(s,'hazard_schedule',{...h});return true;
}
export function tickHazards(s){
 const remaining=[];for(const h of s.hazards??[]){if(h.next>s.turn){remaining.push(h);continue;}
 const source=s.actors.find(a=>a.id===h.source);if(!source)continue;
 let cells,damage,again=false;
 switch(h.kind){
 case 'bomb':cells=[h.position-1,h.position,h.position+1];damage=3;break;
 case 'corrupted_wave':cells=[h.position+h.direction*h.age];damage=1;again=cells[0]+h.direction>=0&&cells[0]+h.direction<s.cells;break;
 case 'corrupted_barrage':{const r=h.age+1;cells=[h.position-r,h.position+r];damage=3;again=h.position-r>0||h.position+r<s.cells-1;break;}
 case 'corrupted_pulse':cells=Array.from({length:s.cells},(_,i)=>i).filter(i=>i%2===h.age%2);damage=3;again=h.age<2;break;
 case 'corrupted_explosion':cells=Array.from({length:s.cells},(_,i)=>i);damage=1;break;
 }
 cells=cells.filter(x=>x>=0&&x<s.cells);emit(s,'hazard_hit',{kind:h.kind,cells,damage,source:h.source});
 const targets=cells.map(x=>at(s,x)).filter(Boolean);for(const b of targets){if(!live(b))continue;if(b.boss&&['corrupted_wave','corrupted_barrage'].includes(h.kind)){const amount=Math.min(damage,(b.maxHp??b.initialHp)-b.hp);if(amount>0){b.hp+=amount;if(b.sharedHp)for(const peer of s.actors)if(peer.sharedHp===b.sharedHp)peer.hp=b.hp;emit(s,'hazard_heal',{target:b.id,amount});}}else hit(s,source,b,damage,{kind:h.kind});}
 if(again){h.age++;h.next=s.turn+1;remaining.push(h);}
 }s.hazards=remaining;
}
