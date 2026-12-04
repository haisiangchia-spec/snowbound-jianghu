// Pure geometry only. No assumed turn ordering or enemy decisions.
export function targets({cells,position,facing,occupied}, rule) {
 if (![5,7,9].includes(cells)||!Number.isInteger(position)||position<0||position>=cells||![-1,1].includes(facing)) throw Error('invalid battlefield');
 const valid=x=>x>=0&&x<cells;
 const line=d=>Array.from({length:cells-1},(_,i)=>position+(i+1)*d).filter(valid);
 const front=line(facing), back=line(-facing), f=front.filter(x=>occupied.includes(x)), b=back.filter(x=>occupied.includes(x));
 const patterns={front_1:()=>[position+facing],back_1:()=>[position-facing],both_1:()=>[position+facing,position-facing],front_1_2:()=>[position+facing,position+2*facing],front_2:()=>[position+2*facing],both_1_2:()=>[position+facing,position+2*facing,position-facing,position-2*facing],both_2:()=>[position+2*facing,position-2*facing],nearest_front_max_3:()=>f.filter(x=>Math.abs(x-position)<=3).slice(0,1),nearest_front:()=>f.slice(0,1),nearest_two_front:()=>f.slice(0,2),furthest_front:()=>f.slice(-1),nearest_back:()=>b.slice(0,1),nearest_both:()=>[...f.slice(0,1),...b.slice(0,1)],center:()=>[(cells-1)/2],mirror:()=>[cells-1-position]};
 if(!Object.hasOwn(patterns,rule))throw Error('unimplemented targeting: '+rule);
 return patterns[rule]().filter(valid);
}
export function ready(tile){return tile.remaining===0;}
export function recover(tile,amount=1){if(!Number.isInteger(amount)||amount<0)throw Error('invalid recovery');return {...tile,remaining:Math.max(0,tile.remaining-amount)};}
export function spend(tile){if(!ready(tile))throw Error('tile not ready');return {...tile,remaining:tile.cooldown};}
export function resetEncounter(tiles){return tiles.map(t=>({...t,remaining:0}));}
