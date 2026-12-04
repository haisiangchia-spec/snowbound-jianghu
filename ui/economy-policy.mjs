import {unlockCosts} from '../engine/unlock-data.mjs';
import {buyUnlock} from '../engine/profile.mjs';
// Candidate quest policy: ordinary priced techniques/skills have no additional gate.
// Heavenly skill prerequisites and expansion costs are provisional below.
export const purchasePolicy={requires:Object.fromEntries(['tile','skill'].flatMap(category=>Object.entries(unlockCosts[category]).filter(([id,cost])=>cost>0&&cost<99).map(([id])=>[`${category}:${id}`,[]])))};
// Unverified prices: explicit playable fallback, not original-game claims.
purchasePolicy.costs=Object.fromEntries(Object.keys(unlockCosts.expansion).map(id=>['expansion:'+id,20]));
for(const key of Object.keys(purchasePolicy.costs))purchasePolicy.requires[key]=[];
for(const [id,cost] of Object.entries(unlockCosts.skill))if(cost===99)purchasePolicy.requires['skill:'+id]=[];
export function permanentPrice(category,id){return purchasePolicy.costs[category+':'+id]??unlockCosts[category][id];}
export function purchasePermanent(p,category,id){return buyUnlock(p,category,id,purchasePolicy);}
export function canPurchasePermanent(p,category,id){try{purchasePermanent(p,category,id);return true;}catch{return false;}}
