// Makes the sound: drums, synths, effects and mixing.
/* ---------- audio engine ---------- */
const HEAD=4; // shaper input range, so loud chords are not clipped before the curve
const shape=a=>{const n=8193,c=new Float32Array(n),g=1+a*a*24,m=Math.tanh(g),w=Math.min(1,a*5);for(let i=0;i<n;i++){const x=(i/(n-1)*2-1)*HEAD;c[i]=((1-w)*x+w*Math.tanh(g*x)/m)/HEAD}return c};
// Always oversampled, even with no drive: tracks must share one latency or the groove smears.
const driver=c=>{const i=new GainNode(c,{gain:1/HEAD}),sh=new WaveShaperNode(c,{oversample:'2x',curve:shape(0)}),o=new GainNode(c,{gain:HEAD});i.connect(sh).connect(o);return{i,sh,o}};
const rnd=()=>Math.random()*2-1;
class Engine{
  constructor(ctx){
    this.c=ctx;const c=ctx,G=v=>new GainNode(c,{gain:v}),sr=c.sampleRate;
    this.noise=c.createBuffer(1,sr*2,sr);const n=this.noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
    this.metal=c.createBuffer(1,sr*2,sr);const m=this.metal.getChannelData(0),fr=[205.3,304.4,369.6,522.7,540,800].map(f=>f*8.1);
    // sampled squares alias on purpose: it reads as cymbal clang
    for(let i=0;i<m.length;i++){let x=0;for(const f of fr)x+=(i*f/sr)%1<.5?1:-1;m[i]=x/6}
    this.sum=G(.8);this.glue=new DynamicsCompressorNode(c,{attack:.01,release:.16,knee:8});this.md=driver(c);this.waves=HARM.map(h=>c.createPeriodicWave(new Float32Array(h.length+1),Float32Array.from([0,...h])));this.mv=G(.8);
    this.lim=new DynamicsCompressorNode(c,{threshold:-4,ratio:20,attack:.001,release:.08,knee:2});this.clip=new WaveShaperNode(c,{curve:(()=>{const a=new Float32Array(2049);for(let i=0;i<2049;i++){const x=i/1024-1,y=Math.abs(x);a[i]=Math.sign(x)*(y<.8?y:.8+.18*Math.tanh((y-.8)/.18))}return a})()});
    this.out=new AnalyserNode(c,{fftSize:512});
    this.sum.connect(this.glue).connect(this.md.i);this.md.o.connect(this.mv).connect(this.lim).connect(G(.85)).connect(this.clip);this.clip.connect(this.out).connect(c.destination);
    // ping-pong delay
    this.dIn=G(1);this.dA=new DelayNode(c,{maxDelayTime:2.5});this.dB=new DelayNode(c,{maxDelayTime:2.5});this.dF=new BiquadFilterNode(c,{type:'lowpass'});this.dFb=G(.4);this.dFb2=G(.4);this.dO=G(.7);
    const pl=new StereoPannerNode(c,{pan:-.7}),pr=new StereoPannerNode(c,{pan:.7}),hp=new BiquadFilterNode(c,{type:'highpass',frequency:180});
    this.dIn.connect(hp).connect(this.dF).connect(this.dA);this.dA.connect(pl).connect(this.dO);this.dA.connect(this.dFb2).connect(this.dB);this.dB.connect(pr).connect(this.dO);this.dB.connect(this.dFb).connect(this.dF);this.dO.connect(this.sum);
    // reverb
    this.rIn=G(1);const pre=new DelayNode(c,{delayTime:.012}),rh=new BiquadFilterNode(c,{type:'highpass',frequency:160});this.conv=new ConvolverNode(c);this.rO=G(.7);this.rIn.connect(rh).connect(pre).connect(this.conv).connect(this.rO).connect(this.sum);
    // chorus
    this.cIn=G(1);this.cL=new OscillatorNode(c,{frequency:.7});this.cD=G(.003);const inv=G(-1);this.cL.connect(this.cD);this.cD.connect(inv);
    for(const[p,mod]of[[-.8,this.cD],[.8,inv]]){const d=new DelayNode(c,{delayTime:.014});mod.connect(d.delayTime);this.cIn.connect(d).connect(new StereoPannerNode(c,{pan:p})).connect(this.sum)}
    this.cL.start();
    this.ch=TR.map(()=>{const h={in:G(1),f:new BiquadFilterNode(c,{type:'lowpass',frequency:18000}),dr:driver(c),cp:new DynamicsCompressorNode(c,{threshold:0,ratio:1,attack:.008,release:.12}),dk:G(1),vol:G(.7),pan:new StereoPannerNode(c),s1:G(0),s2:G(0),s3:G(0)};
      h.in.connect(h.f).connect(h.dr.i);h.dr.o.connect(h.cp).connect(h.dk).connect(h.vol).connect(h.pan).connect(this.sum);h.pan.connect(h.s1).connect(this.dIn);h.pan.connect(h.s2).connect(this.rIn);h.pan.connect(h.s3).connect(this.cIn);h.voices=[];return h});
  }
  set(p,v){p.setTargetAtTime(v,this.c.currentTime,.015)}
  sync(s,now){
    const set=now?(p,v)=>{p.value=v}:(p,v)=>this.set(p,v),x=s.fx;
    s.tracks.forEach((t,k)=>{const h=this.ch[k],f=t.fx;
      const ty=f.filt>.03?'highpass':'lowpass';if(h.f.type!==ty)h.f.type=ty;set(h.f.frequency,Math.abs(f.filt)<.03?18000:fHz(f.filt));
      if(h.a!==f.drive){h.a=f.drive;h.dr.sh.curve=null;h.dr.sh.curve=shape(f.drive)}
      set(h.cp.threshold,-34*f.comp);set(h.cp.ratio,1+5*f.comp);
      set(h.vol.gain,Math.pow(t.vol,1.6)*1.1*(1-.35*f.drive));set(h.pan.pan,t.pan);set(h.s1.gain,f.dly);set(h.s2.gain,f.rev);set(h.s3.gain,f.cho)});
    const dt=Math.min(2.4,DT[x.dt]*15/s.bpm);set(this.dA.delayTime,dt);set(this.dB.delayTime,dt);set(this.dFb.gain,x.df);set(this.dFb2.gain,x.df);set(this.dF.frequency,x.dc);set(this.dO.gain,x.dl);
    set(this.rO.gain,x.rl*1.3);set(this.cL.frequency,x.cr);set(this.cD.gain,.006*x.cd);
    set(this.glue.threshold,-26*x.glue);set(this.glue.ratio,1+3*x.glue);if(this.mda!==x.md){this.mda=x.md;this.md.sh.curve=null;this.md.sh.curve=shape(x.md*.6)}set(this.mv.gain,x.vol*x.vol*1.62);
    const key=x.rs+'|'+x.rc;if(key!==this.rk){this.rk=key;clearTimeout(this.rt);now?this.ir(x.rs,x.rc):this.rt=setTimeout(()=>this.ir(x.rs,x.rc),180)}
  }
  ir(s,tone){
    const sr=this.c.sampleRate,n=Math.floor(sr*s),b=this.c.createBuffer(2,n,sr),room=clamp(.45+s*.35,.45,1.6),build=sr*.022*room;
    for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0,lo=0;
      for(let i=0;i<n;i++){const q=i/n,a=1-Math.exp(-6.283*tone*(1-.78*q)/sr);y+=a*(rnd()-y);lo+=.02*(y-lo);
        // lows ring longer than highs
        d[i]=((y-lo)*Math.exp(-7.4*q)+lo*1.6*Math.exp(-5.6*q))*Math.min(1,i/build)*Math.min(1,(n-i)/(sr*.02))}
      [7,11.3,16.1,19.7,26.9,33.1,41.3,52.7].forEach((ms,j)=>{const at=Math.floor(sr*ms*room*(ch?1.07:1)/1000),l=.85*Math.pow(.8,j)*((j+ch)%2?-1:1)*((j%2===ch)?1:.6),k=1-Math.exp(-6.283*Math.min(tone,7000)/sr);let v=l;for(let i=at;i<Math.min(n,at+200);i++){d[i]+=v*k*2.2;v*=1-k}});
    }this.conv.buffer=b}
  kill(k,t){const h=this.ch[k];for(const v of h.voices)if(v.t<t&&v.end>t){v.g.gain.setTargetAtTime(0,t,.005);v.end=t}h.voices=h.voices.filter(v=>v.end>t)}
  src(buf,t,end,rate=1){const s=new AudioBufferSourceNode(this.c,{buffer:buf,loop:true,playbackRate:rate});s.start(t,Math.random()*1.5);s.stop(end);return s}
  drum(k,t,vel,p){
    const c=this.c,end=t+Math.max(p.body?p.dec*2:0,(p.noise||p.metal)?p.nd*2:0)+.08,out=new GainNode(c,{gain:Math.pow(vel,1.5)});out.connect(this.ch[k].in);let stop=end;
    this.kill(k,t);if(k===3)this.kill(4,t);
    const y=p.vary,tv=Math.pow(2,rnd()*y*.35/12),nv=1+rnd()*y*.3,dv=1+rnd()*y*.2;out.gain.value*=1+rnd()*y*.16;
    const env=(g,l,d)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(l,t+.0012);g.gain.setTargetAtTime(0,t+.0012,d/4.5)};
    let last;
    if(p.body){const g=new GainNode(c,{gain:0});env(g,p.body,p.dec*dv);g.connect(out);
      for(const[ra,l]of[[1,1],[p.ratio,p.two]]){if(!l)continue;const o=new OscillatorNode(c,{type:['sine','triangle','square'][p.wave]}),f=p.tune*ra*tv;o.frequency.setValueAtTime(f*(1+p.bend*7*(.6+.4*vel)),t);o.frequency.setTargetAtTime(f,t,p.btime);o.connect(new GainNode(c,{gain:l/(1+p.two)*(p.wave===2?.5:1)})).connect(g);o.start(t);o.stop(end);last=o}}
    if(p.noise){const g=new GainNode(c,{gain:0}),f=new BiquadFilterNode(c,{type:p.nt?'bandpass':'highpass',frequency:Math.min(16000,p.nf*nv*(.8+.25*vel)),Q:p.nt?1.1:.7});
      if(p.burst){for(let i=0;i<3;i++){g.gain.setValueAtTime(p.noise,t+i*.011);g.gain.setTargetAtTime(p.noise*.15,t+i*.011+.0005,.004)}g.gain.setValueAtTime(p.noise,t+.033);g.gain.setTargetAtTime(0,t+.034,p.nd/4.5)}else env(g,p.noise,p.nd*dv);
      last=this.src(this.noise,t,end);last.connect(f).connect(g).connect(new GainNode(c,{gain:p.nt?1.8:.9})).connect(out)}
    if(p.metal){const g=new GainNode(c,{gain:0});env(g,p.metal,p.nd*dv);last=this.src(this.metal,t,end,p.mp*tv);last.connect(new BiquadFilterNode(c,{type:'highpass',frequency:7000,Q:.8})).connect(g).connect(new GainNode(c,{gain:1.3})).connect(out)}
    if(p.smp&&p.sl){
      const F=drumFiles(p.smp),quiet=vel<.6&&F.s.length,set=(quiet?F.s:F.h).filter(f=>bank[f]?.b),n=rr[k]=(rr[k]??-1)+1,e=set.length&&bank[set[n%set.length]];
      if(e){const rate=Math.pow(2,p.st/12)*tv,len=(e.b.duration-e.on)/rate,q=new AudioBufferSourceNode(c,{buffer:e.b,playbackRate:rate}),g=new GainNode(c,{gain:p.sl*(quiet?2.5:1)}),f=new BiquadFilterNode(c,{type:'lowpass',frequency:Math.min(18000,p.sc*nv),Q:.5}); // soft takes are stored at 40% level
        if(p.sd<2.9){g.gain.setValueAtTime(p.sl*(quiet?2.5:1),t);g.gain.setTargetAtTime(0,t+.002,p.sd*dv/4.5)}
        const till=t+Math.min(len,p.sd<2.9?p.sd*2.2:99);q.connect(p.sc<17000?f:g);if(p.sc<17000)f.connect(g);g.connect(out);q.start(t,e.on);q.stop(till);if(!last||till>stop)last=q;stop=Math.max(stop,till)}
    }
    if(last)last.onended=()=>out.disconnect();
    this.ch[k].voices.push({g:out,t,end:stop});
  }
  synth(k,t,ms,vel,dur,p){
    const c=this.c,h=this.ch[k];
    if(k===6||p.gl>0&&ms.length===1)this.kill(k,t);
    h.voices=h.voices.filter(v=>v.end>t);
    // phone-friendly polyphony cap
    while(h.voices.length+ms.length>10){const v=h.voices.shift();v.g.gain.setTargetAtTime(0,t,.008)}
    for(const m of ms){
      const f=440*Math.pow(2,(m-69)/12+Math.round(p.oct)),a=Math.min(p.a,dur*.9),fa=Math.min(p.fa,dur*.9),off=t+dur,end=off+p.r*1.8+.05;
      const y=p.vary,cv=1+rnd()*y*.18,drift=()=>rnd()*y*14;
      const out=new GainNode(c,{gain:1+rnd()*y*.12}),amp=new GainNode(c,{gain:0}),mix=new GainNode(c,{gain:.42/Math.sqrt(ms.length)});
      const F=[0,1].map(i=>new BiquadFilterNode(c,{type:['lowpass','bandpass','highpass'][p.ft],frequency:p.cut*cv,Q:i||p.ft===1?.5:p.res*20}));
      mix.connect(F[0]);(p.ft===1?F[0]:F[0].connect(F[1])).connect(amp).connect(out).connect(h.in);
      const side=p.wide?[-1,1].map(x=>{const n=new StereoPannerNode(c,{pan:x*Math.min(1,.35+p.wide*.65)});n.connect(mix);return n}):null,all=[];
      const osc=(w,fr,l,det,dest=mix,at=t)=>{const o=new OscillatorNode(c,{detune:det+drift()});if(w<4)o.type=WT[w];else o.setPeriodicWave(this.waves[w-4]);if(p.gl>.002&&h.lf){o.frequency.setValueAtTime(h.lf*fr/f,t);o.frequency.setTargetAtTime(fr,t,p.gl/3)}else o.frequency.setValueAtTime(fr,t);if(l)o.connect(new GainNode(c,{gain:l})).connect(dest);o.start(at);o.stop(end);all.push(o);return o};
      // width adds detuned copies left and right; tiny start offsets stop them phasing on the attack
      const layer=(w,fr,l,det)=>{const a=[osc(w,fr,l*(1-.35*p.wide),det)];if(side&&l)for(const i of[0,1])a.push(osc(w,fr,l*.55*p.wide,det+(i?1:-1)*(5+p.wide*9),side[i],t+Math.random()*Math.min(.002,.5/fr)));return a};
      const f2=f*Math.pow(2,Math.round(p.semi)/12),A=layer(p.w1,f,p.o1,-p.det/2),o1=A[0];
      if(p.mix)layer(p.w2,f2,p.mix,p.det/2);
      if(p.fm){const o2=osc(p.w2,f2,0,p.det/2),g=new GainNode(c,{gain:0}),d=p.fm*f2*5*(.4+.6*vel);g.gain.setValueAtTime(d,t);g.gain.setTargetAtTime(d*.25,t,p.d/3);o2.connect(g);A.forEach(o=>g.connect(o.frequency))}
      if(p.smp&&p.sl){let best;const mm=m+12*Math.round(p.oct);for(const[root,file]of toneFiles(p.smp))if(bank[file]?.b&&(!best||Math.abs(root-mm)<Math.abs(best[0]-mm)))best=[root,bank[file]];
        if(best){const q=new AudioBufferSourceNode(c,{buffer:best[1].b,playbackRate:Math.pow(2,(mm-best[0]+drift()/200)/12)});q.connect(new GainNode(c,{gain:p.sl*1.9*TN[p.smp-1][3]})).connect(mix);q.start(t,best[1].on);q.stop(end)}}
      if(p.sub)osc(0,f/2,p.sub,0);
      if(p.nz)this.src(this.noise,t,end).connect(new GainNode(c,{gain:p.nz})).connect(mix);
      const pk=p.env*6000*(.45+.55*vel);
      for(const b of F){b.detune.setValueAtTime(0,t);b.detune.linearRampToValueAtTime(pk,t+fa);b.detune.setTargetAtTime(pk*p.fs,t+fa,p.fd/3);b.detune.setTargetAtTime(0,off,p.r/3)}
      if(p.lf||p.lp){const l=new OscillatorNode(c,{frequency:p.lr});l.start(t);l.stop(end);if(p.lf){const g=new GainNode(c,{gain:p.lf*2400});l.connect(g);F.forEach(b=>g.connect(b.detune))}if(p.lp){const g=new GainNode(c,{gain:p.lp*100});l.connect(g);all.forEach(o=>g.connect(o.detune))}}
      const L=Math.pow(vel,1.4);amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(L,t+a);amp.gain.setTargetAtTime(L*p.s,t+a,p.d/3);amp.gain.setTargetAtTime(0,off,p.r/4);
      o1.onended=()=>out.disconnect();h.voices.push({g:out,t,end});h.lf=f;
    }
  }
  fire(s,k,x,t,f,stepDur){
    const v=clamp(x.v*f.v,.03,1),p=s.tracks[k].patch.p;
    // safety net: a note that finds its samples missing asks for them, so later notes have them
    for(const q of filesFor(k,p))if(!bank[q])fetchSound(q);
    if(k<6)this.drum(k,t,v,p);else this.synth(k,t,x.n.map(d=>midi(k,d,s)),v,Math.max(.03,x.l*f.l*stepDur*.96),p);
    if(k===0)s.tracks.forEach((q,i)=>{const d=q.fx.duck,g=this.ch[i].dk.gain;if(i&&d){g.setTargetAtTime(1-d*.95,t,.004);g.setTargetAtTime(1,t+.05,.07)}});
  }
}
