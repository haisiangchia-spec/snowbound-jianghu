import {clearedTrials} from './story.mjs';
// Derived only from committed story victories; a failed run or replay cannot change these facts.
export function npcContinuity(s){const c=s.choices??{},x=clearedTrials(s,'wanderer'),q=clearedTrials(s,'ronin'),p=clearedTrials(s,'shadow'),l=clearedTrials(s,'jujitsuka'),d=clearedTrials(s,'chain_master');return {
 chenZhibao:{status:x>=1?'challenged_alive':'political_rival'},
 caoChangqing:{status:x>=2?'challenged_alive':'chu_protector'},
 hanDiaosi:{status:x>=7?'revenant_destroyed':'dead_before_prologue'},
 imperialSuccessor:{status:x>=7?'operation_overcome':'not_finally_overcome'},
 baiYu:{status:q<4?'unconfirmed':q<7?'located_alive':'freed_alive',evidence:q>=7?'personal_testimony':null},
 shuXiu:{status:q>=7?'defeated_alive':q>=6?'betrayal_exposed':'allegiance_unconfirmed'},
 ningEmei:{status:'alive',relationship:Object.hasOwn(c,'ronin')?['courtship','uncommitted','independent'][c.ronin]:'unresolved'},
 qingfeng:{status:p>=7?'defeated_alive':'trusted_ally',xuKnowsCorruption:p>=7},
 dapan:{status:p>=7?'imprint_dispersed':'dead_before_prologue'},
 scripture:{status:!Object.hasOwn(c,'shadow')?'unresolved':['destroyed','preserved','restored'][c.shadow],diagramCopied:p>=7},
 xuZhihu:{status:l>=5?'dead_to_mortal_world':'alive'},
 hongXixiang:{status:l>=5?'current_existence_sacrificed':'alive'},
 xuansu:{status:l>=7?'imprint_dispersed_host_freed':'dead_before_prologue'},
 anchor:{status:l>=7?'destroyed':'not_confirmed_destroyed'},
 wuLiuding:{status:d>=5?'left_sword_tomb_alive':(p>=2||d>=3)?'challenged_alive':'alive'},
 cuihua:{status:d>=5?'free_alive':'alive'},
 wangXianzhi:{status:d>=6?'challenged_alive':'not_finally_challenged'},
 celestialGuardian:{status:d>=7?'manifestation_dispersed':'not_confirmed_dispersed'}
};}
