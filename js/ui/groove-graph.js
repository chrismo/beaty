// The 16-step graph on the Groove tab, and dragging it.
/* groove graph: what this channel really does to each step, sliders included */
const gCols=()=>innerWidth<760?8:16;
function gGeo(){const b=$('gg'),n=gCols(),w=b.clientWidth/n,rh=b.clientHeight/(16/n);return{w,rh,n,W:b.clientWidth,x:(i,t)=>clamp((i%n+.5+t)*w,3,b.clientWidth-3),top:i=>Math.floor(i/n)*rh+18,h:rh-28}}
const gSay=i=>{const f=feelG(S.grooves[ui.g],i);return`Step ${i+1}: ${ticks(f.t*240).toLowerCase()}, volume ${pct(f.v)}, length ${pct(f.l)}`};
function graph(){
  if(!$('gg'))return;const g=S.grooves[ui.g],G=gGeo(),long=tplOf(g).l.some(x=>x!==1);let o='';
  for(let i=0;i<16;i++){const f=feelG(g,i),x0=G.x(i,0),x=G.x(i,f.t),y=G.top(i)+G.h,h=Math.max(3,G.h*clamp(f.v,0,1.25)/1.25),c=i===ui.gs?'#ff6b4a':'#fff',bw=clamp(G.w*.2,5,12);
    o+=`<path d="M${x0} ${G.top(i)}V${y}" stroke="${i%4?'#30459f':'#6f8bff'}"/>`+(i%4?'':`<text x="${x0+4}" y="${G.top(i)-5}">${i/4+1}</text>`);
    if(f.r)o+=`<rect x="${x-f.r*G.w-bw/2}" y="${y-h}" width="${2*f.r*G.w+bw}" height="${h}" fill="${c}" opacity=".25"/>`;
    if(Math.abs(x-x0)>1.5)o+=`<path d="M${x0} ${y-1}H${x}" stroke="${c}" stroke-width="2" opacity=".7"/>`;
    o+=`<rect x="${x-bw/2}" y="${y-h}" width="${bw}" height="${h}" rx="1.5" fill="${c}"/>`;
    if(long)o+=`<path d="M${x-bw/2} ${y+5}h${G.w*.5*f.l}" stroke="${c}" stroke-width="3" opacity=".6"/>`}
  // full-volume line
  for(let r=0;r<16/G.n;r++){const y=G.top(r*G.n)+G.h*.2;o+=`<path d="M0 ${y}H${G.W}" stroke="#a9b8ff" stroke-dasharray="2 5" opacity=".6"/>`}
  $('gg').firstChild.innerHTML=o;document.querySelectorAll('[data-gs]').forEach((b,i)=>b.setAttribute('aria-label',gSay(i)));
  $('ginfo').textContent=ui.gs<0?'Drag a step sideways for timing. Tap one to drag its volume or set exact values.':gSay(ui.gs);
  $('tpl').innerHTML=tplOpts(g);$('greset').hidden=!g.cus?.e;
}
addEventListener('resize',()=>{if(ui.tab==='Groove'&&$('gg'))$('gg').style.height=(innerWidth<760?152:104)+'px',graph()});
let gd=null;
$('panel').addEventListener('pointerdown',e=>{const b=e.target.closest('#gg');if(!b||gd)return;e.preventDefault();b.setPointerCapture(e.pointerId);
  // grab the nearest bar as drawn, since a late step can sit over its neighbour's cell
  const q=b.getBoundingClientRect(),G=gGeo(),row=clamp(Math.floor((e.clientY-q.top)/G.rh),0,16/G.n-1),px=e.clientX-q.left,g=S.grooves[ui.g];let i=0,d=1e9;
  for(let n=row*G.n;n<(row+1)*G.n;n++){const m=Math.abs(G.x(n,feelG(g,n).t)-px);if(m<d){d=m;i=n}}
  gd={i,x:e.clientX,y:e.clientY,was:ui.gs,id:e.pointerId,t:tplOf(g).t[i],v:tplOf(g).v[i],m:null,touch:e.pointerType==='touch'}});
$('panel').addEventListener('pointermove',e=>{if(!gd||e.pointerId!==gd.id||gd.m==='no')return;const g=S.grooves[ui.g],G=gGeo(),dx=e.clientX-gd.x,dy=e.clientY-gd.y;
  if(!gd.m){if(Math.hypot(dx,dy)<6)return;gd.m=Math.abs(dx)>=Math.abs(dy)?'t':'v';
    if(gd.m==='v'&&gd.touch&&gd.was!==gd.i){gd.m='no';return}
    if(g.amt*(gd.m==='t'?g.tm:g.ve)<.05){say(gd.m==='t'?'Turn up Groove amount and Timing impact to move steps':'Turn up Groove amount and Velocity impact to change volume');gd.m='no';return}edit();gd.old=JSON.stringify(g.cus);ui.gs=gd.i}
  // divide by the sliders so the bar stays under the finger
  const k=gd.m,z=k==='t'?dx/G.w/(g.amt*g.tm):-dy/G.h*1.25/(g.amt*g.ve);ownT(g)[k][gd.i]=clamp(gd[k]+z,TP[k].min,TP[k].max);graph();save()});
const gEnd=e=>{if(!gd||e.pointerId!==gd.id)return;const d=gd;gd=null;
  if(e.type==='pointercancel'){if(d.old!==undefined||d.m==='t'||d.m==='v'){const g=S.grooves[ui.g];if(d.old)g.cus=JSON.parse(d.old);else delete g.cus;ui.gs=d.was;if(U[U.length-1]===JSON.stringify(S))U.pop();save();draw()}return}
  if(!d.m)ui.gs=d.was===d.i?-1:d.i;if(d.m!=='no')draw()};
$('panel').addEventListener('pointerup',gEnd);$('panel').addEventListener('pointercancel',gEnd);
