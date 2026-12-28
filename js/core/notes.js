// Notes, scales and chords.
// A stored note is one of two things:
//   a whole number, a step of the scale (0 is the root, 2 the third). It follows the scale when that changes.
//   n + .5, held at n semitones above the root. It follows the key, but keeps its pitch when the scale changes.
// Notes outside the scale, and chords of a chosen type, are held.
const held=d=>d%1!==0;
const semi=(d,st=S)=>{if(held(d))return d-.5;const sc=SCALES[st.scale],o=Math.floor(d/sc.length);return 12*o+sc[d-o*sc.length]};
const midi=(k,d,st=S)=>(k===6?36:60)+st.root-(st.root>6?12:0)+semi(d,st);
// the scale step at s semitones above the root, or -1 if the scale skips it
const inScale=s=>SCALES[S.scale].indexOf(((s%12)+12)%12);
const noteAt=s=>{const i=inScale(s);return i<0?s+.5:Math.floor(s/12)*SCALES[S.scale].length+i};
// height on the timeline, in scale steps: outside notes sit between their neighbours
const rung=d=>{if(!held(d))return d;const s=semi(d);let a=s,b=s;while(inScale(a)<0)a--;while(inScale(b)<0)b++;const p=noteAt(a);return a===b?p:p+(s-a)/(b-a)};
const byPitch=(a,b)=>semi(a)-semi(b);
const fixNote=(n,scale)=>{n=Number.isFinite(+n)&&n!==null?+n:0;if(Math.abs(n%1)===.5)return clamp(n-.5,-24,64)+.5;const L=SCALES[scale].length;return Math.round(clamp(n,Math.min(-14,-2*L),Math.max(28,5*L+3)))};

const CHORDS={'Major':[0,4,7],'Minor':[0,3,7],'Diminished':[0,3,6],'Augmented':[0,4,8],'Sus 2':[0,2,7],'Sus 4':[0,5,7],'Fifth':[0,7],'Major 6':[0,4,7,9],'Minor 6':[0,3,7,9],'Dominant 7':[0,4,7,10],'Major 7':[0,4,7,11],'Minor 7':[0,3,7,10],'Minor major 7':[0,3,7,11],'Half-diminished 7':[0,3,6,10],'Diminished 7':[0,3,6,9],'7 sus 4':[0,5,7,10],'Add 9':[0,4,7,14],'Dominant 9':[0,4,7,10,14],'7 sharp 9':[0,4,7,10,15],'Major 9':[0,4,7,11,14],'Minor 9':[0,3,7,10,14]};
const SYM={'Major':'','Minor':'m','Diminished':'dim','Augmented':'aug','Sus 2':'sus2','Sus 4':'sus4','Fifth':'5','Major 6':'6','Minor 6':'m6','Dominant 7':'7','Major 7':'maj7','Minor 7':'m7','Minor major 7':'m(maj7)','Half-diminished 7':'m7b5','Diminished 7':'dim7','7 sus 4':'7sus4','Add 9':'add9','Dominant 9':'9','7 sharp 9':'7#9','Major 9':'maj9','Minor 9':'m9'};
// Name the chord these notes make. The lowest note is tried as the root first, then the others, as inversions.
function chordOf(k,n){
  const a=n.map(d=>semi(d)).sort((x,y)=>x-y),pcs=(l,r)=>[...new Set(l.map(x=>((x-r)%12+12)%12))].sort((x,y)=>x-y).join(),nm=s=>NAMES[midi(k,s+.5)%12];
  if(new Set(a).size===1)return{root:a[0],name:nm(a[0])};
  for(const r of a)for(const t in CHORDS)if(pcs(a,r)===pcs(CHORDS[t],0))return{root:r,name:nm(r)+SYM[t]+((r-a[0])%12?'/'+nm(a[0]):'')};
  return{root:a[0],name:a.length+' notes'};
}
// Build a chord on a note. type is Triad, Seventh or a name from CHORDS.
function chordOn(d,type){
  const s=semi(d);d=noteAt(s);const hold=a=>a.map(x=>s+x+.5);
  if(CHORDS[type])return hold(CHORDS[type]);
  const four=type==='Seventh';
  if(!held(d))return(four?[0,2,4,6]:[0,2,4]).map(x=>d+x);
  // the root is outside the scale: use the kind of triad with the most scale notes in it
  const fits=a=>a.filter(x=>inScale(s+x)>=0).length,t=['Major','Minor','Diminished'].map(n=>CHORDS[n]).sort((a,b)=>fits(b)-fits(a))[0];
  if(!four)return hold(t);
  const top=t[1]===4?[10,11]:t[2]===7?[10]:[9,10];return hold([...t,top.find(x=>inScale(s+x)>=0)??top[0]]);
}
// Change the scale. Scale notes move to the new one, held notes stay put.
function setScale(name){
  const old=copy(S),was=SCALES[old.scale].length;S.scale=name;
  if(was!==SCALES[name].length){
    const near=m=>{let b=0;for(let d=-24;d<=48;d++)if(Math.abs(semi(d)-m)<Math.abs(semi(b)-m))b=d;return b};
    // every Chromatic note was picked by pitch, so those keep it exactly
    const move=d=>held(d)?d:old.scale==='Chromatic'?noteAt(semi(d,old)):near(semi(d,old));
    for(const p of S.pats)for(const k of[6,7])for(const x of p.s[k])if(x)x.n=x.n.map(move)}
  for(const p of S.pats)for(const k of[6,7])for(const x of p.s[k])if(x)x.n=x.n.filter((d,i)=>x.n.findIndex(q=>semi(q)===semi(d))===i).sort(byPitch);
}
