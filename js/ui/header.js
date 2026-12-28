// Track, pattern, transport and undo buttons, and keyboard shortcuts.
$('trk').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;ui.k=+b.dataset.t;ui.sel=-1;ui.g=Math.max(0,S.tracks[ui.k].g);draw();hear(ui.k)};
$('pats').onclick=e=>{const b=e.target.closest('[data-p]');if(b)pickPat(+b.dataset.p)};
$('tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){ui.tab=b.dataset.tab;draw();$('panel').scrollTop=0}};
$('play').onclick=play;$('bpm').onchange=e=>{edit();setBpm(+e.target.value)};
let taps=[];$('tap').onclick=()=>{const n=performance.now();if(n-taps[taps.length-1]>1800)taps=[];taps.push(n);taps=taps.slice(-6);if(taps.length>2){if(taps.length===3)edit();setBpm(60000*(taps.length-1)/(n-taps[0]))}};
const swap=(a,b)=>{if(!a.length)return;b.push(JSON.stringify(S));load(JSON.parse(a.pop()))};
$('undo').onclick=()=>swap(U,Y);$('redo').onclick=()=>swap(Y,U);
function load(s){const b=S.bpm;S=s;const nb=S.bpm;S.bpm=b;setBpm(nb);if(playing&&segAt(ahead()).pat!==S.cur)pickPat(S.cur);ui.sel=-1;if(eng)eng.sync(S);draw();save()}
$('zoom').onclick=()=>{ui.zoom=ui.zoom===16?8:ui.zoom===8?4:16;$('zoom').textContent={16:'1 bar',8:'2 beats',4:'1 beat'}[ui.zoom]};
addEventListener('keydown',e=>{if($('dlg').open||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range')return;if(e.code==='Space'){e.preventDefault();play()}else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click()}});
addEventListener('keyup',e=>{if(e.code==='Space'&&e.target.tagName==='BUTTON')e.preventDefault()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ctx&&ctx.state!=='running')ctx.resume().catch(()=>{})});
