// Track, pattern, tab and zoom buttons of the classic layout.
$('trk').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;ui.k=+b.dataset.t;ui.sel=-1;ui.g=Math.max(0,S.tracks[ui.k].g);draw();hear(ui.k)};
$('pats').onclick=e=>{const b=e.target.closest('[data-p]');if(b)pickPat(+b.dataset.p)};
$('tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){ui.tab=b.dataset.tab;draw();$('panel').scrollTop=0}};
$('zoom').onclick=()=>{ui.zoom=ui.zoom===16?8:ui.zoom===8?4:16;$('zoom').textContent={16:'1 bar',8:'2 beats',4:'1 beat'}[ui.zoom]};
