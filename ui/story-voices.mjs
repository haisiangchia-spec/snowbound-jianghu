import {encounterFaction} from './narrative-enemies.mjs';
import {speakerRegister} from './story-audit.mjs';
import {localVoices,regionalBoss} from './story-regional.mjs';
// Stylised English translation registers, not phonetic imitations or claims of authentic dialect.
import {order,regionIds,bossIds} from './story-data.mjs';
export const voices={
 wanderer:{style:'Northern Liang educated nobility',cadence:'Wry, courteous questions; pointed reversals.'},
 ronin:{style:'Northern Liang military household',cadence:'Short reports, precise requests; warmth in private.'},
 shadow:{style:'Jianghu scholarly register',cadence:'Exact distinctions, spare formal language.'},
 jujitsuka:{style:'Northern Liang familiar speech',cadence:'Plain concrete questions and unadorned moral reasoning.'},
 chain_master:{style:'Daoist-inflected Jianghu register',cadence:'Unhurried natural metaphors and dry understatement.'},
 military:{style:'Military service register',cadence:'Orders, reports and direct imperatives.'},
 frontier:{style:'Fictional Northern Mang steppe register',cadence:'Balanced clauses, oaths and travel imagery; loosely inspired by steppe oral literature.'},
 court:{style:'Liyang court register',cadence:'Titles, indirect threats and bureaucratic euphemism.'},
 sect:{style:'Martial school register',cadence:'Senior and junior forms of address; maxims and technical precision.'},
 daoist:{style:'Daoist literary register',cadence:'Natural imagery and balanced clauses.'},
 chu:{style:'Western Chu court and exile register',cadence:'Formal royal address, historical memory and restrained grief.'},
 southern:{style:'Southern Border sorcerer register',cadence:'Intimate forms of address, teasing reversals and imagery of Gu cultivation; no invented ethnic accent.'},
 wu:{style:'Wu Sword Tomb lineage register',cadence:'Ancestral rules, sword titles and precise terminology.'},
 hui:{style:'Mount Hui household register',cadence:'Proud formal address, family honour and obligations.'},
 longhu:{style:'Longhu Daoist institutional register',cadence:'Heavenly Master titles, ritual obligations and orthodox transmission.'},
 master:{style:'Supreme martial master register',cadence:'Spare direct statements, mutual recognition of rank.'},
 construct:{style:'Animated imperial construct',cadence:'Fragmented commands and impersonal seals.'},
 ritual:{style:'Formation or spiritual manifestation',cadence:'Repeated formulae and binding declarations.'},
 merchant:{style:'River trade register',cadence:'Courteous bargaining and practical obligations.'},
 physician:{style:'Medical household register',cadence:'Clinical directness and concern for patients.'},
 celestial:{style:'Archaic celestial register',cadence:'Parallel clauses, impersonal declarations.'}
};
// The final ordinary boss and Trial 7 guardian speak about the immediate objective only.
const finales=[
  [
    [
      "Young lord, Beiliang's soldiers paid for that peace. Would you squander it for one woman?",
      "General Chen, if their children cannot sleep, whose peace did we purchase?"
    ],
    [
      "Her Highness is the hope of Great Chu. Young lord, do not ask her to forsake her people.",
      "Minister Cao, I would sooner ask you to let her speak for herself."
    ],
    [
      "Imperial seal recognised. Intruder. Execute command.",
      "A dead prince's armour still observes court protocol. How diligent."
    ],
    [
      "Young master, passage is granted by strength, not a merchant's seal.",
      "Then let us settle the fare without troubling the boatmen."
    ],
    [
      "For the restoration of Great Chu, what sacrifice is too great?",
      "A fine sentiment, when someone else's family pays the price."
    ],
    [
      "The Prince of Beiliang signed the withdrawal. This officer obeyed.",
      "Then this young lord would very much like to see his signature."
    ],
    [
      "Young lord... Lady Wu... by imperial decree... obey...",
      "Eunuch Han, even death has not released you from court duties. Who binds you?"
    ]
  ],
  [
    [
      "Courier detained. Withdraw.",
      "Release him. I'll take responsibility."
    ],
    [
      "Every contract bears the subject's seal.",
      "Show me the terms. Not the seals."
    ],
    [
      "The patients cannot be removed without authorisation.",
      "Fetch the physician. Open the doors."
    ],
    [
      "Your old companion betrayed the deathsworn. Surely you know the penalty.",
      "Bai Yu will answer for herself."
    ],
    [
      "Remove our medicine and those patients will perish.",
      "Then the medicine goes with them."
    ],
    [
      "These papers have been requisitioned by imperial authority.",
      "Set them down. You can leave alive."
    ],
    [
      "Little sister, first the young lord, now General Ning. Must you have every good thing without asking?",
      "I know what it is to want someone I cannot have. You sold other people's freedom."
    ]
  ],
  [
    [
      "Junior, this manual belongs to our school.",
      "Senior, then let us compare it with the older text."
    ],
    [
      "The sword crown guards the Wu inheritance. Draw your blades.",
      "Very well. But a duel cannot establish who altered the forms."
    ],
    [
      "A disciple receives a transmission; she does not question it.",
      "A genuine transmission withstands examination."
    ],
    [
      "Young lady, those letters concern a private disagreement.",
      "My mother's objections deserve to be read in full."
    ],
    [
      "This form is beyond a junior's comprehension.",
      "Then its teacher should be able to explain its principles."
    ],
    [
      "The household's orders are not for outsiders.",
      "Whose seal authorises them? I ask for evidence, not permission."
    ],
    [
      "My father gave his life for this house. Would you have its mistress kneel to every lesser clan?",
      "He freed you from Dapan's authority. He did not ask you to inherit his methods."
    ]
  ],
  [
    [
      "Boy, turn back. This ground is unsafe.",
      "People live here. Make it safe."
    ],
    [
      "Young master, stand still. We must examine your constitution.",
      "You did that already. Who told you to?"
    ],
    [
      "The Heavenly Masters have deliberated. This disciple must obey.",
      "My master said I can say no."
    ],
    [
      "That prisoner is no kin of yours.",
      "He's scared. Let him out."
    ],
    [
      "Heaven confers passage; mortals petition for grace.",
      "My sister isn't something you can trade."
    ],
    [
      "Cross the northern passes with me, boy. A mountain-born strength deserves an open sky.",
      "I've got a master. I want to stand beside my brother."
    ],
    [
      "Child, cultivate beyond the mortal threshold. Even death may yield to your will.",
      "My sister chose her road. I won't take somebody else's life to change it."
    ]
  ],
  [
    [
      "The current follows the ordained course.",
      "Curious. A river does not ordinarily climb a mountain."
    ],
    [
      "The Wu ancestral rule has endured for generations. You owe it reverence.",
      "I remember the rule. I remember who paid for it."
    ],
    [
      "Sword God, will you rob the Wu clan of its inheritance again?",
      "Sword Crown, I came to see who is robbing you."
    ],
    [
      "The ancestral blade shall restore our family's supremacy.",
      "A fine blade should not need a child's future for its temper."
    ],
    [
      "A sword attendant exists for the sword. That is our ancestral law.",
      "A blade serves the hand. A person serves no such purpose."
    ],
    [
      "I can contain what no other master can.",
      "Old Wang, a dam delays a river. It does not end it."
    ],
    [
      "Sword God Deng, show me that your answer can withstand mine.",
      "Gladly. Then we can put our strength to better use."
    ]
  ]
];
const guardians=[["The imperial seal binds the vessel. Obedience endures.","Let the dead rest."],["The Gu formation holds its subjects.","No longer."],["The inheritance demands strength. All else is weakness.","That is precisely what Jingcheng refused."],["The host is mine. The vessel must endure.","Let him go."],["Heaven grants. Mortals receive. Such is the order.","Wu Su gave me a chance. She did not demand my future in return."]];
// Each intermediate boss template has a motive appropriate to its mechanical role.
const intermediate=[
 'The road is closed. Turn back.', 'My orders are to hold this ground.', 'Come within reach and answer for yourself.', 'Beyond this barrier, you have no passage.', 'Two forms, one intent. You face us both.', 'The seal holds. You shall not disturb it.', 'You have followed the wrong trail.', 'My defence will outlast your resolve.', 'Show me your form. I shall answer it.', 'You have reached the inner estate. Leave.', 'The inner records are under my protection.', 'This court admits no uninvited blade.'
];
const frontier={2:'The road has a keeper and the camp has a law. Ride no farther.',10:'A guest enters by invitation. A challenger answers with steel.'};
// Each reply reflects a trial's established objective, not its as-yet-undiscovered evidence.
const replies=[["I seek the missing families, not another war.","Jiang Ni can answer for herself.","Who restored the prince's armour?","My mother's letters are worth the inconvenience.","No kingdom should buy its future with prisoners.","I would prefer to see the original order.","Your master is dead. Who gives the orders now?"],["I am looking for the courier.","Show me what the prisoners agreed to.","Keep the patients out of this.","Bai Yu can speak for herself.","I need the medicine intact.","Leave the documents. Take your men and go.","Release the survivors."],["An older copy is all I require.","I seek the source of the altered forms.","If the transmission is honest, show me its origin.","My mother's words deserve to be read in full.","A perfected form should withstand comparison.","I wish to see the household's orders.","Power is not worth every price."],["People are frightened. I want to know why.","Who took those measurements?","My teacher said I can refuse.","Someone is locked inside. Let them out.","My sister needs me.","I want to choose my own teacher.","I will not let you put another child in there."],["A current this strange deserves to be followed.","I have returned to ask questions, not to claim a title.","Even an old drawing may contain an error.","Who will pay for this sword?","Let us read the terms before praising the bargain.","There is a difference between shelter and a cage.","A good sword can defend a road without deciding who may walk it."]];
const localMotives={
 wu:['Junior, the ancestral sword hall is not open to outsiders.','Our elders entrusted these forms to us. Demonstrate your claim.'],
 hui:['Honoured guest, the household has granted no such audience.','The reputation of Mount Hui is mine to defend.'],
 longhu:['The Heavenly Masters have sealed this precinct. A disciple must observe the rule.','Without orthodox transmission, cultivation is a dangerous current. Withdraw.'],
 southern:['Dear guest, even a little Gu can turn a strong man’s steps astray.','You have come rather far to meddle in another household’s secrets.'],
 celestial:['The appointed threshold shall stand. The unbidden shall depart.','Heaven establishes the measure; mortals shall not exceed it.'],
 construct:['Imperial seal absent. Passage denied.','Unrecognised command. Maintain perimeter.'],
 ritual:['The seal is bound. The passage is closed.','The appointed vessel shall remain.'],
 master:['You have come this far. Show me what you have learned.','Words are sufficient for now. Let your form answer.'],
 frontier:['A rider honours the law of the camp whose fire warms him.','Our oath holds this ground. Ride no farther.'],

 daoist:['A keeper must answer for what passes through his sanctuary.','Disturbing a sealed hall is no small matter.'],
 merchant:['I answer to the people who entrusted me with this cargo.','My livelihood depends on this landing remaining secure.'],
 chu:['We have buried enough people beneath these stones. I will not trust another armed traveller lightly.','The old kingdom has few things left to guard.'],
 court:['If I surrender these records, my household answers for it.','The court does not permit private inquiries into this matter.'],
 sect:['Our school survives because its teachings remain our own.','I must know whether you come to learn or to take.'],
 military:['My men have orders. I will not abandon them.','You may have your reasons, but I have people under my protection.'],
 physician:['The sick are my responsibility. Do not bring a fight into their rooms.','I cannot let armed strangers interrupt treatment.']
};
// The register belongs to the named speaker, not to their mechanical boss template.
export const finalRegisters=[
 ['military','chu','construct','merchant','chu','military','court'],
 ['military','court','physician','military','physician','court','southern'],
 ['sect','wu','sect','sect','sect','sect','hui'],
 ['military','physician','longhu','military','celestial','frontier','longhu'],
 ['celestial','wu','wu','wu','wu','master','master']
];
export const guardianRegisters=['ritual','southern','hui','longhu','celestial'];
export function encounterDialogue(run){
 const i=order.indexOf(run.hero),j=regionIds.indexOf(run.region),b=bossIds.indexOf(run.boss);
 if(i<0||!Number.isInteger(run.day)||run.day<1||run.day>7)return null;
 if(run.boss==='shogun')return {opponent:finales[i][run.day-1][0],hero:finales[i][run.day-1][1],register:finalRegisters[i][run.day-1]};
 if(run.boss==='corrupted_soul'&&run.day===7)return {opponent:guardians[i][0],hero:guardians[i][1],register:guardianRegisters[i]};
 if(b<0)return null;
 const register=encounterFaction(run)?.register??speakerRegister(run.hero,run.region,localVoices[j]?.[0]??'military',run.day);
 const isFrontier=register==='frontier';
 return {opponent:(isFrontier?frontier[j]:null)??localMotives[register]?.[(b+run.day)%2]??regionalBoss[register]?.[b%2]??intermediate[b],hero:replies[i][run.day-1],register};
}
