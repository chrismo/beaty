// What each level offers, and the panels that slide up for everything else.
// The panels are built from the same parts as the classic screens. One opened from a track only
// changes that track. What every track shares is opened from the top level.
const PAN=N('Pan',-1,1,0,v=>Math.abs(v)<.03?'Center':pct(Math.abs(v))+(v<0?' left':' right'));
const arrows=(a,b,mid,off='')=>btn(a,'‹',undefined,off+`aria-label="Previous"`)+mid+btn(b,'›',undefined,off+`aria-label="Next"`);
const shifts=()=>btn('shift:-1','←',undefined,'class="arr" aria-label="Shift left"')+btn('shift:1','→',undefined,'class="arr" aria-label="Shift right"')+btn('clear','Clear');
const LEV=[null,
()=>{const k=ui.k,T=S.tracks[k],p=T.patch.p;return[arrows('prev','next',patchSel()),
  (k>5?pic('p1',PIC.filt(p))+pic('p2',PIC.env(p)):pic('p1',p.smp&&p.sl&&p.body<.1?PIC.smp(p):PIC.drum(p)))+
  `<div class="row">${shifts()}${btn('mute:'+k,'Mute',T.mute)}${btn('solo:'+k,'Solo',T.solo)}</div>
  <div class="ctl two">${ctl('t-vol',N('Volume',0,1,DVOL[k]),T,'vol')}${ctl('t-pan',PAN,T,'pan')}</div>
  <div class="row">${btn('sheet:sound','All sound')}${btn('sheet:fx','Effects')}${btn('sheet:feel','Groove feel')}</div>`]},
()=>{const b=pat().bars;return[arrows('bar:-1','bar:1',`<b>${b>1?`Bar ${ui.bar+1} of ${b}`:'Bar 1'}</b>`,b<2?'disabled ':''),
  `<div class="row">${shifts()}${btn('copy','Copy')}${btn('paste','Paste',undefined,ui.clipBar?'':'disabled')}</div>${btn('lv:3','Open step '+(ui.st+1))}
  <p>Tap a step to switch it, drag up or down for volume, or drag across to paint. Hold one to open it.</p>`]},
()=>{const z=note(),k=ui.k;let h='';if(z){h=pic('p3',PIC.step());
  if(tonal(k))h+=keyboard(k,z)+`<div class="ctl one">${ctl('n-l',{l:'Note length',min:1,max:16,int:1,d:1,f:v=>v+(v===1?' step':' steps')},z,'l')}</div>`;
  h+=`<div class="row">${btn('hearstep','Hear')}${btn('toggle','Remove')}</div><p>Drag the bar: up for louder, sideways to play early or late.${feel(k,at()).t?' The faint bar is where the track’s groove moves it.':''}</p>`}
  else h=btn('toggle',tonal(k)?'Add a note':'Add a hit')+'<p>Nothing on this step yet. Slide along the row above to pick another.</p>';
  return[arrows('st:-1','st:1',`<b>Step ${ui.st+1}</b>`),h]}];

let shown='';
function panel(){const F=$('focus');for(const k in reg)if(/^[tn]-/.test(k))delete reg[k];
  if(!ui.lv){F.innerHTML='';shown='';return}const s=F.querySelector('.pn')?.scrollTop||0,[a,b]=LEV[ui.lv](),key=[ui.lv,ui.k,ui.bar].join();
  F.style.top=ui.k*STRIP+'px';F.style.height=H-7*STRIP+'px';F.innerHTML=`<div class="fh">${a}</div><div style="flex:none;height:${cellH()+4}px"></div><div class="pn">${b}</div>`;
  F.classList.remove('enter');if(key!==shown){void F.offsetWidth;F.classList.add('enter')}else F.querySelector('.pn').scrollTop=s;shown=key;for(const id of['p1','p2','p3'])paint(id);placeKeys();
  if(ui.lv===1&&S.tracks[ui.k].patch.p.smp){const k=ui.k;prep(k).then(()=>{if(ui.lv===1&&ui.k===k)paint('p1')})}}
