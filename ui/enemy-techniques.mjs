// Cosmetic names and effects only. The engine remains the source of range, damage and timing.
import {encounterFaction} from './narrative-enemies.mjs';
const entry=(en,zh,visual=null)=>({en,zh,visual});
const generic={
 sword:entry('Blade Strike','斩击'),swirl:entry('Twin Blade Sweep','双刃斩'),charge:entry('Advancing Strike','冲阵'),spear:entry('Long Spear Thrust','长枪刺'),volley:entry('Marked Bow Shot','锁定箭'),arrow:entry('Bow Shot','射箭'),hook:entry('Binding Line','锁缚'),shuriken:entry('Flying Dart','飞镖'),smoke:entry('Mist Step','烟云步'),copy:entry('Mirror Form','仿式'),shield:entry('Protective Qi','护体真气'),mark:entry('Meridian Seal','封脉'),summon:entry('Formation Invocation','召阵'),support_summon:entry('Formation Reinforcement','援阵'),boss_swap:entry('Spatial Transposition','移形换位'),pull:entry('Binding Art','锁缚'),push:entry('Repelling Palm','震掌'),phase:entry('Shadow Passage','穿影步'),teleport:entry('Transposition','移形'),dash:entry('Swift Step','疾步'),apply_curse:entry('Meridian Seal','封脉'),meteor:entry('Descending Sword','御剑'),bomb:entry('Bursting Seal','爆阵'),corrupted_wave:entry('Unstable Qi Wave','浊气浪'),corrupted_barrage:entry('Unstable Qi Barrage','浊气连击'),corrupted_pulse:entry('Unstable Qi Pulse','浊气震'),corrupted_explosion:entry('Unstable Qi Burst','浊气爆'),soul_pulse:entry('Spirit Pulse','元神震'),soul_triad:entry('Threefold Spirit Formation','三才阵'),soul_summon:entry('Spirit Invocation','召灵'),soul_rise:entry('Spirit Ascension','升灵'),statue_add:entry('Formation Reinforcement','续阵'),maku:entry('Change of Form','变式'),turn_only:entry('Turn','转身'),swap_toss:entry('Reversing Throw','反手摔'),sharp_turn:entry('Turning Strike','回身击')
};
const families={
 sword:{arrow:entry('Flying Sword','飞剑','flying-sword'),volley:entry('Marked Sword Intent','锁定剑意','sword-qi'),shuriken:entry('Sword Light','剑光','flying-sword'),spear:entry('Long Sword Intent','长剑气','sword-qi'),hook:entry('Drawing Sword Intent','引剑诀','qi-binding'),pull:entry('Drawing Sword Intent','引剑诀','qi-binding'),sword:entry('Sword Form','剑式'),swirl:entry('Crossing Sword Forms','交剑式')},
 daoist:{arrow:entry('Flying Talisman','飞符','talisman'),volley:entry('Thunder Talisman','雷符','talisman'),shuriken:entry('Flying Seal','飞印','talisman'),spear:entry('Piercing Qi','贯气','sword-qi'),hook:entry('Qi Binding','缚气诀','qi-binding'),pull:entry('Qi Binding','缚气诀','qi-binding'),sword:entry('Daoist Palm','道门掌','palm'),push:entry('Taiyi Palm','太乙掌','palm'),apply_curse:entry('Meridian Talisman','封脉符','talisman'),shield:entry('Protective Seal','护身符')},
 spirit:{arrow:entry('Celestial Sword Light','天剑光','flying-sword'),volley:entry('Heavenly Judgment','天裁','sword-qi'),shuriken:entry('Star Fragment','星芒','talisman'),spear:entry('Heavenly Sword Intent','天剑意','sword-qi'),hook:entry('Heavenly Binding','天缚','qi-binding'),pull:entry('Heavenly Binding','天缚','qi-binding'),sword:entry('Celestial Palm','天掌','palm'),push:entry('Heavenly Repulsion','天罡掌','palm')},
 sorcery:{arrow:entry('Gu Dart','蛊针','gu'),volley:entry('Gu Seal','蛊印','gu'),shuriken:entry('Venomous Dart','毒针','gu'),spear:entry('Piercing Gu Qi','穿蛊劲','gu'),hook:entry('Gu Binding','蛊缚','qi-binding'),pull:entry('Gu Binding','蛊缚','qi-binding'),apply_curse:entry('Meridian Gu','封脉蛊','gu'),sword:entry('Gu Palm','蛊掌','palm'),push:entry('Repelling Gu Qi','震蛊劲','palm')},
 construct:{arrow:entry('Water Armour Jet','水甲劲','water'),volley:entry('Fire Armour Seal','火甲印','fire'),shuriken:entry('Metal Shard','金甲刃','flying-sword'),spear:entry('Wood Armour Pierce','木甲刺'),hook:entry('Armour Binding','甲缚'),sword:entry('Armoured Strike','甲击'),push:entry('Earth Armour Shock','土甲震','palm')},
 martial:{arrow:entry('Projected Qi','外放真气','palm'),volley:entry('Gathered Qi Strike','聚气击','palm'),shuriken:entry('Finger Force','指劲','palm'),spear:entry('Piercing Finger Force','贯指劲','palm'),hook:entry('Drawing Qi','引气','qi-binding'),pull:entry('Drawing Qi','引气','qi-binding'),sword:entry('Martial Fist','拳式','palm'),swirl:entry('Turning Palm','回旋掌','palm'),push:entry('Mountain Repelling Palm','推山掌','palm')}
};
const keyFor=x=>x?.ability??x?.mechanic??x?.type;
function attackKey(x){
 const k=keyFor(x);
 if(k==='copy')return k;
 if(k==='damage'||k==='attack'){
  if(x.target==='locked_cell')return 'volley';
  if(x.target==='front_1_2')return 'spear';
  if(x.target?.startsWith('both'))return 'swirl';
  if(x.target?.includes('nearest')||x.target?.includes('furthest'))return 'arrow';
  return 'sword';
 }
 return k;
}
const named={
 'wanderer:1':{sword:entry('White General Spear Form','白衣枪式','spear'),swirl:entry('Sweeping Spear','横枪扫','spear'),charge:entry('Plum Wine Charge','梅子酒冲阵'),push:entry('Spear Reversal','回枪震','spear')},
 'wanderer:2':{sword:entry('Confucian Qi Strike','儒门气劲','palm'),swirl:entry('Chessboard Qi','棋局气劲','palm'),arrow:entry('Chess Piece Intent','落子剑意','sword-qi'),spear:entry('Righteous Qi','浩然气','sword-qi'),charge:entry('Advancing Chess Form','进局')},
 'wanderer:7':{sword:entry('Red Silk Slash','红丝斩','silk'),swirl:entry('Three Thousand Red Silks','三千红丝','silk'),arrow:entry('Red Silk Thread','红丝穿','silk'),volley:entry('Red Silk Net','红丝网','silk'),spear:entry('Red Silk Pierce','红丝贯','silk'),push:entry('Red Silk Repulsion','红丝震','silk'),pull:entry('Red Silk Binding','红丝缚','silk'),charge:entry('Red Silk Advance','红丝步'),apply_curse:entry('Red Silk Meridian Seal','红丝封脉','silk')},
 'ronin:7':families.sorcery,
 'shadow:7':{...families.sword,sword:entry('Mount Hui Sword Intent','徽山剑意'),swirl:entry('Forbidden Qi Sweep','逆气横扫','sword-qi'),push:entry('Dapan Inheritance','大磐遗劲','palm')},
 'jujitsuka:6':{sword:entry('Northern Mountain Fist','北莽山拳','palm'),swirl:entry('Steppe Turning Palm','北莽回掌','palm'),spear:entry('Piercing Fist Force','贯拳劲','palm'),push:entry('Mountain Shaking Palm','撼山掌','palm')},
 'jujitsuka:7':families.daoist,
 'chain_master:6':families.martial,'chain_master:7':families.martial
};
export function enemyTechnique(run,a,x){
 if(!x||a?.side==='player')return null;
 const f=encounterFaction(run);if(!f)return null;
 const k=attackKey(x),special=a?.kind==='shogun'&&a?.boss?named[run.hero+':'+run.day]:null;
 return special?.[k]??families[f.style]?.[k]??generic[k]??null;
}
