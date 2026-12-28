// Visual effects. All of them are skipped when the user prefers reduced motion.
export const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export function confetti(amount=90){
 if(still())return;
 const layer=document.createElement('div');layer.className='confetti';layer.setAttribute('aria-hidden','true');
 const colors=['#f2b84b','#e8735a','#7fb069','#6c8ae4','#c58be0','#e9eecb'];
 for(let i=0;i<amount;i++){
  const piece=document.createElement('i');
  piece.style.cssText=`left:${Math.random()*100}%;background:${colors[i%colors.length]};--drift:${Math.random()*240-120}px;--spin:${Math.random()*900-450}deg;animation-duration:${1.6+Math.random()*1.4}s;animation-delay:${Math.random()*.4}s`;
  layer.append(piece);
 }
 document.body.append(layer);setTimeout(()=>layer.remove(),3600);
}
export function floatXp(text,anchor){
 if(still()||!anchor)return;
 const box=anchor.getBoundingClientRect(),el=document.createElement('span');
 el.className='float-xp';el.textContent=text;el.setAttribute('aria-hidden','true');
 el.style.left=`${box.left+box.width/2}px`;el.style.top=`${box.top}px`;
 document.body.append(el);setTimeout(()=>el.remove(),1100);
}
export function countUp(root){
 if(still())return;
 root.querySelectorAll('[data-count]').forEach(el=>{
  const target=Number(el.dataset.count),start=performance.now();
  const step=now=>{const t=Math.min(1,(now-start)/800);el.textContent=Math.round(target*(1-(1-t)**3));if(t<1&&el.isConnected)requestAnimationFrame(step);};
  el.textContent='0';requestAnimationFrame(step);
 });
}
