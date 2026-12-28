// Play, stop, tempo, and scheduling notes ahead of time.
/* ---------- transport ---------- */
let ctx,eng,playing=false,ptr=[],done=[],segs=[],aS=0,aT=0,flash=[];
const sd=()=>15/S.bpm;
function audio(){
  if(!ctx){try{navigator.audioSession.type='playback'}catch{}ctx=new(self.AudioContext||self.webkitAudioContext)({latencyHint:'interactive'});eng=new Engine(ctx);eng.sync(S,true)}
  if(ctx.state!=='running')ctx.resume().catch(()=>{});return eng;
}
let timer;try{timer=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),25)'],{type:'text/javascript'})));timer.onmessage=()=>tick()}catch{setInterval(()=>tick(),25)}
const ahead=()=>Math.max(...ptr,...done.flatMap(x=>[...x].map(i=>i+1)));
const segAt=i=>{for(let j=segs.length-1;j>=0;j--)if(segs[j].from<=i)return segs[j];return segs[0]};
const heard=k=>{const t=S.tracks[k];return S.tracks.some(x=>x.solo)?t.solo:!t.mute};
function tick(){
  if(!playing||ctx.state!=='running')return;
  const now=ctx.currentTime,d=sd(),q=[];
  // Each track keeps its own position, so early (negative) grooves are looked ahead for correctly.
  // Strong grooves can push a step past its neighbour, so look a few steps ahead and play in time order.
  for(let k=0;k<8;k++)for(let guard=0;guard<256;guard++){
    let any=false;
    for(let i=ptr[k],to=i+5;i<to;i++){
      if(done[k].has(i))continue;
      const g=segAt(i),p=S.pats[g.pat],x=p.s[k][(i-g.from)%(p.bars*16)],f=feel(k,i),t=aT+(i+f.t+(x?.o||0)-aS)*d;
      if(t-f.r*d>now+.11)continue;
      any=true;done[k].add(i);
      if(x&&heard(k)&&t>=now-.15)q.push([Math.max(now+.002,t+(Math.random()*2-1)*f.r*d),k,x,f]);
    }
    while(done[k].delete(ptr[k]))ptr[k]++;
    if(!any)break;
  }
  q.sort((a,b)=>a[0]-b[0]);
  for(const[t,k,x,f]of q){eng.fire(S,k,x,t,f,d);flash.push([t,k])}
}
function play(){
  audio();if(playing)return stop();
  playing=true;segs=[{from:0,pat:S.cur}];ptr=Array(8).fill(0);done=ptr.map(()=>new Set());aS=0;
  const early=Math.max(0,...TR.map((_,k)=>{const f=feel(k,0);return f.r-f.t-(S.pats[S.cur].s[k][0]?.o||0)}));aT=ctx.currentTime+.08+early*sd();
  $('play').innerHTML='<svg viewBox="0 0 24 24"><path d="M5 5h14v14H5z"/></svg>';$('play').setAttribute('aria-label','Stop');tick();
}
function stop(){playing=false;flash=[];const t=ctx.currentTime;for(let k=0;k<8;k++){eng.ch[k].voices.forEach(v=>v.t=Math.min(v.t,t-1));eng.kill(k,t)}
  $('play').innerHTML='<svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg>';$('play').setAttribute('aria-label','Play');marks(-1)}
const pos=()=>aS+(ctx.currentTime-(ctx.outputLatency||0)-aT)/sd();
function setBpm(b){b=clamp(Math.round(b)||96,50,200);if(playing){const n=ctx.currentTime;aS+=(n-aT)/sd();aT=n}S.bpm=b;$('bpm').value=b;if(eng)eng.sync(S);save()}
function pickPat(i){S.cur=i;ui.bar=0;ui.sel=-1;if(playing){const m=ahead();segs=segs.filter(s=>s.from<m||s.from===0);const last=segAt(m);if(last.pat!==i)segs.push({from:Math.ceil(m/16)*16,pat:i})}save();draw()}
let hearN=0;
const hear=async(k,x)=>{if(!playing){audio();const n=++hearN;if(filesFor(k,S.tracks[k].patch.p).some(f=>!bank[f]?.b)){await prep(k);if(n!==hearN||playing)return}eng.fire(S,k,x||(k<6?{v:.85}:{v:.8,n:ui.last[k],l:2}),ctx.currentTime+.02,{v:1,l:1},sd())}};
