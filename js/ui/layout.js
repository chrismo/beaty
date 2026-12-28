// Draws the classic five-tab layout.
function pads(){const p=pat(),k=ui.k;document.querySelectorAll('.pad').forEach((b,i)=>{const x=p.s[k][cell(i)];b.innerHTML=x?`<i style="--v:${x.v}"></i>${k>5?`<b>${nn(k,x.n[0])}${x.n.length>1?'+'+(x.n.length-1):''}</b>`:''}`:'';b.classList.toggle('sel',k>5&&ui.sel===cell(i));b.setAttribute('aria-pressed',!!x);b.setAttribute('aria-label','Step '+(i+1)+(x?', velocity '+pct(x.v):', off'))})}
function chips(){$('trk').innerHTML=TR.map(([n],k)=>`<button data-t="${k}" aria-pressed="${k===ui.k}" class="${heard(k)?'':'mute'}">${n}</button>`).join('');
  $('pats').innerHTML=['A','B','C','D'].map((n,i)=>`<button data-p="${i}" aria-pressed="${i===S.cur}" aria-label="Pattern ${n}" class="grow">${n}</button>`).join('')}
function draw(){for(const k in reg)delete reg[k];const y=$('panel').scrollTop;ui.bar=Math.min(ui.bar,pat().bars-1);chips();$('panel').innerHTML=PANEL[ui.tab]();if(ui.tab==='Steps')pads();if(ui.tab==='Groove')graph();$('panel').scrollTop=y;
  $('tabs').innerHTML=Object.keys(PANEL).map(t=>`<button role="tab" data-tab="${t}" aria-selected="${t===ui.tab}">${t}</button>`).join('');$('bpm').value=S.bpm;$('name').textContent=S.name;hist()}
