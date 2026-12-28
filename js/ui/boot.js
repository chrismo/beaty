// Loads the last groove and starts the app.
/* ---------- boot ---------- */
async function start(d){
  try{if(d&&d.S)S=fix(d.S);else if(location.hash.startsWith('#g='))S=await decode(location.hash);else{const s=LS.get('now');if(s)S=fix(s)}}catch{}
  draw();prep();requestAnimationFrame(frame);
}
// coming back with the browser's Back button: the other layout may have changed the groove
addEventListener('pageshow',e=>{if(e.persisted)try{const s=LS.get('now');if(s)load(fix(s))}catch{}});
self.groovebox={ui,feelG,TPL,ahead,bank,prep,filesFor,fetchSound,KITS,kitPatch,DR,TN,midi,get S(){return S},Engine,feel,blank,starter,fix,encode,decode,STARTERS,PRE,preset,TR,get eng(){return eng},get ctx(){return ctx}};
const hot=self.claude?.hot;hot?.snapshot?.(()=>({S}));
if(hot?.ready)hot.ready(start);else start(hot?.data??{});
