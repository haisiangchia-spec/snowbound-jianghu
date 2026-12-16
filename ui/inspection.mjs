import {displayName} from './reskin.mjs';
import {at} from '../engine/effects.mjs';

const innateRules={
 wanderer:'Swap positions with the adjacent enemy. Heavy enemies cannot be swapped.',
 ronin:'Push the adjacent enemy away until the arena edge or a collision (which damages both colliding combatants). You stay in place. Heavy enemies cannot be pushed.',
 shadow:'Pass through consecutive occupied squares to the first empty landing square. If no landing square exists, the move fails.',
 jujitsuka:'Throw the adjacent enemy behind you to the opposite adjacent square, then push it away until the edge or a collision. You stay in place. The opposite square must exist and be empty; heavy enemies cannot be thrown.',
 chain_master:'Move the adjacent enemy to the opposite adjacent square, exchanging it with an enemy there if necessary. You stay in place. The opposite square must exist; heavy enemies and allied occupants prevent the move.'
};
export function innateTip(p){
 const direction=p.hero==='chain_master'||p.twoWayMove?'either side':p.hero==='jujitsuka'?'behind you':'in front of you';
 const bonuses=[p.skills?.['Damaging Move']?'Deals '+p.skills['Damaging Move']+' additional damage to the target.':'',p.skills?.['Cursing Move']?'Applies curse to the target and enemies collided with during the push.':'',p.skills?.['Mamushi Move']?'Poisons the target for 3 turns.':''].filter(Boolean);
 return [displayName('innate',p.hero)+' — move into an adjacent enemy '+direction+' while ready.',innateRules[p.hero],(p.specialRemaining??0)>0?'Recovering: '+p.specialRemaining+' turn(s) remaining.':'Ready.','Full recovery: '+p.specialCooldown+' turns.',...bonuses].filter(Boolean).join('\n');
}
export function movementTip(s,d){
 const p=s.actors[0],side=d<0?'left':'right',forward=d===p.facing,allowed=p.hero==='chain_master'||p.twoWayMove||(p.hero==='jujitsuka'?!forward:forward),pos=p.position+d,target=at(s,pos);
 let current=pos<0||pos>=s.cells?'Blocked by arena edge.':!target?(p.hero==='shadow'?'Dash through consecutive empty squares until blocked or at the arena edge.':'Step one square into the empty cell.'):target.side===p.side?'Blocked by an ally.':!allowed?'Blocked: innate movement cannot activate in this direction.':p.specialRemaining>0?'Blocked: innate movement is recovering.':'Attempt '+displayName('innate',p.hero)+'.';
 if(target&&target.side!==p.side&&allowed&&!(p.specialRemaining>0)){
  const opposite=p.position-d,other=at(s,opposite);
  if(target.heavy&&p.hero!=='shadow')current='Blocked: the target has Mountain Stance (heavy).';
  else if(p.hero==='shadow'){let x=pos;while(x>=0&&x<s.cells&&at(s,x))x+=d;if(x<0||x>=s.cells)current='Blocked: no empty landing square beyond the occupied cells.';}
  else if(p.hero==='jujitsuka'&&(opposite<0||opposite>=s.cells||other))current='Blocked: the opposite adjacent square must exist and be empty.';
  else if(p.hero==='chain_master'&&(opposite<0||opposite>=s.cells||other?.heavy||other?.side===p.side))current='Blocked: opposite square is outside the arena or has a heavy/allied occupant.';
 }
 return ['Move '+side+' ('+(forward?'forward':'backward')+')',current,p.hero==='shadow'?'Empty cells: dash, not a single step.':'Empty cell: step one square.',allowed?'Occupied enemy: innate movement can activate.':'Occupied enemy: innate movement unavailable in this direction.',innateTip(p),'A successful move costs one turn; blocked moves do not. Facing stays unchanged.'].join('\n');
}
export const skillDescriptions=Object.freeze({
 'Big Pockets':'Adds one inventory slot per level (maximum 6 slots).',
 'Rogue Retail':'Allows selling items outside shops; each item sold earns 1 extra Copper Coin.',
 'Back Stabber':'Adds 1 damage per level when attacking from behind the enemy.',
 'Sniper':'Adds 1 damage per level when attacking a target at least 4 squares away.',
 'Unfriendly Fire':'Enemy attacks and corrupted explosions striking another enemy deal 1 extra damage per level.',
 'Mindfulness':'Waiting recovers 1 additional turn per level for every technique and your innate movement.',
 'Monomancer':'Adds 1 damage when only one technique is prepared.',
 'Close Combat':'Adds 1 damage per level to non-movement techniques against an adjacent target.',
 'Central Dominion':'Adds 1 damage per level to non-movement techniques when standing in the exact centre square.',
 'Odd Curse':'On odd-numbered enemy waves, curses one random eligible enemy.',
 'Combo Coin':'For each eligible non-summoned player kill beyond the first in one turn, gain 1 Copper Coin per level.',
 'Combo Recharge':'A technique that brings the turn’s kill count to two or more recovers 4 extra turns per level.',
 'Triple-Combo Heal':'Killing at least three enemies in one turn restores 1 Vitality per level.',
 'Combo Curse':'Killing at least two enemies in one turn curses a random surviving eligible enemy.',
 'Combo Deal':'Every two consumables used in the same turn grants one random consumable.',
 'Kobushi Combo':'Killing at least two enemies in one turn fully recharges all techniques not used that turn.',
 'Combo Boon':'Killing at least two enemies in one turn has a 20% chance to drop a random status consumable.',
 'Chilling Combo':'Killing at least two enemies in one turn freezes a random surviving eligible enemy for 3 turns.',
 'Healthy':'Increases maximum and current Vitality by 2 each purchase.',
 'Fortress':'Each purchase reduces maximum and current Vitality by 2. Start each subsequent encounter with one shield per level.',
 'Reactive Shield':'Gain a shield after surviving unblocked damage; a zero-damage attack also grants one if you have none.',
 'Shield Retention':'Carry remaining shields into subsequent encounters (Fortress overrides this). Allows shield brews outside combat.',
 'Karma':'Reflects the actual damage you suffer back at the living attacker.',
 'Chilling Blood':'After suffering damage from another combatant, freezes eligible enemies for 3 turns.',
 'Iron Skin':'Each purchase reduces maximum and current Vitality by 3. Incoming damage is reduced by 1 per level, to a minimum of 1 before curse.',
 'Overflow Guard':'Healing beyond maximum Vitality adds one shield per level.',
 'Two-Way Move':'Allows innate movement into adjacent enemies on either side, regardless of facing.',
 'Quick Recovery':'Reduces full innate movement recovery by 1 turn per purchase, minimum 1.',
 'Damaging Move':'Innate movement deals 1 additional damage per level to its target.',
 'Dynamic Boost':'After a technique changes your position, subsequent attacks that turn gain 1 damage per level.',
 'Cursing Move':'Innate movement curses its target; innate pushes also curse enemies they collide with.',
 'Chikara Crush':'Collision damage to enemies increases by 1 per level.',
 'Mamushi Move':'Innate movement poisons the target for 3 turns. Each purchase adds 1 turn to innate recovery.',
 'Two-Faced Dancer':'Turning is free and does not advance the turn. Consecutive Turn commands apply curse to you.',
 "Fenghuang's Feather":'Each level grants one revival on lethal damage, restoring half maximum Vitality rounded up. The level is consumed.',
 "Seiryu's Scale":'The first paid reroll of each reward selection costs no Copper Coins.'
});
export function skillTip(name){return displayName('skill',name)+'\n'+(skillDescriptions[name]??'Cultivation method.');}
