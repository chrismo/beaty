// The five tabs: Steps, Groove, Sound, Effects and Mix.
const btn=(act,label,on,x='')=>`<button data-a="${act}"${on===undefined?'':` aria-pressed="${!!on}"`} ${x}>${label}</button>`;
const pat=()=>S.pats[S.cur], cell=i=>ui.bar*16+i, nn=(k,d)=>NAMES[midi(k,d)%12];
const ownP=k=>Object.keys(userP).filter(n=>(userP[n].kind==='drum')===(k<6));
function patchSel(){const k=ui.k,t=S.tracks[k],c=TR[k][1],own=ownP(k),o=(v,n)=>`<option value="${esc(v)}"${n===t.patch.name?' selected':''}>${esc(n)}</option>`;
  const cats=k<6?[c,...TR.slice(0,6).map(x=>x[1]).filter(x=>x!==c)]:[c,k===6?'keys':'bass'],lab={kick:'Kicks',snare:'Snares',clap:'Claps',hat:'Hats',open:'Open hats',perc:'Percussion',bass:'Basses',keys:'Keys and leads'};
  const known=[...own,...cats.flatMap(x=>Object.keys(PRE[x]))].includes(t.patch.name);
  // category is part of the value because drum slots share names such as Dusty
  let done=false;const opt=(cat,n)=>{const s=n===t.patch.name&&!done&&(!t.patch.cat||t.patch.cat===cat);if(s)done=true;return`<option value="${esc(cat+'|'+n)}"${s?' selected':''}>${esc(n)}</option>`};
  return`<select id="patch" class="grow" aria-label="Patch">${known?'':o('',t.patch.name)}${own.length?`<optgroup label="My patches">${own.map(n=>opt('user',n)).join('')}</optgroup>`:''}${cats.map(x=>[0,1].map(z=>`<optgroup label="${z?'Sampled '+lab[x].toLowerCase():lab[x]}">${Object.keys(PRE[x]).filter(n=>!!PRE[x][n].smp==!!z).map(n=>opt(x,n)).join('')}</optgroup>`).join('')).join('')}</select>`}
