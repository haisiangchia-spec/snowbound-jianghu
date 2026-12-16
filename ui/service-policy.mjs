import {supportedTileIds,instantiateTile} from '../engine/tiles.mjs';
import {upgrades} from '../engine/rewards.mjs';
import {heroes} from '../engine/characters.mjs';
// Candidate eligibility: on-hit effects only on damaging attacks (excluding placed hazards).
// Double strike uses the same conservative set; free play can apply to any non-free tile.
const damage=supportedTileIds.filter(k=>{const t=instantiateTile(k);return t.damage>0&&!['trap','thorns'].includes(t.mechanic)||['blade_patience','chakram'].includes(k);});
export const enchantments=Object.keys(upgrades).filter(k=>upgrades[k].enchantment);
export const enchantmentEligibility=Object.fromEntries(enchantments.map(k=>[k,k==='free_play'?supportedTileIds.filter(x=>!instantiateTile(x).freePlay):damage]));
const base={damageEligible:supportedTileIds,enchantmentEligibility};
// Candidate gamble recipes: rebuild a different unlocked technique with the same number
// of occupied slots. Two deterministic recipe families, not original RNG weights.
export const upgradePolicy={...base,candidateGamble:true};
export const loadouts=Object.fromEntries(Object.keys(heroes).map(h=>[h,{random:supportedTileIds,randomRequires:['Q17']}]));
