// The zoomable timeline: where everything is at each level, drawing it, and touching it.
/* ---------- where you are ---------- */
// ui.lv: 0 groove, 1 track, 2 bar, 3 step. ui.k is the track, ui.bar the bar, ui.st the step in it.
Object.assign(ui,{lv:0,st:0,mix:false,clipBar:null,sheet:null});
const row=()=>pat().s[ui.k], at=()=>ui.bar*16+ui.st, note=()=>row()[at()], tonal=k=>k>5;
const newNote=(k,v=.8)=>tonal(k)?{v,n:ui.last[k].slice(),l:k===6?1:2}:{v};
function go(lv,o={}){Object.assign(ui,o);ui.lv=clamp(lv,0,3);if(ui.lv)ui.mix=false;draw()}
const back=()=>{if(ui.lv)go(ui.lv-1)};
const diveAt=(x,y)=>{const h=hit(x,y);if(ui.lv===0)go(1,{k:h.k});else if(h.k!==ui.k)go(ui.lv,{k:h.k});else if(ui.lv===1)go(2,{bar:h.i<0?ui.bar:h.i>>4});else if(ui.lv===2)go(3,{st:h.i<0?ui.st:h.i%16})};

/* ---------- layout: every step has a rectangle at every level, and zooming moves between them ---------- */
const TOP=50,STRIP=22,cv=$('cv'),cx=cv.getContext('2d');let W=0,H=0,dirty=1,t0=-1e9,booted=false;
const mk=()=>({c:new Float32Array(8*64*4),l:new Float32Array(8*4)});let A=mk(),B=mk(),C=mk();
const wide=()=>W>=760,cols=()=>wide()?16:8;
const cellH=()=>ui.lv===1?Math.min(96,H*.16):ui.lv===2?(wide()?120:2*padH()+6):ui.lv===3?38:0;
const padH=()=>clamp((H-7*STRIP)*.17,50,74);
function place(){const L=ui.lv,n=pat().bars*16,dock=L?0:$('dock').offsetHeight,big=H-7*STRIP;
  for(let k=0;k<8;k++){const f=L&&k===ui.k,h=L?(f?big:STRIP):(H-dock)/8,y=L?(k<=ui.k?k*STRIP:big+(k-1)*STRIP):k*h;
    // lane: top, height, how focused, how grid-like
    B.l.set([y,h,f?1:0,f&&L>1?1:0],k*4);
    const x0=f?16:72,x1=W-(f?16:ui.mix?104:12),r0=L>1?ui.bar*16:0,cw=(x1-x0)/(L>1?16:n),pad=L?(f?0:3):Math.min(10,h*.16);
    for(let i=0;i<64;i++){let r;
      if(f&&L===2){const j=i%16,q=cols(),g=(W-32)/q;r=[16+(j%q)*g+((i>>4)-ui.bar)*W,y+TOP+Math.floor(j/q)*(padH()+6),g,wide()?120:padH()]}
      else r=[x0+(i-r0)*cw,f?y+TOP:y+pad,cw,f?cellH():h-2*pad];
      B.c.set(r,(k*64+i)*4)}}}
const measure=()=>{W=$('panel').clientWidth;H=$('panel').clientHeight};
const calm=matchMedia('(prefers-reduced-motion:reduce)');
function relayout(jump){A.c.set(C.c);A.l.set(C.l);place();t0=jump||calm.matches?-1e9:performance.now();dirty=1}
function tween(now){const q=clamp((now-t0)/340,0,1),e=1-(1-q)**3;for(const z of['c','l'])for(let i=0,a=A[z],b=B[z],c=C[z];i<c.length;i++)c[i]=a[i]+(b[i]-a[i])*e;return q<1}
new ResizeObserver(()=>{const d=Math.min(3,devicePixelRatio||1);measure();cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);tint();if(booted){panel();relayout(true)}}).observe($('panel'));

