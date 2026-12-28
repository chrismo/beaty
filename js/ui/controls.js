// Sliders and menus, tied to the values they change.
/* ---------- controls ---------- */
const reg={};
const toP=(s,v)=>s.log?Math.log(v/s.min)/Math.log(s.max/s.min):(v-s.min)/(s.max-s.min), frP=(s,q)=>{const v=s.log?s.min*Math.pow(s.max/s.min,q):s.min+q*(s.max-s.min);return s.int?Math.round(v):v};
function ctl(id,s,o,key,after){reg[id]={s,o,key,after};const v=o[key];
  if(s.opts)return`<label for="${id}">${s.l}<select id="${id}">${s.opts.map((x,i)=>`<option value="${i}"${i===v?' selected':''}>${x}</option>`).join('')}</select></label>`;
  const q=toP(s,v);return`<label for="${id}">${s.l}<output id="${id}-v">${s.f(v)}</output><span class="rs"><input type="range" id="${id}" min="0" max="1" step="${s.int?1/(s.max-s.min):.005}" value="${q}" style="--p:${q*100}%" aria-valuetext="${s.f(v)}"></span></label>`}
const ctls=(pre,spec,o,keys=Object.keys(spec),after)=>keys.map(k=>ctl(pre+k,spec[k],o,k,after)).join('');
let sliding=null;
document.addEventListener('input',e=>{const r=reg[e.target.id];if(!r||e.target.type!=='range')return;if(sliding!==e.target.id){edit();sliding=e.target.id}
  const v=r.o[r.key]=frP(r.s,+e.target.value);e.target.style.setProperty('--p',e.target.value*100+'%');const o=$(e.target.id+'-v');if(o)o.textContent=r.s.f(v);e.target.setAttribute('aria-valuetext',r.s.f(v));if(eng)eng.sync(S);r.after?.(v);save()});
document.addEventListener('change',e=>{sliding=null;const el=e.target,r=reg[el.id];if(r&&el.tagName==='SELECT'){edit();r.o[r.key]=+el.value;if(eng)eng.sync(S);save();r.after?.();if(el.id.startsWith('p-'))hear(ui.k)}
  if(r&&el.type==='range'&&el.id.startsWith('p-'))hear(ui.k);
  if(el.id==='tpl'&&el.value!=='cus'){edit();const g=S.grooves[ui.g],n=el.value.slice(2);if(el.value[0]==='u')g.cus={n,u:1,...fixT(userG[n])};else{g.tpl=n;delete g.cus}draw()}
  if(el.id.startsWith('asg')){edit();S.tracks[+el.id.slice(3)].g=+el.value}
  if(el.id==='patch')loadPatch(el.value);
  if(el.id==='kit'&&KITS[el.value]){const n=el.value;edit();KITS[n].forEach((q,k)=>S.tracks[k].patch=kitPatch(k,q));draw();prep();hear(ui.k);say(n+' kit loaded on all six drum tracks')}});
/* Sliders: .rs takes the pointer, because a native slider jumps on touch, before we know if it is a scroll.
   A touch picks one job and keeps it: sideways first moves the slider, up or down first scrolls.
   A tap jumps there on release, unless it only stopped a page that was still gliding. */
let sd1=null,lastScroll=0,lastTap=[0,''];
$('panel').addEventListener('scroll',()=>lastScroll=performance.now(),{passive:true});
const setR=(el,q,type='input')=>{el.value=q;el.dispatchEvent(new Event(type,{bubbles:true}))};
$('panel').addEventListener('pointerdown',e=>{const w=e.target.closest('.rs');if(!w||sd1||e.button)return;const el=w.firstChild,b=w.getBoundingClientRect(),W=b.width-22,at=clamp((e.clientX-b.left-11)/W,0,1);
  sd1={el,W,at:Math.abs(at-el.value)*W>11&&performance.now()-lastScroll>120?at:null,id:e.pointerId,x:e.clientX,y:e.clientY,q:+el.value,q0:+el.value,m:null};
  if(e.pointerType==='mouse'){e.preventDefault();w.setPointerCapture(e.pointerId);el.focus({preventScroll:true});sd1.m='mouse';if(sd1.at!==null){setR(el,at);sd1.q=at}}});
$('panel').addEventListener('pointermove',e=>{const s=sd1;if(!s||e.pointerId!==s.id||s.m==='scroll')return;const dx=e.clientX-s.x,dy=e.clientY-s.y;
  if(!s.m){if(Math.hypot(dx,dy)<6)return;s.m=Math.abs(dx)>Math.abs(dy)?'slide':'scroll';s.x=e.clientX;return}
  if(dx||s.moved){s.moved=1;setR(s.el,clamp(s.q+dx/s.W,0,1))}});
const sEnd=e=>{const s=sd1;if(!s||e.pointerId!==s.id)return;sd1=null;
  // the browser took the touch away, so put back anything it changed
  if(e.type==='pointercancel'){if(s.moved){setR(s.el,s.q0);if(U[U.length-1]===JSON.stringify(S))U.pop();hist()}sliding=null;return}
  const n=Date.now(),still=!s.moved&&(!s.m||s.m==='mouse'),twice=still&&n-lastTap[0]<300&&lastTap[1]===s.el.id;
  if(twice){const c=reg[s.el.id].s;setR(s.el,toP(c,c.d))}else if(!s.m&&s.at!==null)setR(s.el,s.at);
  lastTap=still&&!twice?[n,s.el.id]:[0,''];
  if(+s.el.value!==s.q0)setR(s.el,s.el.value,'change')};
$('panel').addEventListener('pointerup',sEnd);$('panel').addEventListener('pointercancel',sEnd);
// once a slider or groove step is moving, keep the page still
$('panel').addEventListener('touchmove',e=>{if(e.cancelable&&(sd1?.m==='slide'||gd&&(gd.m==='t'||gd.m==='v')))e.preventDefault()},{passive:false});
$('panel').addEventListener('touchstart',e=>{if(e.cancelable&&gd&&gd.was===gd.i)e.preventDefault()},{passive:false});
