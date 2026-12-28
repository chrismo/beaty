// The timing display at the top.
/* ---------- timing display ---------- */
const cv=$('cv'),cx=cv.getContext('2d');let W=0,H=0;
const ro=new ResizeObserver(()=>{const d=Math.min(3,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)});ro.observe(cv);
let nowI=-2;function marks(i){if(i===nowI)return;nowI=i;if(ui.tab==='Steps')document.querySelectorAll('.pad').forEach((b,j)=>b.classList.toggle('now',j===i))}
function frame(){requestAnimationFrame(frame);if(!W||document.hidden)return;
  let p=-1,seg;if(playing){p=pos();seg=segAt(Math.max(0,Math.floor(p)));if(segs.length>2&&seg===segs[segs.length-1])segs=segs.slice(-2)}
  const same=playing&&seg.pat===S.cur&&p>=0,len=pat().bars*16,lp=same?((p-seg.from)%len+len)%len:-1;
  if(playing&&p>=0){const j=Math.floor(lp);marks(same&&Math.floor(j/16)===ui.bar?j%16:-1);const n=ctx.currentTime-(ctx.outputLatency||0);flash=flash.filter(([t,k])=>{if(t>n)return true;const b=$('trk').children[k];b.classList.add('hit');clearTimeout(b.h);b.h=setTimeout(()=>b.classList.remove('hit'),90);return false})}
  const z=ui.zoom,view=same?Math.floor(lp/z)*z:ui.bar*16,L=46,T0=18,w=(W-L-6)/z,lh=(H-T0)/8,row=pat().s,X=q=>L+4+(q-view)*w;
  cx.clearRect(0,0,W,H);cx.font='500 13px Archivo,system-ui,sans-serif';cx.textBaseline='middle';
  for(let i=0;i<=z;i++){const beat=i%4===0;cx.fillStyle=beat?'#5f7cff':'#25378a';cx.fillRect(X(view+i)-.5,T0,1,H-T0);if(beat&&i<z&&i<z-1){cx.fillStyle='#a9b8ff';cx.fillText((Math.floor((view+i)/16)+1)+'.'+(Math.floor((view+i)%16/4)+1),X(view+i),8)}}
  cx.save();
  for(let k=0;k<8;k++){const y=T0+lh*k,sel=k===ui.k,on=heard(k);cx.globalAlpha=on?1:.3;if(sel){cx.fillStyle='#ffffff14';cx.fillRect(0,y,W,lh)}
    cx.fillStyle=sel?'#fff':'#a9b8ff';cx.fillText(TR[k][0],0,y+lh/2+1);
    for(let i=view-2;i<=view+z+1;i++){const x=row[k][((i%len)+len)%len];if(!x)continue;const f=feel(k,i);f.t+=x.o||0;const x0=X(i),x1=X(i+f.t);if(x1<L||x1>W)continue;
      const v=clamp(x.v*f.v,.05,1),bh=Math.max(3,(lh-3)*v),lit=same&&lp>=i+f.t&&lp<i+f.t+.7,c=lit?'#fff':sel?'#ff6b4a':'#8fa3ff';
      cx.fillStyle=c;if(k>5){cx.globalAlpha=(on?1:.3)*.35;const e=Math.min(W,x1+x.l*f.l*w-2);cx.fillRect(x1,y+lh/2-2,Math.max(0,e-x1),4);cx.globalAlpha=on?1:.3}
      if(Math.abs(x1-x0)>2){cx.globalAlpha=(on?1:.3)*.6;cx.fillRect(Math.min(x0,x1),y+lh/2-.5,Math.abs(x1-x0),1);cx.globalAlpha=on?1:.3}
      cx.fillRect(x1-2,y+(lh-bh)/2,z===16?4:6,bh)}}
  cx.restore();if(same){cx.fillStyle='#fff';cx.fillRect(X(lp),T0,1.5,H-T0)}
}