/* ---------- drawing ---------- */
const lit=Array(8).fill(-9),mixC=(a,b,q)=>`rgb(${a.map((x,i)=>Math.round(x+(b[i]-x)*q))})`;
// colours come from the stylesheet, so light and dark themes both work
let NAVY,NAVY2,BLUE,C1={},slideK=-1;
function tint(){const s=getComputedStyle(document.documentElement),v=n=>s.getPropertyValue(n).trim(),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));NAVY=rgb(v('--scr'));BLUE=rgb(v('--bg'));NAVY2=NAVY.map((x,i)=>x+(BLUE[i]-x)*.13);C1={key:v('--key'),beat:v('--beat'),bg:v('--bg'),dark:v('--dark')};dirty=1}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',tint);new MutationObserver(tint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
function marks(){dirty=1}
function frame(now){requestAnimationFrame(frame);if(!W||document.hidden)return;
  const moving=tween(now),t=playing?ctx.currentTime-(ctx.outputLatency||0):0;
  while(flash.length&&flash[0][0]<=t){lit[flash.shift()[1]]=now}
  if(!moving&&!playing&&!dirty&&now-Math.max(...lit)>400)return;dirty=0;
  let here=-1,fr=0;if(playing){const p=pos(),i=Math.floor(p),g=segAt(Math.max(0,i));if(p>=0&&g.pat===S.cur){here=(i-g.from)%(pat().bars*16);fr=p-i}}
  cx.clearRect(0,0,W,H);
  for(const k of[...Array(8).keys()].sort((a,b)=>C.l[a*4+2]-C.l[b*4+2]))lane(k,now,here,fr)}
function lane(k,now,here,fr){const[y,h,f,g]=C.l.subarray(k*4,k*4+4),P=pat(),n=P.bars*16,T=S.tracks[k],on=heard(k),hot=clamp(1-(now-lit[k])/260,0,1),r=P.s[k],c=C.c,o=k*256;
  cx.save();cx.beginPath();cx.rect(0,y,W,h+.5);cx.clip();
  cx.fillStyle=mixC(k===slideK?BLUE:k%2?NAVY2:NAVY,BLUE,f);cx.fillRect(0,y,W,h+1);
  if(ui.mix){cx.fillStyle=C1.bg;cx.fillRect(72,y+4,(W-176)*T.vol,h-8);cx.fillStyle='#fff';cx.fillRect(72+(W-176)*T.vol-2,y+4,3,h-8)}
  let lo=99,hi=-99;if(tonal(k)){for(let i=0;i<n;i++)if(r[i])for(const n of r[i].n){const d=rung(n);lo=Math.min(lo,d);hi=Math.max(hi,d)}if(hi-lo<4){const m=(hi+lo)/2;lo=m-2;hi=m+2}}
  for(let i=0;i<n;i++){const a=o+i*4,x=c[a],cy=c[a+1],w=c[a+2],ch=c[a+3];if(x>W||x+w<0)continue;
    if(g>.02){cx.globalAlpha=g;cx.fillStyle=i%4?C1.key:C1.beat;const m=Math.min(3,w*.08);cx.beginPath();cx.roundRect(x+m,cy,w-2*m,ch,Math.min(7,w*.2));cx.fill();
      if(i===here){cx.strokeStyle='#fff';cx.lineWidth=2.5;cx.stroke()}
      if(ui.lv===3&&f&&i===at()){cx.strokeStyle='#ff6b4a';cx.lineWidth=3;cx.stroke()}}
    if(g<.98&&i%4===0){cx.globalAlpha=(1-g)*(i%16?.35:.9);cx.fillStyle='#6f8bff';cx.fillRect(x,cy-2,i%16?1:1.5,ch+4);if(f>.5&&i%16===0){cx.globalAlpha=(1-g)*(f-.5)*2;cx.fillStyle='#d3dbff';cx.font='600 13px Archivo,sans-serif';cx.fillText('Bar '+(i/16+1),x+6,cy+12)}}}
  for(let i=0;i<n;i++){const z=r[i];if(!z)continue;const a=o+i*4,x=c[a],cy=c[a+1],w=c[a+2],ch=c[a+3];if(x>W+w||x+w*17<0)continue;
    const q=feel(k,i),off=(q.t+(z.o||0))*w,nx=x+w*.2*g+off,nw=Math.max(2.5,w*(.55+.05*g)),v=clamp(z.v*q.v,.05,1.1),now1=i===here&&hot>0;
    cx.globalAlpha=(on?1:.3)*(h<30?.85:1);cx.fillStyle=now1?mixC([255,255,255],[255,107,74],hot):'#fff';
    if(!tonal(k)){const nh=Math.max(3,ch*.9*v/1.1);cx.beginPath();cx.roundRect(nx,cy+ch-nh,nw,nh,Math.min(4,nw/3));cx.fill()}
    else{const nh=clamp(ch*.13,2.5,11),room=ui.lv===2&&f?(cols()-(i%cols()))*w:1e9,tail=Math.min(z.l*q.l*w*.94,room-w*.2*g-off);
      for(const n of z.n){const d=rung(n),ny=cy+ch*.04+(1-(d-lo)/(hi-lo||1))*(ch*(1-.3*g*(w>30?1:0))-nh-ch*.08),al=cx.globalAlpha;cx.globalAlpha=al*.4;cx.fillRect(nx,ny,Math.max(nw,tail),nh);cx.globalAlpha=al*(.35+.65*v/1.1);cx.beginPath();cx.roundRect(nx,ny,nw,nh,2);cx.fill();cx.globalAlpha=al}
      if(g>.5&&w>30&&ch>45){cx.globalAlpha=(g-.5)*2;cx.fillStyle='#fff';cx.font='800 14px Archivo,sans-serif';cx.textAlign='center';cx.fillText(nn(k,z.n[0])+(z.n.length>1?'+'+(z.n.length-1):''),x+w/2,cy+ch-7);cx.textAlign='left'}}}
  if(here>=0&&g<.5){const a=o+here*4;cx.globalAlpha=1-g*2;cx.fillStyle='#ff6b4a';cx.fillRect(c[a]+fr*c[a+2]-1,y,2,f>.5?TOP+c[a+3]+4:h)}
  // name column, over anything that slid beneath it
  if(f<1){cx.globalAlpha=1-f;cx.fillStyle=mixC(k===slideK?BLUE:k%2?NAVY2:NAVY,BLUE,f);cx.fillRect(0,y,68,Math.min(h,90)+1);
    cx.fillStyle=hot>0&&on?mixC([211,219,255],[255,107,74],hot):on?'#d3dbff':'#6f7fc0';cx.font=`600 ${h<30?14:16}px Archivo,sans-serif`;cx.textBaseline='middle';cx.fillText(TR[k][0],12,y+Math.min(h,90)/2+1);cx.textBaseline='alphabetic'}
  if(ui.mix){cx.globalAlpha=1;[['M',T.mute,'#ff6b4a'],['S',T.solo,'#fff']].forEach(([s,q,col],j)=>{const bx=W-98+j*46;cx.fillStyle=q?col:C1.key;cx.beginPath();cx.roundRect(bx,y+h/2-20,42,40,8);cx.fill();cx.fillStyle=q?'#0b1440':'#fff';cx.font='800 16px Archivo,sans-serif';cx.textAlign='center';cx.fillText(s,bx+21,y+h/2+6);cx.textAlign='left'})}
  cx.restore()}

