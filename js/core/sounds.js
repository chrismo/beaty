// Sound building blocks: parameters, patches, kits and the lists of recorded sounds.
/* ---------- data ---------- */
const $=i=>document.getElementById(i), clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), copy=o=>JSON.parse(JSON.stringify(o));
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TR=[['Kick','kick'],['Snare','snare'],['Clap','clap'],['Hat','hat'],['Open','open'],['Perc','perc'],['Bass','bass'],['Keys','keys']];
const NAMES=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const SCALES={Minor:[0,2,3,5,7,8,10],Major:[0,2,4,5,7,9,11],Dorian:[0,2,3,5,7,9,10],Mixolydian:[0,2,4,5,7,9,10],Phrygian:[0,1,3,5,7,8,10],'Minor pentatonic':[0,3,5,7,10],Chromatic:[0,1,2,3,4,5,6,7,8,9,10,11]};
const pct=v=>Math.round(v*100)+'%', hz=v=>v<1000?Math.round(v)+' Hz':(v/1000).toFixed(1)+' kHz', sec=v=>v<1?Math.round(v*1000)+' ms':v.toFixed(1)+' s', sgn=(v,u='')=>(v>0?'+':'')+Math.round(v)+u;
const ticks=v=>{v=Math.round(v);return v?Math.abs(v)+' ticks '+(v>0?'late':'early'):'On the grid'};
const N=(l,min,max,d,f=pct,log)=>({l,min,max,d,f,log}), O=(l,opts,d=0)=>({l,opts,d});
const VARY=N('Hit variation',0,1,.25);
// Recorded sounds, in samples/. Patches store a position in these lists, so only ever add to the end.
// Drums: id, slot, name, how many hard and soft takes. Tones: id, name, the pitch of each file (MIDI note), level trim.
const DR=[["dusty-kick", "kick", "Dusty 70s", 2, 2],
["dusty-kickhot", "kick", "Dusty 70s, overdriven", 2, 2],
["dusty-snare", "snare", "Dusty 70s", 2, 2],
["dusty-stick", "snare", "Dusty 70s side stick", 2, 2],
["dusty-hat", "hat", "Dusty 70s", 2, 2],
["dusty-open", "open", "Dusty 70s", 2, 2],
["jazz-kick", "kick", "Lo-fi jazz", 2, 2],
["jazz-snare", "snare", "Lo-fi jazz", 2, 2],
["jazz-stick", "snare", "Lo-fi jazz cross-stick", 2, 2],
["jazz-hat", "hat", "Lo-fi jazz", 2, 2],
["jazz-open", "open", "Lo-fi jazz", 2, 2],
["x0xproc1-kick", "kick", "Electronic 1", 1, 0],
["x0xproc1-snare", "snare", "Electronic 1", 1, 0],
["x0xproc1-clap", "clap", "Electronic 1", 1, 0],
["x0xproc1-hat", "hat", "Electronic 1", 1, 0],
["x0xproc1-open", "open", "Electronic 1", 1, 0],
["x0xproc1-perc", "perc", "Electronic 1 rimshot", 1, 0],
["x0xproc2-kick", "kick", "Electronic 2", 1, 0],
["x0xproc2-snare", "snare", "Electronic 2", 1, 0],
["x0xproc2-clap", "clap", "Electronic 2", 1, 0],
["x0xproc2-hat", "hat", "Electronic 2", 1, 0],
["x0xproc2-open", "open", "Electronic 2", 1, 0],
["x0xproc2-perc", "perc", "Electronic 2 cowbell", 1, 0],
["synthkit-kick", "kick", "Electronic 3", 1, 0],
["synthkit-snare", "snare", "Electronic 3", 1, 0],
["synthkit-clap", "clap", "Electronic 3", 1, 0],
["synthkit-hat", "hat", "Electronic 3", 1, 0],
["synthkit-open", "open", "Electronic 3", 1, 0],
["synthkit-perc", "perc", "Electronic 3 8-bit blip", 1, 0],
["distkit-kick", "kick", "Electronic 4", 1, 0],
["distkit-snare", "snare", "Electronic 4", 1, 0],
["distkit-clap", "clap", "Electronic 4", 1, 0],
["distkit-hat", "hat", "Electronic 4", 1, 0],
["distkit-open", "open", "Electronic 4", 1, 0],
["distkit-perc", "perc", "Electronic 4 claves", 1, 0],
["sdbkit-kick", "kick", "Electronic 5", 1, 0],
["sdbkit-snare", "snare", "Electronic 5", 1, 0],
["sdbkit-clap", "clap", "Electronic 5", 1, 0],
["sdbkit-hat", "hat", "Electronic 5", 1, 0],
["sdbkit-open", "open", "Electronic 5", 1, 0],
["sdbkit-perc", "perc", "Electronic 5 FM percussion", 1, 0],
["vcsl-group", "clap", "Room group clap", 3, 0],
["vcsl-solo", "clap", "Room solo clap", 2, 1],
["jazz-conga", "perc", "Conga (sampled)", 2, 2],
["jazz-bongo", "perc", "Bongo (sampled)", 2, 2],
["jazz-cowbell", "perc", "Cowbell (sampled)", 2, 2],
["jazz-shaker", "perc", "Shaker (sampled)", 2, 0],
["jazz-tamb", "perc", "Tambourine (sampled)", 2, 0]];
const TN=[["swagbass", "Old flatwound bass", [27.12, 33.16, 39.13, 45.09, 51.07, 57.07], 2.4],
["upright", "Upright bass", [26.8, 33, 39.11, 44.7, 50.91, 56.92], 2],
["rhodes", "Rhodes", [40.07, 45, 50, 55, 59, 65, 71, 76, 81], 0.6],
["wurlitzer", "Wurlitzer", [41.06, 47.07, 52, 56.11, 61, 68, 73, 79.06], 1],
["piano", "Upright piano", [36.94, 43, 49, 55, 61, 67, 73.06, 79.07, 85.17], 1.6],
["vibes", "Vibraphone", [52.92, 56.55, 64, 71, 77, 84], 0.7],
["marimba", "Marimba", [48.07, 55, 59, 65, 72, 79, 83, 89], 1.5],
["kalimba", "Kalimba", [51.36, 58.55, 65.4, 72.91, 78.77], 2]];
// One drum engine: pitched body + filtered noise + metallic noise.
const DP={wave:O('Body wave',['Sine','Triangle','Square']),tune:N('Tune',30,2000,60,hz,1),body:N('Body',0,1,1),dec:N('Body decay',.02,2,.3,sec,1),bend:N('Pitch bend',0,1,.4),btime:N('Bend time',.004,.2,.03,sec,1),two:N('Second tone',0,1,0),ratio:N('Second ratio',1,3,1.5,v=>v.toFixed(2)+'×'),noise:N('Noise',0,1,0),nt:O('Noise filter',['Highpass','Bandpass']),nf:N('Noise tone',200,12000,3000,hz,1),nd:N('Noise decay',.01,1.5,.1,sec,1),burst:O('Clap burst',['Off','On']),metal:N('Metal',0,1,0),mp:N('Metal pitch',.5,2,1,v=>v.toFixed(2)+'×'),vary:VARY,smp:O('Sample',['None',...DR.map(x=>x[2])]),sl:N('Sample level',0,1,1),st:N('Sample pitch',-12,12,0,v=>sgn(v,' st')),sd:N('Sample decay',.03,3,3,v=>v>2.9?'Full':sec(v),1),sc:N('Sample tone',300,18000,18000,hz,1)};
const WV=['Sine','Triangle','Saw','Square','Pulse','Organ','Tine','Vocal'], WT=['sine','triangle','sawtooth','square'];
// Harmonic levels for the extra waves (index 4 up). Vocal is a buzz with peaks at "ah" formants.
const HARM=[Array.from({length:48},(_,i)=>Math.sin((i+1)*Math.PI*.22)/(i+1)),[1,.8,.55,.5,0,.3,0,.28,0,.1],[1,.32,.05,.16,.02,.07,0,.03],Array.from({length:32},(_,i)=>{const f=(i+1)*200;return[[650,130,1],[1100,160,.6],[2600,260,.3]].reduce((a,[c,w,l])=>a+l*Math.exp(-(((f-c)/w)**2)/2),.35/(i+1))})];
const SP={w1:O('Osc 1',WV,2),w2:O('Osc 2',WV,2),semi:N('Osc 2 pitch',-24,24,0,v=>sgn(v,' st')),det:N('Detune',0,50,8,v=>Math.round(v)+' ct'),mix:N('Osc 2 level',0,1,.5),fm:N('FM amount',0,1,0),sub:N('Sub',0,1,0),nz:N('Noise',0,1,0),ft:O('Filter',['Lowpass','Bandpass','Highpass']),cut:N('Cutoff',60,14000,1200,hz,1),res:N('Resonance',0,1,.15),env:N('Filter envelope',-1,1,.4,v=>sgn(v*100,'%')),fa:N('Filter attack',.001,2,.002,sec,1),fd:N('Filter decay',.02,3,.25,sec,1),fs:N('Filter sustain',0,1,.2),a:N('Attack',.001,2,.004,sec,1),d:N('Decay',.02,3,.3,sec,1),s:N('Sustain',0,1,.6),r:N('Release',.01,4,.12,sec,1),lr:N('LFO rate',.1,12,4,v=>v.toFixed(1)+' Hz',1),lf:N('LFO to filter',0,1,0),lp:N('LFO to pitch',0,1,0),gl:N('Glide',0,.3,0,sec),oct:N('Octave',-2,2,0,v=>sgn(v)),wide:N('Stereo width',0,1,0),vary:VARY,o1:N('Osc 1 level',0,1,1),smp:O('Sample',['None',...TN.map(x=>x[1])]),sl:N('Sample level',0,1,1)};
for(const k of['semi','oct'])SP[k].int=1;DP.st.int=1;
const PRE={
kick:{'Deep 808':{tune:46,dec:1,bend:.35,btime:.025},'Dusty':{tune:58,dec:.28,bend:.45,noise:.12,nf:1800,nt:1,nd:.03,wave:1},'Club':{tune:52,dec:.36,bend:.7,btime:.02,noise:.08,nf:5000,nd:.01},'Tight':{tune:64,dec:.16,bend:.6,btime:.015,noise:.1,nf:3500,nd:.012},'Boomer':{tune:40,dec:1.6,bend:.5,btime:.045},'Knock':{wave:1,tune:76,dec:.2,bend:.3,noise:.2,nt:1,nf:1200,nd:.03}},
snare:{'Backbeat':{tune:185,body:.55,dec:.13,bend:.15,two:.35,ratio:1.78,noise:.6,nf:1800,nd:.17},'Crisp 909':{tune:200,body:.5,dec:.1,bend:.25,noise:.75,nf:2600,nd:.2},'Dusty':{wave:1,tune:165,body:.6,dec:.12,bend:.1,noise:.5,nt:1,nf:1900,nd:.14},'Rim':{wave:1,tune:480,body:.8,dec:.035,bend:.1,two:.7,ratio:2.4,noise:.2,nt:1,nf:3200,nd:.02},'Brush':{tune:180,body:.12,dec:.08,noise:.5,nf:3500,nd:.24},'Big room':{tune:175,body:.6,dec:.2,bend:.2,two:.4,ratio:1.6,noise:.7,nf:1300,nd:.45}},
clap:{'Studio clap':{body:0,noise:.9,nt:1,nf:1500,nd:.18,burst:1},'Tight clap':{body:0,noise:.9,nt:1,nf:2100,nd:.08,burst:1},'Wide clap':{body:0,noise:.85,nt:1,nf:1150,nd:.4,burst:1},'Finger snap':{wave:1,tune:1700,body:.25,dec:.03,noise:.8,nt:1,nf:2800,nd:.05}},
hat:{'Closed 808':{body:0,metal:.7,nd:.05},'Crisp':{body:0,metal:.4,noise:.35,nf:9000,nd:.04},'Soft':{body:0,noise:.5,nf:7000,nd:.035},'Shaker':{body:0,noise:.55,nt:1,nf:6500,nd:.075},'Loose':{body:0,metal:.6,noise:.15,nf:8000,nd:.12,mp:.9}},
open:{'Open 808':{body:0,metal:.65,nd:.38},'Sizzle':{body:0,metal:.45,noise:.3,nf:8500,nd:.55},'Short open':{body:0,metal:.65,nd:.18},'Ride':{body:.12,tune:1250,dec:.5,wave:2,metal:.4,mp:1.3,nd:.9}},
perc:{'Conga':{tune:210,dec:.2,bend:.12,btime:.02,noise:.08,nt:1,nf:1500,nd:.02},'Low tom':{tune:98,dec:.45,bend:.25,btime:.06},'Cowbell':{wave:2,tune:540,body:1,dec:.22,bend:0,two:1,ratio:1.48},'Woodblock':{tune:900,dec:.05,bend:.08,two:.5,ratio:1.5},'Tambourine':{body:0,metal:.35,mp:1.5,noise:.35,nf:8000,nd:.13},'Blip':{wave:1,tune:620,dec:.09,bend:.5,btime:.05}},
bass:{'Round sub':{w1:0,w2:1,mix:.25,det:3,cut:500,env:.1,s:.85,r:.08},'Finger':{w1:1,w2:2,mix:.3,det:4,sub:.3,cut:420,env:.35,fd:.18,s:.5,d:.4},'Rubber':{wide:0.12,w1:3,w2:2,mix:.4,det:6,cut:260,res:.4,env:.5,fd:.16,s:.6},'Acid':{w1:2,mix:0,cut:320,res:.8,env:.6,fd:.2,fs:.05,s:.7,gl:.05},'Reese':{wide:0.55,w1:2,w2:2,mix:1,det:22,sub:.4,cut:700,env:.05,lr:.3,lf:.15,s:.9},'FM pluck':{w1:0,w2:0,semi:12,mix:0,fm:.35,cut:2500,env:.2,d:.35,s:.25},'808 glide':{w1:0,w2:0,mix:0,sub:0,cut:900,env:0,d:1.6,s:.3,r:.3,gl:.09},'Square dub':{w1:3,mix:0,sub:.5,cut:380,env:.15,s:.8},'Pulse bass':{w1:4,w2:2,mix:.3,det:6,sub:.4,cut:520,res:.25,env:.35,fd:.2,s:.6,wide:.1}},
keys:{'Electric piano':{wide:0.45,w1:0,w2:0,semi:12,mix:.08,fm:.22,cut:3200,env:.2,d:1.3,s:.2,r:.3,lr:4.5,lf:.05},'Warm pad':{wide:0.85,w1:2,w2:2,det:14,mix:.9,cut:700,env:.25,fa:.5,fd:1.2,fs:.6,a:.35,d:1,s:.8,r:1},'House stab':{wide:0.7,w1:2,w2:2,semi:0,det:12,mix:.9,cut:900,res:.25,env:.5,fd:.18,fs:.05,d:.28,s:.15,r:.18},'Organ':{wide:0.4,w1:0,w2:0,semi:12,det:2,mix:.7,sub:.4,cut:5000,env:0,s:1,r:.05,lr:6,lp:.05},'Glass bell':{wide:0.6,w1:0,w2:0,semi:19,mix:0,fm:.4,cut:8000,env:0,d:1.6,s:0,r:1.2},'Dusty keys':{wide:0.4,w1:1,w2:0,semi:12,mix:.25,cut:1300,env:.2,d:.8,s:.25,nz:.02,lr:.7,lp:.08,r:.25},'Pluck':{wide:0.5,w1:2,w2:3,det:9,mix:.5,cut:500,res:.35,env:.6,fd:.14,fs:0,d:.3,s:0,r:.2},'Soft lead':{wide:0.3,w1:3,w2:2,det:7,mix:.4,cut:1800,env:.15,s:.7,lr:5,lp:.08,gl:.04},'Hollow':{wide:0.5,w1:3,w2:3,semi:7,mix:.35,ft:1,cut:900,res:.1,env:.3,s:.5,r:.4},'Brass':{wide:0.6,w1:2,w2:2,det:10,mix:.9,cut:600,env:.45,fa:.06,fd:.4,fs:.5,a:.03,s:.8,r:.15},'Tine piano':{wide:.5,w1:6,w2:0,semi:24,mix:.04,fm:.05,det:5,cut:4200,env:.15,d:1.6,s:.15,r:.35,lr:3.6,lf:.04},'Drawbar organ':{wide:.5,w1:5,w2:5,semi:12,det:4,mix:.25,cut:6500,env:0,s:1,r:.06,lr:6.2,lp:.07},'Choir':{wide:.9,w1:7,w2:7,det:16,mix:.8,cut:3400,env:0,a:.28,d:1,s:.85,r:.9,lr:4.8,lp:.1,vary:.4},'Wide strings':{wide:1,w1:2,w2:4,det:18,mix:.8,cut:2300,env:.1,fa:.3,a:.22,d:1,s:.85,r:.7,vary:.4}}};
const RL={kick:.8,snare:.85,clap:.7,hat:.5,open:.5,perc:.9};
DR.forEach((x,i)=>PRE[x[1]][x[2]]={smp:i+1,body:0,sl:RL[x[1]]});
const REC={o1:0,mix:0,a:.001,d:3,s:1,r:.12,env:0,cut:14000,res:0};
for(const[c,n,p]of[['bass',1,{r:.07,cut:4500,env:.08,fd:.3}],['bass',2,{r:.09}],['keys',3,{r:.2,cut:5200,env:.12,fd:.5,lr:4.5,lf:.02}],['keys',4,{r:.12,cut:6500,env:.1,fd:.4}],['keys',5,{r:.18}],['keys',6,{r:.7,lr:5,lf:.03}],['keys',7,{r:.4}],['keys',8,{r:.6}]])PRE[c][TN[n-1][1]]={...REC,smp:n,...p};
// Whole kits: patch names for kick, snare, clap, hat, open, perc.
const KITS={'Beaty synth':['Dusty','Backbeat','Studio clap','Closed 808','Open 808','Conga'],'Dusty 70s':['Dusty 70s','Dusty 70s','Room group clap','Dusty 70s','Dusty 70s','Dusty 70s side stick'],'Lo-fi jazz':['Lo-fi jazz','Lo-fi jazz','Room solo clap','Lo-fi jazz','Lo-fi jazz','Conga (sampled)']};
[['rimshot'],['cowbell'],['8-bit blip'],['claves'],['FM percussion']].forEach(([q],i)=>{const n='Electronic '+(i+1);KITS[n]=[n,n,n,n,n,n+' '+q]});
const findP=(k,n)=>[TR[k][1],'snare'].find(c=>PRE[c][n]);
const kind=k=>k<6?'drum':'syn', PSPEC=k=>k<6?DP:SP;
const full=(spec,p={})=>{const o={};for(const k in spec){const s=spec[k],v=+p[k];o[k]=Number.isFinite(v)?(s.opts?clamp(Math.round(v),0,s.opts.length-1):clamp(v,s.min,s.max)):s.d}return o};
const older=(k,q)=>({...(PRE[TR[k][1]][q?.name]||{}),...(q?.p||{})});
const preset=(k,n)=>({name:n,p:full(PSPEC(k),PRE[TR[k][1]][n])});
const kitPatch=(k,n)=>{const cat=findP(k,n);return{name:n,cat,p:full(DP,PRE[cat][n])}};