const PANEL={
Steps(){const k=ui.k,p=pat(),x=ui.sel>=0?p.s[k][ui.sel]:null;
  let h=`<div class="row wrap">${[...Array(p.bars)].map((_,b)=>btn('bar:'+b,p.bars>1?'Bar '+(b+1):'1 bar',b===ui.bar)).join('')}<span class="grow"></span>${p.bars<4?btn('longer','Longer'):''}${p.bars>1?btn('shorter','Shorter'):''}</div>
  <div class="pads st">${[...Array(16)].map((_,i)=>`<button class="pad" data-s="${i}"></button>`).join('')}</div>`;
  if(k>5){const n=SCALES[S.scale].length,row=Math.min(8,n+1),base=ui.oct*n,c=x?x.n:ui.last[k];
    h+=`<div class="row fit">${btn('oct:-1','Oct −',undefined,ui.oct<=-1?'disabled':'')}${btn('oct:1','Oct +',undefined,ui.oct>=2?'disabled':'')}${k===7?['Note','Triad','Seventh'].map(m=>btn('chord:'+m,m==='Seventh'?'7th':m,ui.chord===m)).join(''):''}</div>
    <div class="pads keys">${[...Array(16)].map((_,i)=>{const d=base+(i<8?i+8:i-8);return btn('note:'+d,nn(k,d),c.includes(d),((d%n)+n)%n===0?'class="root"':'')}).join('')}</div>`;
    h+=x?`<div class="ctl">${ctl('len',{l:'Note length',min:1,max:16,int:1,d:1,f:v=>v+(v===1?' step':' steps')},x,'l')}${ctl('vel',N('Velocity',.05,1,.8),x,'v',()=>pads())}</div>`:'<p>Tap a step to add a note, then pick its pitch here. Tap it again to remove it.</p>'}
  else h+='<p>Tap a step to switch it. Drag up or down for velocity, sideways to paint.</p>';
  return h+`<div class="row wrap">${btn('shift:-1','Shift left')}${btn('shift:1','Shift right')}${btn('clear','Clear track')}${btn('copy','Copy pattern')}${btn('paste','Paste',undefined,ui.clip?'':'disabled')}</div>`},
Groove(){const g=S.grooves[ui.g],i=ui.gs,mine=g.cus?.u&&Object.hasOwn(userG,g.cus.n);
  // step sliders write through ownT, so a built-in preset is copied before its first change
  const at=k=>({get v(){return tplOf(g)[k][i]},set v(x){ownT(g)[k][i]=x}});
  return`<div class="row">${[0,1,2,3].map(i=>btn('g:'+i,'Groove '+(i+1),i===ui.g,'style="flex:1;padding:0"')).join('')}</div>
  <div class="row"><select id="tpl" class="grow" aria-label="Groove template">${tplOpts(g)}</select>${btn('straight','Hear straight',ui.straight)}</div>
  <div id="gg" style="height:${innerWidth<760?152:104}px"><svg aria-hidden="true"></svg><div>${[...Array(16)].map((_,n)=>`<button data-gs="${n}" aria-pressed="${n===i}" style="background:none"></button>`).join('')}</div></div>
  <div class="row" style="min-height:44px"><p id="ginfo" class="grow"></p><button id="greset" data-a="greset"${g.cus?.e?'':' hidden'}>Reset</button></div>
  ${i<0?'':`<div class="ctl">${Object.keys(TP).map(k=>ctl('gs-'+k,{...TP[k],l:'Step '+(i+1)+' '+TP[k].l.toLowerCase()},at(k),'v',graph)).join('')}</div>`}
  <div class="ctl big">${ctls('g-',GP,g,['amt','sh','sl'],graph)}</div>
  <h2>Which groove each track follows</h2><div class="asg">${TR.map(([n],k)=>`<label for="asg${k}">${n}<select id="asg${k}">${[-1,0,1,2,3].map(v=>`<option value="${v}"${S.tracks[k].g===v?' selected':''}>${v<0?'Off':v+1}</option>`).join('')}</select></label>`).join('')}</div>
  <h2>How groove ${ui.g+1} acts</h2><div class="ctl">${ctls('g-',GP,g,['tm','ve','le','rn'],graph)}</div>
  <h2>Keep this template</h2><div class="row"><input id="gname" class="in grow" maxlength="30" placeholder="Template name" aria-label="Template name">${btn('saveg','Save')}${mine?btn('delg','Delete'):''}</div>`},
Sound(){const k=ui.k,t=S.tracks[k],own=ownP(k);
  const G=k<6?{'Sample':['smp','sl','st','sd','sc'],'Body':['wave','tune','body','dec','bend','btime','two','ratio'],'Noise and metal':['noise','nd','nf','nt','metal','mp','burst','vary']}:{'Sample':['smp','sl'],'Oscillators':['o1','w1','w2','semi','det','mix','fm','wide','sub','nz'],'Filter':['ft','cut','res','env','fa','fd','fs'],'Volume shape':['a','d','s','r'],'Movement':['lr','lf','lp','vary','gl','oct']};
  return`<div class="row">${btn('prev','‹',undefined,'aria-label="Previous patch"')}${patchSel()}${btn('next','›',undefined,'aria-label="Next patch"')}${btn('hear','Hear')}</div>${k<6?`<div class="row" style="margin-top:6px"><select id="kit" class="grow" aria-label="Load a whole kit"><option value="">Load a whole kit</option>${Object.keys(KITS).map(n=>`<option>${n}</option>`).join('')}</select></div>`:''}
  ${Object.entries(G).map(([h,ks])=>`<h2>${h}</h2><div class="ctl">${ctls('p-',PSPEC(k),t.patch.p,ks)}</div>`).join('')}
  <h2>Keep this sound</h2><div class="row"><input id="pname" class="in grow" maxlength="30" placeholder="Patch name" aria-label="Patch name">${btn('savep','Save')}${own.includes(t.patch.name)?btn('delp','Delete'):''}</div>`},
Effects(){return`<h2 style="margin-top:0">${TR[ui.k][0]} track</h2><div class="ctl">${ctls('c-',CP,S.tracks[ui.k].fx,ui.k?undefined:Object.keys(CP).filter(x=>x!=='duck'))}</div>
  <h2>Delay</h2><div class="ctl">${ctls('x-',XP,S.fx,['dt','df','dc','dl'])}</div><h2>Reverb</h2><div class="ctl">${ctls('x-',XP,S.fx,['rs','rc','rl'])}</div><h2>Chorus</h2><div class="ctl">${ctls('x-',XP,S.fx,['cr','cd'])}</div><h2>Master</h2><div class="ctl">${ctls('x-',XP,S.fx,['glue','md','vol'])}</div>`},
Mix(){const V=N('Volume',0,1,.7),P=N('Pan',-1,1,0,v=>Math.abs(v)<.03?'Center':pct(Math.abs(v))+(v<0?' left':' right'));
  const r=(id,s,o,key,l)=>{reg[id]={s,o,key};const q=toP(s,o[key]);return`<span class="rs"><input type="range" id="${id}" min="0" max="1" step=".005" value="${q}" style="--p:${q*100}%" aria-label="${l}"></span>`};
  return`<div class="mix"><div style="font-size:14px"><span></span><span>Mute</span><span>Solo</span><span>Volume</span><span>Pan</span></div>${TR.map(([n],k)=>{const t=S.tracks[k];return`<div><strong>${n}</strong>${btn('mute:'+k,'M',t.mute,`class="m" aria-label="Mute ${n}"`)}${btn('solo:'+k,'S',t.solo,`aria-label="Solo ${n}"`)}${r('v'+k,V,t,'vol',n+' volume')}${r('n'+k,P,t,'pan',n+' pan')}</div>`}).join('')}</div><div class="ctl big">${ctl('x-vol',XP.vol,S.fx,'vol')}</div>`}};
const tplOpts=g=>{const o=(v,n,on)=>`<option value="${esc(v)}"${on?' selected':''}>${esc(n)}</option>`,c=g.cus,u=Object.keys(userG),saved=c&&c.u&&!c.e&&u.includes(c.n);
  return(c&&!saved?o('cus',c.n+(c.e?', edited':''),1):'')+(u.length?`<optgroup label="My templates">${u.map(n=>o('u|'+n,n,saved&&n===c.n)).join('')}</optgroup>`:'')+`<optgroup label="Presets">${Object.keys(TPL).map(n=>o('p|'+n,n,!c&&n===g.tpl)).join('')}</optgroup>`};