/* ---------- touching the timeline ---------- */
function hit(x,y){let k=0;for(let j=0;j<8;j++)if(y>=B.l[j*4])k=j;const n=pat().bars*16;let i=-1;
  for(let j=0;j<n;j++){const a=(k*64+j)*4;if(x>=B.c[a]&&x<B.c[a]+B.c[a+2]&&(ui.lv!==2||k!==ui.k||y>=B.c[a+1]&&y<B.c[a+1]+B.c[a+3]+6)){i=j;break}}return{k,i}}
const fing=new Map();let pin=null,gs=null,hold,mute1=0;
const xy=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
const drop=()=>{clearTimeout(hold);const g=gs;gs=null;slideK=-1;dirty=1;if(g?.edited&&U.length)load(JSON.parse(U.pop()))};
const span=()=>{const[a,b]=[...fing.values()];return{d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2}};
// pinch works anywhere on the stage, and carries on through several levels
$('panel').addEventListener('pointerdown',e=>{if(e.target.closest('#sheet,#scrim'))return;fing.set(e.pointerId,xy(e));if(fing.size===2){drop();if(sd1){if(sd1.moved)setR(sd1.el,sd1.q0);sd1=null}const s=span();pin={d:s.d,x:s.x,y:s.y};mute1=1}},true);
addEventListener('pointermove',e=>{if(!fing.has(e.pointerId))return;fing.set(e.pointerId,xy(e));if(!pin||fing.size!==2)return;const s=span();
  if(s.d/pin.d>1.35){diveAt(s.x,s.y);pin.d=s.d}else if(s.d/pin.d<.74){back();pin.d=s.d}},true);
