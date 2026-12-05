// Derive established facts from committed victories, never from a failed run.
export function npcContinuity(s){const c=s.choices??{}, n=s.completed;return {
 baiYu:{status:n<11?'unconfirmed':!Object.hasOwn(c,'ronin')?'located_alive':['independent','protected','whereabouts_unknown'][c.ronin],evidence:Object.hasOwn(c,'ronin')?['personal_testimony','written_testimony','research_notes'][c.ronin]:null},
 hanDiaosi:{status:'dead_before_prologue'},
 imperialSuccessor:{status:n>=7?'overcome_fate_unspecified':'not_finally_overcome'},
 wangXianzhi:{status:n>=34?'challenged_alive':'not_finally_challenged'},
 scripture:{status:!Object.hasOwn(c,'shadow')?'unresolved':['destroyed','preserved','restored'][c.shadow],diagramCopied:n>=21},
 anchor:{status:n>=28?'destroyed':'not_confirmed_destroyed'},
 celestialGuardian:{status:n>=35?'manifestation_dispersed':'not_confirmed_dispersed'}
};}
