// Fetches recorded sounds the first time a patch needs them.
/* ---------- recorded sounds: fetched the first time a patch needs them ---------- */
const bank={},rr={};let failAt=0;
const drumFiles=i=>{const x=DR[i-1];if(!x)return{h:[],s:[]};const f=(t,n)=>Array.from({length:n},(_,j)=>`samples/drums/${x[0]}-${t}${j+1}.mp3`);return{h:f('h',x[3]),s:f('s',x[4])}};
const toneFiles=i=>(TN[i-1]?.[2]||[]).map(m=>[m,`samples/tones/${TN[i-1][0]}-${Math.round(m)}.mp3`]);
const filesFor=(k,p)=>{if(!p.smp||!p.sl)return[];if(k>5)return toneFiles(p.smp).map(x=>x[1]);const f=drumFiles(p.smp);return[...f.h,...f.s]};
let offc;
function fetchSound(f){
  if(bank[f])return bank[f].wait;
  const e=bank[f]={};
  return e.wait=(async()=>{try{
    const r=await fetch(f);if(!r.ok)throw 0;
    offc=offc||new(self.OfflineAudioContext||self.webkitOfflineAudioContext)(1,1,44100);
    const b=await offc.decodeAudioData(await r.arrayBuffer()),a=b.getChannelData(0);let m=0,i=0;for(const v of a)m=Math.max(m,Math.abs(v));while(i<a.length&&Math.abs(a[i])<m*.03)i++;
    // MP3 padding differs between browsers, so play from the real onset or the timing would drift
    e.on=Math.max(0,i/b.sampleRate-.001);e.b=b;
  }catch{setTimeout(()=>delete bank[f],8000);if(Date.now()-failAt>8000)say(location.protocol==='file:'?'Samples need the page to be hosted, not opened as a file':'Some samples did not load. Check your connection.');failAt=Date.now()}})();
}
const prep=k=>Promise.all((k===undefined?S.tracks.map((_,i)=>i):[k]).flatMap(i=>filesFor(i,S.tracks[i].patch.p)).filter(f=>!bank[f]?.b).map(fetchSound));