function dock(){$('dock').className=ui.lv?'off':'';$('dock').inert=!!ui.lv;$('pats').innerHTML=['A','B','C','D'].map((n,i)=>btn('pat:'+i,n,i===S.cur,`aria-label="Pattern ${n}"`)).join('')+btn('sheet:pattern',pat().bars+(pat().bars>1?' bars':' bar'));
  $('mixb').setAttribute('aria-pressed',ui.mix);$('hint').innerHTML=ui.mix?`<div class="row"><div class="ctl one grow">${ctl('x-vol',XP.vol,S.fx,'vol')}</div>${btn('sheet:shared','Shared effects')}</div>`:'<p>Tap a track to dive in, or spread two fingers on it. Pinch to come back out.</p>'}
function crumbs(){$('crumbs').innerHTML=['All',TR[ui.k][0],'Bar '+(ui.bar+1),ui.st+1].slice(0,ui.lv+1).map((n,i)=>(i?'<i>›</i>':'')+`<button data-lv="${i}"${i===3?` aria-label="Step ${n}"`:''}${i===ui.lv?' aria-current="page"':''}>${!ui.lv?esc(S.name):n}</button>`).join('');$('crumbs').scrollLeft=ui.lv?999:0}
function draw(){for(const k in reg)delete reg[k];if(!W)measure();if(!NAVY)tint();ui.bar=Math.min(ui.bar,pat().bars-1);$('bpm').value=S.bpm;dock();crumbs();panel();fill();relayout(!booted);booted=true;hist()}

/* ---------- panels that slide up ---------- */
const SHEET={
sound:()=>[TR[ui.k][0]+' sound',PANEL.Sound()],
fx:()=>[TR[ui.k][0]+' effects',trackFx()+'<p>The delay, reverb and chorus themselves are shared by every track. Set them at the top level, under Mix.</p>'],
shared:()=>['Shared effects',sharedFx(['glue','md'])],
feel(){const k=ui.k,g=S.tracks[k].g,n=TR[k][0];if(g>=0&&g!==ui.g){ui.g=g;ui.gs=-1}
  return[n+' groove',`<div class="row even" role="group" aria-label="Groove for ${n}">${[-1,0,1,2,3].map(v=>btn('tg:'+v,v<0?'Off':v+1,v===g,v<0?'':`aria-label="Groove ${v+1}"`)).join('')}</div>`+(g<0?`<p>${n} isn’t following a groove. Pick one to give it some feel.</p>`:`<p id="gused">${usedBy()}</p>`+grooveEdit(false)+grooveMore())]},
grooves:()=>['Grooves',grooveWho()+'<h2>Shape a groove</h2>'+grooveTabs()+`<p id="gused">${usedBy()}</p>`+grooveEdit()+grooveMore()],
kit:()=>['Kits','<p>Changes all six drum tracks at once. Try them while the beat is playing.</p><div class="list" style="margin-top:10px">'+Object.keys(KITS).map(n=>btn('kit:'+n,n,KITS[n].every((q,k)=>S.tracks[k].patch.name===q))).join('')+'</div>'],
pattern:()=>['Pattern '+'ABCD'[S.cur],`<h2>Length</h2><div class="row even">${[1,2,4].map(b=>btn('bars:'+b,b+(b>1?' bars':' bar'),pat().bars===b)).join('')}</div><p style="margin-top:6px">Going longer repeats what you have.</p><h2>Reuse it</h2><div class="row even">${btn('pcopy','Copy pattern')}${btn('ppaste','Paste',undefined,ui.clip?'':'disabled')}</div>`]};
// who else hears a change to the groove being edited
function usedBy(){const all=ui.sheet==='grooves',a=TR.map(t=>t[0]).filter((n,k)=>S.tracks[k].g===ui.g&&(all||k!==ui.k)),l=a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0];
  return all?(l?'Used by '+l+'.':'No track uses this one yet.'):l?`Also used by ${l}, so changes here affect ${a.length>1?'them':'it'} too.`:`Only ${TR[ui.k][0]} uses this one.`}
