// Groove templates, and the maths that turns them into timing, volume and length.
/* Groove templates: 16 timing offsets (fraction of a 16th), velocity and length multipliers. */
const rep=(a,n=16)=>Array.from({length:n},(_,i)=>a[i%a.length]);
const T=(t,v=[1],l=[1])=>({t:rep(t),v:rep(v),l:rep(l)}), sw=s=>T([0,2*s/100-1],[1,.82]);
const TPL={
'MPC-style 54%':sw(54),'MPC-style 58%':sw(58),'MPC-style 62%':sw(62),'MPC-style 66%':sw(66),
'Laid back':T([.02,.12,.1,.14],[1,.8,.9,.78],[1.1]),
'Behind the beat':T([.16,.2,.16,.22],[1,.85,.95,.85]),
'Pushed':T([0,-.08,-.1,-.06],[1,.85,1,.9],[.85]),
'Loose drummer':T([0,.14,.05,.2,-.03,.17,.08,.13,.04,.11,.02,.22,-.04,.16,.1,.18],[1,.6,.85,.7,1,.55,.8,.72,.95,.65,.88,.6,1,.7,.75,.8]),
'Wonky':T([0,.3,.06,.12,.1,.34,-.05,.2],[1,.7,.9,.65,.95,.75,.8,.7]),
'Funk sixteenths':T([0,.06,-.03,.09],[1,.5,.78,.62],[.8,.6,.8,.6]),
'Offbeat lift':T([0,.05,.03,.05],[.72,.5,1,.55]),
'Accents only':T([0],[1,.5,.75,.5])};
// One step of a template: timing in 16ths, then volume and length multipliers.
const TP={t:N('Timing',-.5,.5,0,v=>ticks(v*240)),v:N('Volume',.1,1.25,1),l:N('Note length',.25,2,1)};
const fixT=o=>{const a={};for(const k in TP)a[k]=Array.from({length:16},(_,i)=>{const v=o?.[k]?.[i];return typeof v==='number'&&Number.isFinite(v)?clamp(v,TP[k].min,TP[k].max):TP[k].d});return a};
// A groove channel follows a named preset, unless it carries its own template in g.cus.
const tplOf=g=>g.cus||TPL[g.tpl];
const ownT=g=>{if(!g.cus)g.cus={n:g.tpl,...fixT(TPL[g.tpl])};g.cus.e=1;return g.cus};
const GP={amt:N('Groove amount',0,1,1),sh:N('Shuffle',50,75,50,v=>Math.round(v)+'%'),sl:N('Slide',-120,120,0,v=>ticks(v)),tm:N('Timing impact',0,1,1),ve:N('Velocity impact',0,1,1),le:N('Length impact',0,1,1),rn:N('Random timing',0,1,0)};
GP.sh.int=GP.sl.int=1;

/* ---------- groove maths: the heart of it ---------- */
// Returns timing offset in 16ths, velocity and length multipliers, and random spread.
function feel(k,i,st=S,straight=ui.straight){
  const g=st.grooves[st.tracks[k].g];return!g||straight?{t:0,v:1,l:1,r:0}:feelG(g,i);
}
function feelG(g,i){
  const j=((i%16)+16)%16,tp=tplOf(g);
  return{t:tp.t[j]*g.amt*g.tm+(j%2?2*g.sh/100-1:0)+g.sl/240,v:1+(tp.v[j]-1)*g.amt*g.ve,l:1+(tp.l[j]-1)*g.amt*g.le,r:g.rn*g.amt*.15};
}
const midi=(k,d,st=S)=>{const sc=SCALES[st.scale],o=Math.floor(d/sc.length);return(k===6?36:60)+st.root-(st.root>6?12:0)+12*o+sc[d-o*sc.length]};