const lift=e=>{fing.delete(e.pointerId);if(fing.size<2)pin=null;if(!fing.size)setTimeout(()=>mute1=0)};
let wh=0;$('panel').addEventListener('wheel',e=>{if(!e.ctrlKey||e.target.closest('#sheet,#scrim'))return;e.preventDefault();wh+=e.deltaY;if(Math.abs(wh)>28){const[x,y]=xy(e);wh>0?back():diveAt(x,y);wh=0}},{passive:false});
cv.addEventListener('pointerdown',e=>{if(pin||gs||e.button)return;cv.setPointerCapture(e.pointerId);const[x,y]=xy(e),h=hit(x,y);
  gs={id:e.pointerId,x,y,...h,lv:ui.lv,m:null};
  if(ui.lv===0){if(ui.mix)gs.vol=S.tracks[h.k].vol;else{slideK=h.k;dirty=1}}
  else if(h.k!==ui.k){slideK=h.k;dirty=1}
  else if(ui.lv===2&&h.i>=0){const z=row()[h.i];gs.v=z?.v??.8;gs.paint=!z;hold=setTimeout(()=>{if(gs&&!gs.m){const i=gs.i;gs=null;go(3,{st:i%16})}},420)}
  else if(ui.lv===3&&h.i>=0&&y<ui.k*STRIP+TOP+50){gs.m='pick';pick(h.i%16)}});
const pick=i=>{if(i!==ui.st){ui.st=i;panel();crumbs();dirty=1}};
cv.addEventListener('pointermove',e=>{if(!gs||e.pointerId!==gs.id)return;const[x,y]=xy(e),dx=x-gs.x,dy=y-gs.y,far=Math.hypot(dx,dy)>8,h=hit(x,y),first=()=>{if(!gs.edited){edit();gs.edited=1}};
  if(gs.lv===0&&ui.mix){if(gs.m||Math.abs(dx)>6){gs.m='vol';first();const T=S.tracks[gs.k];T.vol=clamp(gs.vol+dx/(W-176),0,1);eng?.sync(S);save();dirty=1}return}
  if(slideK>=0){if(gs.lv===0||h.k!==ui.k){if(slideK!==h.k){slideK=h.k;dirty=1}}if(far)gs.m='slide';return}
  if(gs.lv===1){if(dy>60&&dy>Math.abs(dx)){gs=null;back()}return}
  if(gs.lv===3){if(gs.m&&h.i>=0&&h.k===ui.k)pick(h.i%16);return}
  if(gs.lv!==2||gs.i<0)return;
  if(!gs.m){if(!far)return;clearTimeout(hold);gs.m=Math.abs(dy)>Math.abs(dx)?'v':'paint'}
  first();const r=row();
  if(gs.m==='v'){r[gs.i]=r[gs.i]||newNote(ui.k);r[gs.i].v=clamp(gs.v-dy/110,.05,1)}
  else for(const i of[gs.i,h.k===ui.k?h.i:-1])if(i>=0)r[i]=gs.paint?r[i]||newNote(ui.k):null;
  ui.st=(h.i>=0&&gs.m==='paint'?h.i:gs.i)%16;save();dirty=1});
cv.addEventListener('pointerup',e=>{clearTimeout(hold);const g=gs;gs=null;const s=slideK;slideK=-1;dirty=1;if(!g||e.pointerId!==g.id||mute1)return;const[x,y]=xy(e);
  if(g.lv===0&&ui.mix){if(g.m)return;const T=S.tracks[g.k];if(x>W-104){edit();const q=x>W-54?'solo':'mute';T[q]=!T[q];if(eng)eng.sync(S)}else if(x<72)go(1,{k:g.k});return}
  if(s>=0){if(g.lv===0)go(1,{k:s});else if(s!==ui.k){go(ui.lv,{k:s});hear(s)}return}
  if(g.lv===1&&!g.m&&g.i>=0&&y<ui.k*STRIP+TOP+cellH()+10)go(2,{bar:g.i>>4});
  if(g.lv===2&&g.i>=0){if(!g.m){edit();const r=row();r[g.i]=r[g.i]?null:newNote(ui.k);ui.st=g.i%16;if(r[g.i])hear(ui.k,r[g.i])}else if(g.m==='v')hear(ui.k,row()[g.i]);panel()}});
cv.addEventListener('pointercancel',drop);
// otherwise the same tap also clicks whatever has just appeared under the finger
cv.addEventListener('touchend',e=>e.cancelable&&e.preventDefault(),{passive:false});
addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
// swipe down on the heading to come back out
let hs=null;$('focus').addEventListener('pointerdown',e=>{if(e.target.closest('.fh'))hs={id:e.pointerId,y:e.clientY}});
addEventListener('pointermove',e=>{if(hs&&hs.id===e.pointerId&&!pin&&e.clientY-hs.y>45){hs=null;mute1=1;back()}});addEventListener('pointerup',()=>hs=null);
$('focus').addEventListener('click',e=>{if(mute1){e.stopPropagation();e.preventDefault()}},true);