function fill(){if(!ui.sheet)return;const[t,h]=SHEET[ui.sheet](),y=$('sb').scrollTop;$('st').textContent=t;$('sb').innerHTML=h;graph();$('sb').scrollTop=y}
let shut;
function sheet(n){clearTimeout(shut);ui.sheet=n;$('panel').classList.toggle('open',!!n);if(n){if(n==='feel'||n==='grooves')ui.gs=-1;$('sb').innerHTML='';draw();$('sb').scrollTop=0;$('sheet').querySelector('button').focus({preventScroll:true})}
  else{draw();shut=setTimeout(()=>$('sb').innerHTML='',300)}}
$('scrim').onclick=()=>sheet(null);
// the parked panels sit below the edge, and a browser may scroll the page to reach them
$('panel').addEventListener('scroll',e=>{if(e.target===$('panel'))$('panel').scrollTop=0});

/* ---------- actions that differ from the classic layout: they work on the level you are at ---------- */
const part=()=>ui.lv===2?[ui.bar*16,16]:[0,pat().bars*16], where=()=>TR[ui.k][0]+(ui.lv===2?', bar '+(ui.bar+1)+',':pat().bars>1?', all bars,':'');
const classicNote=ACT.note;
Object.assign(ACT,{pcopy:ACT.copy,ppaste:ACT.paste,
lv(i){go(+i);return true},mix(){ui.mix=!ui.mix},pat(i){pickPat(+i);return true},sheet(n){sheet(n||null);return true},kit(n){loadKit(n)},tg(v){edit();S.tracks[ui.k].g=+v},
shift(d){edit();const r=row(),[f,n]=part(),a=r.slice(f,f+n);a.forEach((x,i)=>r[f+(i+ +d+n)%n]=x);say(where()+' shifted '+(d>0?'right':'left'))},
clear(){edit();const[f,n]=part();row().fill(null,f,f+n);say(where()+' cleared')},
bar(d){const b=pat().bars;ui.bar=(ui.bar+ +d+b)%b},st(d){const n=pat().bars*16,i=(at()+ +d+n)%n;ui.bar=i>>4;ui.st=i%16},
copy(){ui.clipBar={t:tonal(ui.k),a:copy(row().slice(ui.bar*16,ui.bar*16+16))};say('Bar copied. Paste it into any bar or track.')},
paste(){edit();const c=ui.clipBar;copy(c.a).forEach((x,i)=>row()[ui.bar*16+i]=x&&(c.t===tonal(ui.k)?x:{...newNote(ui.k),v:x.v}))},
hearstep(){hear(ui.k,note())},toggle(){edit();row()[at()]=note()?null:newNote(ui.k);if(note())hear(ui.k,note())},
note(d){ui.sel=at();classicNote(d);ui.sel=-1},
bars(b){edit();b=+b;const p=pat(),n=p.bars*16;if(b*16>n)p.s.forEach(r=>{for(let i=n;i<b*16;i++)r[i]=copy(r[i%n])});p.bars=b}});
$('crumbs').onclick=e=>{const b=e.target.closest('[data-lv]');if(b&&ui.lv)go(+b.dataset.lv)};
document.addEventListener('change',e=>{if(e.target.id==='n-l')hear(ui.k,note());if($('gused'))$('gused').textContent=usedBy();dirty=1});
document.addEventListener('input',()=>dirty=1);
addEventListener('keydown',e=>{const K=e.key;if($('dlg').open)return;if(K==='Escape')return ui.sheet?sheet(null):back();if(e.target!==cv)return;
  if(K==='Enter'){if(ui.lv<3)go(ui.lv+1)}else if(K==='ArrowUp'||K==='ArrowDown'){e.preventDefault();go(ui.lv,{k:(ui.k+(K==='ArrowDown'?1:7))%8})}
  else if((K==='ArrowLeft'||K==='ArrowRight')&&ui.lv>1){e.preventDefault();ACT[ui.lv===2?'bar':'st'](K==='ArrowRight'?1:-1);draw()}});
