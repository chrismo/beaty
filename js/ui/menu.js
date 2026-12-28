// The Menu: saving, sharing, key and starter grooves.
/* ---------- menu, saving and sharing ---------- */
const b64=u=>{let s='';u.forEach(c=>s+=String.fromCharCode(c));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}, ub64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const pipe=async(u,st)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(st)).arrayBuffer());
async function encode(){const o=copy(S);o.pats.forEach(p=>p.s=p.s.map(r=>{r=r.slice(0,p.bars*16);while(r.length&&!r[r.length-1])r.pop();return r}));const j=new TextEncoder().encode(JSON.stringify(o,(k,v)=>typeof v==='number'?+v.toPrecision(4):v));return self.CompressionStream?'z'+b64(await pipe(j,new CompressionStream('deflate-raw'))):'j'+b64(j)}
async function decode(s){s=s.trim().replace(/^.*#g=/,'');let u=ub64(s.slice(1));if(s[0]==='z')u=await pipe(u,new DecompressionStream('deflate-raw'));return fix(JSON.parse(new TextDecoder().decode(u)))}
function menu(){const a=songs();$('dlg').innerHTML=`<div class="row"><h2 class="grow" style="margin:0">Groove</h2><button data-m="close">Done</button></div>
  <p id="built">Version: ${new Date(BUILT).toLocaleString([],{dateStyle:'medium',timeStyle:'medium'})}</p>
  <div class="row" style="margin-top:10px"><input id="sname" class="in grow" maxlength="30" value="${esc(S.name)}" aria-label="Groove name"><button data-m="save">Save</button></div>
  <h2>Key</h2><div class="row"><select id="root" aria-label="Root note">${NAMES.map((n,i)=>`<option value="${i}"${i===S.root?' selected':''}>${n}</option>`).join('')}</select><select id="scale" class="grow" aria-label="Scale">${Object.keys(SCALES).map(n=>`<option${n===S.scale?' selected':''}>${n}</option>`).join('')}</select></div>
  ${a.length?`<h2>My grooves</h2><div class="list">${a.map((s,i)=>`<div class="row"><button data-m="open:${i}">${esc(s?.name||'Groove')}</button><button data-m="del:${i}" aria-label="Delete ${esc(s?.name||'groove')}">Delete</button></div>`).join('')}</div>`:''}
  <h2>Start from</h2><div class="list"><div class="row wrap">${Object.keys(STARTERS).map(n=>`<button data-m="start:${n}">${n}</button>`).join('')}<button data-m="new">Empty</button></div></div>
  <h2>Share</h2><p>${self===top?'Copy a link that opens this groove, or paste one to load it.':'Copy this groove as a code. Anyone can paste it here to load it.'}</p><textarea id="code" class="in" aria-label="Groove code" placeholder="Paste a groove code" style="margin:8px 0 6px"></textarea><div class="row"><button data-m="share">${self===top?'Copy link':'Copy code'}</button><button data-m="paste">Load pasted</button></div>
  <h2>Credits</h2><p>Rhodes samples are based on jRhodes3d by Jeffrey Learman (<a href="https://github.com/sfzinstruments/jlearman.jRhodes3d" style="color:#fff">source</a>, <a href="https://creativecommons.org/licenses/by/4.0/" style="color:#fff">CC BY 4.0</a>). Wurlitzer samples are by <a href="https://github.com/sfzinstruments/GregSullivan.E-Pianos" style="color:#fff">Greg Sullivan</a> (<a href="https://creativecommons.org/licenses/by/3.0/" style="color:#fff">CC BY 3.0</a>). Both were trimmed, levelled and converted. All other samples are public domain (CC0).</p>`;if(!$('dlg').open)$('dlg').showModal()}
$('menu').onclick=menu;
$('dlg').onclick=async e=>{if(e.target===$('dlg'))return $('dlg').close();const b=e.target.closest('[data-m]');if(!b)return;const[m,v]=b.dataset.m.split(':');const go=s=>{edit();load(s);$('dlg').close()};
  if(m==='close')$('dlg').close();
  if(m==='save'){const a=songs(),i=a.findIndex(s=>s?.name===S.name);S.name=$('sname').value.trim()||'Untitled';const j=a.findIndex(s=>s?.name===S.name);if(j>=0)a[j]=S;else a.unshift(S);say(LS.set('songs',a)?'Saved on this device':'This browser is blocking storage. Copy the code instead.');draw();flush();menu()}
  if(m==='open')try{go(fix(songs()[+v]))}catch{say('That groove could not be opened')}
  if(m==='del'){const a=songs();a.splice(+v,1);LS.set('songs',a);menu()}
  if(m==='start')go(starter(v));if(m==='new')go(blank());
  if(m==='share'){let t=await encode();if(self===top)t=location.href.replace(/#.*/,'')+'#g='+t;$('code').value=t;try{await navigator.clipboard.writeText(t);say('Copied')}catch{$('code').select();say('Select the text and copy it')}}
  if(m==='paste')try{go(await decode($('code').value));say('Loaded '+S.name)}catch{say('That is not a groove code')}};
$('dlg').addEventListener('change',e=>{if(e.target.id==='root'){edit();S.root=+e.target.value;draw()}
  if(e.target.id==='scale'){edit();const old=copy(S);S.scale=e.target.value;if(SCALES[old.scale].length!==SCALES[S.scale].length){const near=(k,m)=>{let b=0;for(let d=-24;d<=48;d++)if(Math.abs(midi(k,d)-m)<Math.abs(midi(k,b)-m))b=d;return b};for(const p of S.pats)for(const k of[6,7])for(const x of p.s[k])if(x)x.n=[...new Set(x.n.map(d=>near(k,midi(k,d,old))))]}ui.last={6:[0],7:[0,2,4]};draw()}});
