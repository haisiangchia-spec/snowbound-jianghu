import {landscapeKey,landscapeUrl,landscapeMotion,landscapeDetail} from './landscape-assets.mjs';
import {districtInk,inkWash} from './district-art.mjs';
// Original vector landscape miniatures. All scenery is non-interactive and cosmetic.
const mountain=(x,y,w,h,fill)=>`<path d="M${x} ${y}l${w*.20} ${-h*.55} ${w*.13} ${h*.10} ${w*.18} ${-h*.55} ${w*.20} ${h*.43} ${w*.12} ${-h*.12} ${w*.17} ${h*.69}Z" fill="${fill}"/><path d="M${x+w*.33} ${y-h*.45}l${w*.18} ${-h*.55} ${w*.20} ${h*.43} -${w*.11} ${-h*.08} -${w*.09} ${-h*.13} -${w*.07} ${h*.16}Z" fill="#fff" opacity=".7"/>`;
const pine=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="#242424"><path d="M-2 0V-38H2V0M0-45L-15-25H-5L-22-12H22L5-25H15Z"/></g>`;
const hall=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="#222" stroke-width="1.2"><path d="M-24 0H24V-22H-24Z" fill="#fafafa"/><path d="M-33-22Q-20-26 0-43Q20-26 33-22Z" fill="#333"/><path d="M-31 2H31M-17-21V0M17-21V0M-6 0V-15H6V0" fill="none"/></g>`;
const wall=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="#333" stroke-width="1.5"><path d="M-62 0V-22H-54V-28H-45V-22H-35V-28H-26V-22H26V-28H35V-22H45V-28H54V-22H62V0Z" fill="#bcbcbc"/><path d="M-9 0V-12Q0-24 9-12V0" fill="#333"/></g>`;
const water=(y)=>`<g fill="none" stroke="#999" stroke-width="1.2"><path d="M4 ${y}Q36 ${y-4} 72 ${y}T150 ${y}T236 ${y}"/><path d="M22 ${y+8}H81M107 ${y+10}H165M186 ${y+5}H226"/></g>`;
const sword=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="#333" fill="#eee" stroke-width="1.5"><path d="M0-29L4-21L2 1H-2L-4-21Z"/><path d="M-8 1H8M0 1V10"/></g>`;
const scenes={
'Bamboo Grove': mountain(0,91,144,58,'#b6b6b6')+mountain(99,91,143,72,'#d0d0d0')+pine(19,115,.9)+pine(53,100,.6)+pine(208,112,1.2)+'<path d="M75 120Q108 90 156 95" stroke="#bbb" fill="none" stroke-width="10"/>',
'Whispering Caves':mountain(-5,112,250,105,'#999')+hall(144,64,.67)+pine(36,113,.95)+pine(210,119,.8),
'Hibiku Wastelands':mountain(0,83,140,39,'#ccc')+mountain(104,82,140,31,'#aaa')+wall(161,95,.65)+'<path d="M0 106Q80 97 240 113" fill="none" stroke="#999" stroke-width="2"/>',
'Moonlit Port':mountain(0,70,180,40,'#ccc')+hall(41,80,.63)+hall(91,82,.5)+water(91)+'<path d="M143 106Q174 112 209 101L199 114H152Z" fill="#333"/><path d="M177 103V62L202 96H177Z" fill="#eee" stroke="#555"/>',
'Spirit Gateway':mountain(-4,117,246,100,'#aaa')+hall(122,75,.84)+pine(31,110,1)+pine(204,118,.8),
'Forsaken Grounds':mountain(0,96,240,52,'#ccc')+'<path d="M23 113V65H47V83H59V113M154 113V54H181V78H192V113M15 113H210" fill="#888" stroke="#444"/><path d="M75 105L90 83 105 105 120 90 139 113" fill="#bbb"/>',
'Hot Springs':mountain(0,89,240,76,'#bdbdbd')+hall(185,77,.62)+water(103)+'<g stroke="#888" fill="none" stroke-width="2"><path d="M55 98Q43 85 55 75T55 51M85 99Q73 85 85 75T85 51M115 98Q103 85 115 75T115 51"/></g>',
'Theatre of Illusions':mountain(0,94,240,73,'#aaa')+[31,65,102,143,185,215].map((x,i)=>sword(x,105-i%3*9,.85+i%2*.25)).join(''),
"Hideyoshi's Keep":mountain(-10,119,270,100,'#aaa')+hall(112,59,.87)+'<path d="M38 90L205 90 186 98 61 100Z" fill="#fff"/>',
"Nobunaga's Fortress":hall(61,84,.7)+hall(120,74,1.05)+hall(179,84,.7)+wall(120,112,1.5),
"Ieyasu's Garden":mountain(0,80,240,47,'#ccc')+wall(120,108,1.3)+hall(120,86,1.05)+pine(24,105,.6)+pine(216,105,.6),
"The Shogun's Castle":mountain(0,80,240,65,'#ccc')+wall(120,97,1.65)+hall(120,73,1.05)+water(105),
'Crimson Shrine':'<circle cx="120" cy="57" r="44" fill="none" stroke="#aaa" stroke-dasharray="2 5"/>'+hall(120,86,1.2)+[43,74,166,197].map((x,i)=>sword(x,74+i%2*16,.7)).join('')+'<path d="M12 111Q80 98 120 112T228 111" stroke="#bbb" fill="none" stroke-width="3"/>'};
export const locationKeys=Object.freeze(Object.keys(scenes));
function legacyLandscapeSvg(region,place=''){if(!Object.hasOwn(scenes,region))return '';return `<svg class="location-art" viewBox="0 0 240 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="240" height="120" fill="white"/><circle cx="188" cy="23" r="13" fill="#eee"/>${scenes[region]}<g transform="scale(.25 .55)">${inkWash()}${districtInk(place)}</g></svg>`;}

export function landscapeSvg(region,place=''){const key=landscapeKey(region,place);return '<img class="location-art" src="'+landscapeUrl(key)+'" width="1728" height="864" loading="lazy" decoding="async" alt="" aria-hidden="true">';}

export function narrativeLandscape(region,place=''){const key=landscapeKey(region,place);return landscapeSvg(region,place).replace('loading="lazy"','loading="eager" fetchpriority="high"')+landscapeDetail(key);}
