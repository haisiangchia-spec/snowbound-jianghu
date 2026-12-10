// Derived only from committed story victories; a failed run or replay cannot change these facts.
export function npcContinuity(s){const c=s.choices??{},n=s.completed;return {
 chenZhibao:{status:n>=1?'challenged_alive':'political_rival'},
 caoChangqing:{status:n>=2?'challenged_alive':'chu_protector'},
 hanDiaosi:{status:n>=7?'revenant_destroyed':'dead_before_prologue'},
 imperialSuccessor:{status:n>=7?'operation_overcome':'not_finally_overcome'},
 baiYu:{status:n<11?'unconfirmed':n<14?'located_alive':'freed_alive',evidence:n>=14?'personal_testimony':null},
 shuXiu:{status:n>=14?'defeated_alive':n>=13?'betrayal_exposed':'allegiance_unconfirmed'},
 ningEmei:{status:'alive',relationship:Object.hasOwn(c,'ronin')?['courtship','uncommitted','independent'][c.ronin]:'unresolved'},
 qingfeng:{status:n>=21?'defeated_alive':'trusted_ally',xuKnowsCorruption:n>=21},
 dapan:{status:n>=21?'imprint_dispersed':'dead_before_prologue'},
 scripture:{status:!Object.hasOwn(c,'shadow')?'unresolved':['destroyed','preserved','restored'][c.shadow],diagramCopied:n>=21},
 xuZhihu:{status:n>=26?'dead_to_mortal_world':'alive'},
 hongXixiang:{status:n>=26?'current_existence_sacrificed':'alive'},
 xuansu:{status:n>=28?'imprint_dispersed_host_freed':'dead_before_prologue'},
 anchor:{status:n>=28?'destroyed':'not_confirmed_destroyed'},
 wuLiuding:{status:n>=33?'left_sword_tomb_alive':n>=30?'challenged_alive':'alive'},
 cuihua:{status:n>=33?'free_alive':'alive'},
 wangXianzhi:{status:n>=34?'challenged_alive':'not_finally_challenged'},
 celestialGuardian:{status:n>=35?'manifestation_dispersed':'not_confirmed_dispersed'}
};}
