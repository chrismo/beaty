// The piano for Bass and Keys: all twelve notes, five octaves, swipe sideways for more.
const KEYW=46, BLACK=[1,3,6,8,10], isBlack=m=>BLACK.includes(((m%12)+12)%12);
const kb={x:null,k:-1,at:-1,to:0,t:0,first:0}; // at: how far it is scrolled, in white keys
// The chord buttons say what the notes are, and what the next key you tap will make.
//   Note: keys add and remove single notes. Triad and Seventh: chords from the scale. Or a name from CHORDS.
const sameNotes=(a,b)=>a.map(d=>semi(d)).sort().join()===b.map(d=>semi(d)).sort().join();
function chordMode(n){
  // Chromatic has no scale to build chords from, so there you choose the type
  const plain=S.scale==='Chromatic',low=[...n].sort(byPitch)[0],is=m=>sameNotes(n,chordOn(low,m));
  if(ui.chord!=='Note'&&!(plain&&!CHORDS[ui.chord])&&is(ui.chord))return;
  if(ui.chord!=='Note')ui.chord=n.length<2?'Note':[...(plain?[]:['Triad','Seventh']),...Object.keys(CHORDS)].find(is)||'Note';
}
// Choosing a chord changes the notes you are looking at, keeping their root.
function setChord(m){const[k,x]=kb.now,c=x?x.n:ui.last[k];ui.chord=m;if(m==='Note')return;
  const n=chordOn(chordOf(k,c).root+.5,m);if(!sameNotes(n,c)){if(x){edit();x.n=n}ui.last[k]=n.slice()}hear(k,{v:x?.v||.8,n,l:2})}
function keyboard(k,x){
  if(k===7)chordMode(x?x.n:ui.last[k]);
  const base=midi(k,.5),on=(x?x.n:ui.last[k]).map(d=>semi(d));let a=-12,b=48,h='',w=0;
  if(isBlack(base+a))a--;if(isBlack(base+b))b++;kb.first=a;kb.now=[k,x,Math.min(...on)];
  for(let s=a;s<=b;s++){const m=base+s,bl=isBlack(m),i=inScale(s),name=NAMES[m%12];
    h+=btn('note:'+noteAt(s),`<span>${name}</span>`,on.includes(s),`style="--x:${w}" class="${bl?'b':'w'}${i<0?' out':''}${i===0?' root':''}" aria-label="${name}${Math.floor(m/12)-1}${i<0?', outside the scale':i?'':', root'}"`);if(!bl)w++}
  const type=Object.hasOwn(CHORDS,ui.chord),name=k===7&&chordOf(k,x?x.n:ui.last[k]).name;
  return`<div class="row kr">${btn('oct:-1',k===7?'‹':'Oct −',undefined,`${k===7?'class="arr" ':''}aria-label="Octave down"`)}${btn('oct:1',k===7?'›':'Oct +',undefined,`${k===7?'class="arr" ':''}aria-label="Octave up"`)}${k===7?[['Note','Notes'],...(S.scale==='Chromatic'?[]:[['Triad','Triad'],['Seventh','7th']])].map(([m,l])=>btn('chord:'+m,l,ui.chord===m)).join('')+`<select id="ctype" aria-label="Chord type, now ${name}"${type?' class="on"':''}><option value="" selected hidden>${name}</option>${Object.keys(CHORDS).map(n=>`<option value="${n}">${n}${SYM[n]?` (${SYM[n]})`:''}</option>`).join('')}</select>`:''}</div>
  <div id="kb" role="group" aria-label="Notes"><div style="width:${w*KEYW}px;--w:${KEYW}px">${h}</div></div>`;
}
// Call once the keyboard is on the page. A different step brings its lowest note into view.
function placeKeys(){const e=$('kb');if(!e)return;const[k,x,low]=kb.now,base=midi(k,.5),view=e.clientWidth/KEYW;
  if(kb.at<0||x!==kb.x||k!==kb.k){let i=-1;for(let s=kb.first;s<=low;s++)if(!isBlack(base+s))i++;if(kb.at<0||i<kb.at-.3||i>kb.at+view-1)kb.at=Math.max(0,Math.floor(i/7)*7-.15);kb.x=x;kb.k=k}
  e.scrollLeft=kb.at*KEYW}
$('panel').addEventListener('scroll',e=>{if(e.target.id==='kb')kb.at=e.target.scrollLeft/KEYW},{passive:true,capture:true});
$('panel').addEventListener('change',e=>{if(e.target.id==='ctype'&&e.target.value){setChord(e.target.value);draw();if(!document.documentElement.hasAttribute('data-touch'))$('ctype').focus({preventScroll:true})}});
function moveKeys(d){const e=$('kb'),n=performance.now(),max=e.scrollWidth-e.clientWidth,from=n-kb.t<500?kb.to:e.scrollLeft;kb.t=n;kb.to=clamp(from+d*7*KEYW,0,max);e.scrollTo({left:kb.to,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
