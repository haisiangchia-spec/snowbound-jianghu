import {landscapeKey,landscapeUrl,landscapeMotion,landscapeDetail} from './landscape-assets.mjs';
import {districtInk,inkWash,districtStyle} from './district-art.mjs';
// Decorative ink sketches only: no combat actors, targets, or hitboxes.
const ids=['Bamboo Grove','Whispering Caves','Hibiku Wastelands','Moonlit Port','Spirit Gateway','Forsaken Grounds','Hot Springs','Theatre of Illusions',"Hideyoshi's Keep","Nobunaga's Fortress","Ieyasu's Garden","The Shogun's Castle",'Crimson Shrine'];
const fallback=['road','mountain','frontier','river','temple','ruins','springs','hall','estate','fortress','garden','city','vault'];
export function sceneProfile(region='',place=''){
 const p=String(place).toLowerCase();
 const rules=[[/waterfront|dock|ferry|river|coastal|quay|harbou?r/,'river'],[/cave|cavern|tomb|vault|inner.*chamber|threshold/,'vault'],[/ruin|abandoned.*compound|failed anchor|ancient.*altar/,'ruins'],[/spring|infirmary/,'springs'],[/peach|grove|garden/,'garden'],[/city|capital|headquarters/,'city'],[/fortress|imperial.*compound|interrogation|prison|holding|laboratory|facility/,'fortress'],[/estate|court|library|archive|repository|observatory/,'estate'],[/hall|formation|training|testing ground/,'hall'],[/sanctuary|shrine|pavilion|sect/,'temple'],[/border|frontier|plain|mang/,'frontier'],[/mount|wudang|longhu|pass/,'mountain'],[/road|outskirts|post|path/,'road']];
 return rules.find(([re])=>re.test(p))?.[1]??fallback[ids.indexOf(region)]??'road';
}
const path=(d,extra='')=>'<path d="'+d+'" '+extra+'/>';
const hills=path('M0 128L74 77 111 101 188 32 234 78 279 47 342 99 409 65 477 114 543 54 602 96 670 35 745 105 805 62 880 119 960 81')+path('M0 150Q112 112 228 145T470 137T700 148T960 132','opacity=".45"');
const roof=(x,y,w)=>'<g transform="translate('+x+' '+y+') scale('+w/180+')">'+path('M-12 30Q14 29 35 5L145 5Q168 28 192 30L166 36H10Z M14 36V110H166V36 M30 40V110M75 40V110M105 40V110M150 40V110 M0 110H180 M-6 115H186 M45 5L55 -4H125L135 5')+path('M18 28L44 11M40 30L60 10M65 30L76 10M90 30V10M115 30L105 10M140 30L124 10M163 28L141 10','opacity=".55"')+'</g>';
const pine=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+path('M0 0Q-5 -34 2 -89M-2 -17L-32 -38M0 -37L32 -57M0 -54L-24 -70M-38 -37Q-19 -55 3 -39M5 -58Q22 -74 40 -57M-30 -70Q-13 -86 3 -70M-9 -89Q5 -102 18 -88')+'</g>';
const reeds=(x,y)=>'<g transform="translate('+x+' '+y+')">'+path('M0 0Q-12 -25 -18 -45M7 0Q10 -25 30 -42M18 0Q15 -22 9 -49M25 0Q35 -20 40 -29')+'</g>';
const rocks=path('M0 176L34 154 65 159 91 143 115 176M820 176L850 149 880 158 912 140 960 176');
const water=path('M0 141Q80 132 150 142T300 143T450 139T600 142T750 138T960 142M0 160Q80 151 150 161T300 162T450 159T600 162T750 158T960 162','opacity=".65"');
const lantern='<g class="ink-motion ink-sway" style="transform-origin:802px 65px">'+path('M802 65V84M790 88Q802 80 814 88V112Q802 120 790 112ZM794 87V113M810 87V113M802 116V124')+'</g>';
const tree='<g class="ink-motion ink-sway" style="transform-origin:850px 166px">'+pine(850,166,1.16)+'</g>';
const ripple='<g class="ink-motion ink-ripple">'+path('M730 151q20 -5 40 0t40 0t40 0 M760 168q20 -5 40 0t40 0t40 0')+'</g>';
const banner='<g class="ink-motion ink-sway" style="transform-origin:830px 62px">'+path('M830 62V112L860 104 852 90 862 76Z M830 62H862')+'</g>';
const mist='<g class="ink-motion ink-ripple">'+path('M710 125Q750 112 790 125T870 125M745 138Q785 125 825 138T905 138')+'</g>';
const scenes={
 road:[hills+pine(85,176,1.05)+roof(700,88,120)+rocks,tree],
 mountain:[hills+path('M0 155L95 51 141 88 210 17 290 154M690 150L790 24 855 85 910 43 960 100')+pine(68,171,.8),tree],
 frontier:[hills+path('M45 145L100 92 158 145ZM70 145V130H131V145M705 130L758 79 812 130ZM730 130V113H787V130M790 176V58M830 175V62')+rocks,banner],
 river:[hills+water+path('M82 130H215L194 144H108ZM147 130V77L187 120H147M670 130Q740 48 810 130M658 130H825M680 139H810')+reeds(45,175),ripple],
 temple:[hills+roof(30,43,175)+roof(690,37,200)+path('M760 65H825M40 164H220M705 160H940'),lantern],
 ruins:[hills+path('M40 165V57H77V165M85 165V91H120V165M710 168V68H746V168M760 168V113H789V168M34 55H79M703 66H751M10 170L130 151M690 172L915 151')+rocks,tree],
 springs:[hills+water+rocks+pine(100,172,.75),mist],
 hall:[roof(15,25,220)+roof(690,25,235)+path('M0 155H240M690 155H960M20 168H230M700 168H960'),lantern],
 estate:[hills+roof(20,55,185)+roof(700,38,200)+path('M0 150H230M700 150H960'),lantern],
 fortress:[hills+path('M0 158V66H35V48H65V66H105V48H135V66H175V48H205V66H240V158M700 158V66H735V48H765V66H805V48H835V66H875V48H905V66H960V158M0 102H240M700 102H960M830 160V62'),banner],
 garden:[hills+pine(70,170,1.25)+path('M670 160Q720 100 770 160M660 160H780M15 174Q140 152 240 174')+reeds(690,174),tree],
 city:[roof(0,45,150)+roof(110,60,135)+roof(695,40,185)+roof(820,65,140)+path('M0 160H245M690 160H960'),lantern],
 vault:[path('M0 171V54L55 15 135 8 215 46V171M695 171V48L770 7 890 15 960 60V171M25 170V74L78 40 150 57V170M750 170V78L815 41 905 70V170M802 65H835')+rocks,lantern]
};
function legacyBattleBackdrop(region,place){
 const key=sceneProfile(region,place),[sketch,motion]=scenes[key];
 return '<div class="battle-backdrop" data-scene="'+key+'" aria-hidden="true"><svg viewBox="0 0 960 210" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><g class="ink-sketch" fill="none" stroke="#222" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+inkWash()+sketch+districtInk(place)+motion+'</g></svg><div class="battle-wash"></div></div>';
}

export function battleBackdrop(region,place){const key=landscapeKey(region,place);return '<div class="battle-backdrop painted-backdrop" data-scene="'+sceneProfile(region,place)+'" data-landscape="'+key+'" aria-hidden="true"><img class="combat-landscape" src="'+landscapeUrl(key,true)+'" width="940" height="310" alt=""><div class="landscape-weather" data-weather="'+landscapeMotion(key)+'"></div>'+landscapeDetail(key,true)+'<div class="battle-wash"></div></div>';}
