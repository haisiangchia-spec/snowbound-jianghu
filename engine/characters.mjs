import {level} from './skills.mjs';
import {hit,status} from './effects.mjs';
import {at,live,swap,displace,triggerTrap,emit} from './effects.mjs';
import {instantiateTile} from './tiles.mjs';
export const heroes=Object.freeze({wanderer:['swirl','arrow'],ronin:['spear','smoke_bomb'],shadow:['swirl','grappling_hook'],jujitsuka:['dragon_punch','scar_strike'],chain_master:['meteor_hammer','charge']});
export const alternateHeroes=Object.freeze({wanderer:Object.freeze(['lightning','earth_impale']),ronin:Object.freeze(['crossbow','swap_toss']),shadow:Object.freeze(['spear','mirror']),jujitsuka:Object.freeze(['sai','ki_push']),chain_master:Object.freeze(['twin_tessen','hookblade'])});
export function startingTiles(hero){if(!heroes[hero])throw Error('unknown hero');return heroes[hero].map(k=>instantiateTile(k));}
// Unknown original innate cooldowns must be supplied explicitly by caller.
export function validateHero(p){if(p.hero===undefined)return;if(!Object.hasOwn(heroes,p.hero)||!Number.isInteger(p.specialCooldown)||p.specialCooldown<0||!Number.isInteger(p.specialRemaining??0)||(p.specialRemaining??0)<0||(p.specialRemaining??0)>p.specialCooldown)throw Error('invalid hero or explicit candidate special cooldown required');p.specialRemaining??=0;}
export function special(s,p,d){if(![-1,1].includes(d)||!p.hero)return false;const b=at(s,p.position+d);if(!b||b.side===p.side)return false;const allowed=p.hero==='chain_master'||p.twoWayMove||d===(p.hero==='jujitsuka'?-p.facing:p.facing);if(!allowed)return false;const inside=x=>x>=0&&x<s.cells;
 switch(p.hero){case 'wanderer':if(!swap(s,p,b))return false;break;
 case 'ronin':if(b.heavy)return false;displace(s,p,b,d,s.cells,{curseCollision:!!level(s,'Cursing Move')});break;
 case 'shadow':{let x=p.position+d;while(inside(x)&&at(s,x))x+=d;if(!inside(x))return false;p.position=x;emit(s,'move',{id:p.id,position:x,light:true});triggerTrap(s,p);break;}
 case 'jujitsuka':{const x=p.position-d;if(b.heavy||!inside(x)||at(s,x))return false;b.position=x;triggerTrap(s,b);if(live(b))displace(s,p,b,-d,s.cells,{curseCollision:!!level(s,'Cursing Move')});break;}
 case 'chain_master':{const x=p.position-d,c=at(s,x);if(!inside(x)||b.heavy||c?.heavy||c?.side===p.side)return false;b.position=x;if(c)c.position=p.position+d;triggerTrap(s,b);if(c)triggerTrap(s,c);break;}
 default:return false;}
 if(level(s,'Damaging Move'))hit(s,p,b,level(s,'Damaging Move'));if(level(s,'Cursing Move'))status(s,b,'curse',1,p);if(level(s,'Mamushi Move'))status(s,b,'poison',3,p);emit(s,'special',{hero:p.hero,direction:d});return true;
}
export function signature(s,p){const d=p.hero==='jujitsuka'?-p.facing:p.facing;if(!p.hero)throw Error('Signature Move requires hero');return special(s,p,d)||(p.hero==='chain_master'||p.twoWayMove?special(s,p,-d):false);}
