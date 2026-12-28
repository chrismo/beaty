// Drawing the screen, and what each button does.
function pads(){const p=pat(),k=ui.k;document.querySelectorAll('.pad').forEach((b,i)=>{const x=p.s[k][cell(i)];b.innerHTML=x?`<i style="--v:${x.v}"></i>${k>5?`<b>${nn(k,x.n[0])}${x.n.length>1?'+'+(x.n.length-1):''}</b>`:''}`:'';b.classList.toggle('sel',k>5&&ui.sel===cell(i));b.setAttribute('aria-pressed',!!x);b.setAttribute('aria-label','Step '+(i+1)+(x?', velocity '+pct(x.v):', off'))})}
function chips(){$('trk').innerHTML=TR.map(([n],k)=>`<button data-t="${k}" aria-pressed="${k===ui.k}" class="${heard(k)?'':'mute'}">${n}</button>`).join('');
  $('pats').innerHTML=['A','B','C','D'].map((n,i)=>`<button data-p="${i}" aria-pressed="${i===S.cur}" aria-label="Pattern ${n}" class="grow">${n}</button>`).join('')}
function draw(){for(const k in reg)delete reg[k];const y=$('panel').scrollTop;ui.bar=Math.min(ui.bar,pat().bars-1);chips();$('panel').innerHTML=PANEL[ui.tab]();if(ui.tab==='Steps')pads();if(ui.tab==='Groove')graph();$('panel').scrollTop=y;
  $('tabs').innerHTML=Object.keys(PANEL).map(t=>`<button role="tab" data-tab="${t}" aria-selected="${t===ui.tab}">${t}</button>`).join('');$('bpm').value=S.bpm;$('name').textContent=S.name;hist()}
function loadPatch(v){const i=v.indexOf('|'),cat=v.slice(0,i),n=v.slice(i+1),src=cat==='user'?userP[n]?.p:PRE[cat]?.[n];if(!src)return;edit();S.tracks[ui.k].patch={name:n,cat,p:full(PSPEC(ui.k),src)};save();draw();hear(ui.k)}

const ACT={
bar(b){ui.bar=+b;ui.sel=-1},
longer(){edit();const p=pat(),n=p.bars*16;p.s.forEach(r=>{for(let i=0;i<n;i++)r[n+i]=copy(r[i])});p.bars*=2;say(p.bars+' bars, copied from the first '+p.bars/2)},
shorter(){edit();pat().bars/=2;ui.sel=-1},
shift(d){edit();const r=pat().s[ui.k],n=pat().bars*16,a=r.slice(0,n);a.forEach((x,i)=>r[(i+ +d+n)%n]=x);ui.sel=-1},
clear(){edit();pat().s[ui.k].fill(null);ui.sel=-1},
copy(){ui.clip=copy(pat());say('Pattern copied. Pick another letter, then Paste.')},
paste(){edit();S.pats[S.cur]=copy(ui.clip);ui.sel=-1},
oct(d){ui.oct=clamp(ui.oct+ +d,-1,2)},
chord(m){ui.chord=m},
note(d){d=+d;const k=ui.k,x=ui.sel>=0?pat().s[k][ui.sel]:null,cr=S.scale==='Chromatic';let n;
  if(k===6)n=[d];else if(ui.chord==='Triad')n=cr?[d,d+3,d+7]:[d,d+2,d+4];else if(ui.chord==='Seventh')n=cr?[d,d+3,d+7,d+10]:[d,d+2,d+4,d+6];
  else{const c=x?x.n:[];n=c.includes(d)?c.filter(q=>q!==d):[...c,d].slice(-5);n.sort((a,b)=>a-b);if(!n.length)n=[d]}
  if(x){edit();x.n=n}ui.last[k]=n.slice();hear(k,{v:x?.v||.8,n,l:2})},
g(i){ui.g=+i;ui.gs=-1},
greset(){edit();const g=S.grooves[ui.g],n=g.cus?.n;if(g.cus?.u&&Object.hasOwn(userG,n))g.cus={n,u:1,...fixT(userG[n])};else delete g.cus},
saveg(){const n=$('gname').value.trim(),g=S.grooves[ui.g];if(!n){say('Type a name first');return true}const t=fixT(tplOf(g));edit();userG[n]=t;g.cus={n,u:1,...copy(t)};say(LS.set('grooves',userG)?'Saved '+n:'This browser is blocking storage, so it lasts until you close the page')},
delg(){const n=S.grooves[ui.g].cus.n;delete userG[n];LS.set('grooves',userG);say('Deleted '+n+' from My templates')},
straight(){ui.straight=!ui.straight},
prev(){step(-1)},next(){step(1)},hear(){audio();const k=ui.k;prep(k).then(()=>eng.fire(S,k,k<6?{v:.9}:{v:.8,n:ui.last[k],l:3},ctx.currentTime+.01,{v:1,l:1},sd()));return true},
savep(){const n=$('pname').value.trim();if(!n){say('Type a name first');return true}userP[n]={kind:kind(ui.k),p:copy(S.tracks[ui.k].patch.p)};edit();S.tracks[ui.k].patch.name=n;S.tracks[ui.k].patch.cat='user';say(LS.set('patches',userP)?'Saved '+n:'This browser is blocking storage, so it lasts until you close the page')},
delp(){const n=S.tracks[ui.k].patch.name;delete userP[n];LS.set('patches',userP);say('Deleted '+n+' from My patches')},
mute(k){edit();S.tracks[k].mute=!S.tracks[k].mute},solo(k){edit();S.tracks[k].solo=!S.tracks[k].solo}};
function step(d){const o=[...$('patch').options].filter(x=>x.value),i=$('patch').selectedIndex-($('patch').options.length-o.length);loadPatch(o[(i+d+o.length)%o.length].value)}
$('panel').addEventListener('click',e=>{const gs=e.target.closest('[data-gs]');if(gs){if(e.detail===0){const i=+gs.dataset.gs;ui.gs=ui.gs===i?-1:i;draw();document.querySelector(`[data-gs="${i}"]`).focus({preventScroll:true})}return}const b=e.target.closest('[data-a]');if(b){const[a,v]=b.dataset.a.split(/:(.*)/s);if(!ACT[a](v)){draw();if(a!=='hear')document.querySelector(`[data-a="${CSS.escape(b.dataset.a)}"]`)?.focus({preventScroll:true})}return}
  const p=e.target.closest('.pad');if(p&&e.detail===0&&e.pointerType!=='touch'&&!drag)tapPad(+p.dataset.s)});
