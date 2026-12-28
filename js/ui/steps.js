// Tapping, dragging and painting on the step pads.
/* step pads: tap, drag for velocity, sweep to paint */
let drag=null;
function tapPad(i){const k=ui.k,r=pat().s[k],c=cell(i);
  if(k>5){if(r[c]&&ui.sel!==c)ui.sel=c;else{edit();if(r[c]){r[c]=null;ui.sel=-1}else{r[c]={v:.8,n:ui.last[k].slice(),l:1};ui.sel=c}}if(r[c]){ui.last[k]=r[c].n.slice();hear(k,r[c])}draw()}
  else{edit();r[c]=r[c]?null:{v:.85};if(r[c])hear(k,r[c]);pads()}}
$('panel').addEventListener('pointerdown',e=>{const b=e.target.closest('.pad');if(!b)return;b.setPointerCapture(e.pointerId);const i=+b.dataset.s,x=pat().s[ui.k][cell(i)];drag={i,x0:e.clientX,y0:e.clientY,v:x?x.v:.6,on:!x,mode:null}});
$('panel').addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x0,dy=e.clientY-drag.y0,r=pat().s[ui.k],k=ui.k;
  if(!drag.mode){if(Math.abs(dy)>9&&Math.abs(dy)>Math.abs(dx)){if(k>5&&!r[cell(drag.i)]){return}drag.mode='v';edit()}else if(Math.abs(dx)>16&&k<6){drag.mode='p';edit()}else return}
  if(drag.mode==='v'){const c=cell(drag.i);r[c]={...(r[c]||{}),v:clamp(drag.v-dy/110,.08,1)};pads()}
  else{const b=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.pad');for(const i of[drag.i,b?+b.dataset.s:drag.i])r[cell(i)]=drag.on?r[cell(i)]||{v:.8}:null;pads()}});
$('panel').addEventListener('pointerup',()=>{if(drag&&!drag.mode)tapPad(drag.i);setTimeout(()=>drag=null)});
$('panel').addEventListener('pointercancel',()=>drag=null);
