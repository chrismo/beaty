// The groove itself: an empty one, checking a loaded one, undo and autosave.
/* ---------- state ---------- */
const blankPat=()=>({bars:1,s:TR.map(()=>Array(64).fill(null))});
const DEFP=['Dusty','Backbeat','Studio clap','Closed 808','Open 808','Conga','Finger','Electric piano'], DVOL=[.85,.7,.55,.5,.42,.5,.7,.55];
const blank=()=>({v:1,name:'New groove',bpm:96,cur:0,root:9,scale:'Minor',tracks:TR.map((_,k)=>({patch:preset(k,DEFP[k]),vol:DVOL[k],pan:0,mute:false,solo:false,g:0,fx:full(CP)})),pats:[0,1,2,3].map(blankPat),grooves:['MPC-style 58%','Laid back','Pushed','Loose drummer'].map(tpl=>({tpl,...full(GP)})),fx:full(XP)});
// Rebuild any saved or pasted groove from known fields only.
function fix(o){
  const d=blank(),num=(v,a,b,z)=>Number.isFinite(+v)&&v!==null?clamp(+v,a,b):z,str=(s,z)=>typeof s==='string'?s.slice(0,40):z;
  if(!o||typeof o!=='object'||!Array.isArray(o.tracks)||!Array.isArray(o.pats))throw Error('not a groove');
  d.name=str(o.name,d.name);d.bpm=Math.round(num(o.bpm,50,200,96));d.cur=Math.round(num(o.cur,0,3,0));d.root=Math.round(num(o.root,0,11,9));
  if(Object.hasOwn(SCALES,o.scale))d.scale=o.scale;
  d.tracks.forEach((t,k)=>{const s=o.tracks[k]||{};if(s.patch)t.patch={name:str(s.patch.name,'Patch').replace(' (recorded)',' (sampled)'),...(s.patch.cat==='user'||Object.hasOwn(PRE,s.patch.cat)?{cat:s.patch.cat}:{}),p:full(PSPEC(k),older(k,s.patch))};t.vol=num(s.vol,0,1,t.vol);t.pan=num(s.pan,-1,1,0);t.mute=!!s.mute;t.solo=!!s.solo;t.g=Math.round(num(s.g,-1,3,0));t.fx=full(CP,s.fx||{})});
  d.pats.forEach((p,i)=>{const s=o.pats[i]||{};p.bars=[1,2,4].includes(s.bars)?s.bars:1;p.s.forEach((r,k)=>{const a=s.s?.[k]||[];for(let j=0;j<64;j++){const x=a[j];if(!x)continue;r[j]={v:num(x.v,.05,1,.8),...(x.o?{o:num(x.o,-.5,.5,0)}:{})};if(k>5){r[j].n=(Array.isArray(x.n)?x.n:[0]).slice(0,5).map(n=>Math.round(num(n,-14,28,0)));r[j].l=num(x.l,1,16,1)}}})});
  d.grooves.forEach((g,i)=>{const s=o.grooves?.[i]||{};Object.assign(g,full(GP,s));if(Object.hasOwn(TPL,s.tpl))g.tpl=s.tpl;if(s.cus&&typeof s.cus==='object')g.cus={n:str(s.cus.n,'My template'),...fixT(s.cus),...(s.cus.e?{e:1}:{}),...(s.cus.u?{u:1}:{})}});
  d.fx=full(XP,o.fx||{});return d;
}

let S=starter('Dusty pocket');
const LS={get(k){try{return JSON.parse(localStorage.getItem('groovebox.'+k))}catch{return null}},set(k,v){try{localStorage.setItem('groovebox.'+k,JSON.stringify(v));return true}catch{return false}}};
let userP=LS.get('patches')||{};if(typeof userP!=='object'||Array.isArray(userP))userP={};
let userG=LS.get('grooves')||{};if(typeof userG!=='object'||Array.isArray(userG))userG={};
const songs=()=>{const a=LS.get('songs');return Array.isArray(a)?a:[]};
const ui={k:0,tab:'Steps',bar:0,sel:-1,g:0,zoom:16,chord:'Note',gs:-1,last:{6:[0],7:[0,2,4]},straight:false,oct:0,clip:null};
let U=[],Y=[],saveT;
const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>LS.set('now',S),400);prep()};
const flush=()=>{clearTimeout(saveT);LS.set('now',S)};addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
const edit=()=>{const j=JSON.stringify(S);if(U[U.length-1]!==j)U.push(j);if(U.length>60)U.shift();Y=[];save();setTimeout(hist)};
const hist=()=>{$('undo').disabled=!U.length;$('redo').disabled=!Y.length};
const say=t=>{$('msg').textContent=t;$('msg').classList.add('show');clearTimeout(say.t);say.t=setTimeout(()=>$('msg').classList.remove('show'),2200)};
