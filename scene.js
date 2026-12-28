// Hero illustration (an evening skyline with a passing tram) and lesson icons.
export const moduleIcons=['👋','👨‍👩‍👧','⏰','☕','🛍️','🏠','🍎','🎨','🏙️','🚆','🩺','📅','🌦️','🧺','🛋️','⚖️','🧳','💼','📖','🎓','🗺️','🧾','🧭','🤝','💬','🌍','📰','🌈','💻','🔬','🎭','🌆'];
const windows=(x,y,cols,rows)=>Array.from({length:cols*rows},(_,i)=>(i*7)%5<3?`<rect x="${x+(i%cols)*13}" y="${y+Math.floor(i/cols)*16}" width="6" height="8" rx="1" fill="#ffd58f"/>`:'').join('');
const house=(x,y,w,color)=>`<path d="M${x} 340V${y}l${w/2}-18 ${w/2} 18V340z" fill="${color}"/>${windows(x+8,y+10,Math.floor((w-10)/13),Math.floor((300-y)/16))}`;
const landmarks={
 de:`<g fill="#2a2257"><path d="M236 340l8-200h8l8 200z"/><circle cx="248" cy="132" r="20"/><path d="M246 112l1-62h2l1 62z"/></g><path d="M230 132h36" stroke="#ffd58f" stroke-width="4" stroke-dasharray="4 4"/>`,
 sk:`<g fill="#2a2257"><path d="M150 340q95-240 190 0z"/><path d="M196 228v-62h100v62z"/><path d="M188 228v-84l12-20 12 20v84zM280 228v-84l12-20 12 20v84z"/></g>${windows(214,180,5,2)}`
};
export function cityScene(lang){
 const stars=[[40,36],[118,70],[176,30],[300,54],[356,98],[392,34],[80,128],[330,160]].map(([x,y])=>`<circle class="star" cx="${x}" cy="${y}" r="2.2" fill="#fff"/>`).join('');
 return `<svg class="scene" viewBox="0 0 420 390" preserveAspectRatio="xMidYMax slice">${stars}<circle cx="330" cy="100" r="62" fill="#ffd58f" opacity=".16"/><circle cx="330" cy="100" r="34" fill="#ffe7b8"/>${landmarks[lang]}${house(18,268,62,'#3a2d69')}${house(82,232,54,'#4a3677')}${house(140,282,70,'#33285f')}${house(284,252,58,'#4a3677')}${house(344,276,76,'#33285f')}<path d="M0 338h420v52H0z" fill="#1d1842"/><path d="M0 302h420" stroke="#ffffff33"/><g class="tram"><path d="M66 312l10-10 10 10" fill="none" stroke="#ddd6ff" stroke-width="2"/><rect x="20" y="312" width="126" height="40" rx="10" fill="#e4735c"/><rect x="30" y="320" width="106" height="14" rx="4" fill="#ffe7b8"/><path d="M56 320v14M83 320v14M110 320v14" stroke="#e4735c" stroke-width="4"/><circle cx="46" cy="354" r="7" fill="#0f0c29"/><circle cx="120" cy="354" r="7" fill="#0f0c29"/></g></svg>`;
}
