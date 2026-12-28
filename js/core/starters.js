// The starter grooves.
const R=s=>[...s.replace(/ /g,'')].map(c=>c==='.'?null:{v:+c/9});
const put=(p,k,...bars)=>bars.forEach((b,i)=>R(b).forEach((x,j)=>p.s[k][i*16+j]=x));
const notes=(p,k,a)=>a.forEach(([i,n,l=1,v=.8])=>p.s[k][i]={v,n:[].concat(n),l});
const STARTERS={
'Dusty pocket'(s){s.bpm=88;s.root=9;s.scale='Dorian';
  const g=s.grooves;Object.assign(g[0],{tpl:'MPC-style 62%'});Object.assign(g[1],{tpl:'Accents only',sl:22});Object.assign(g[2],{tpl:'Laid back',sl:10});Object.assign(g[3],{tpl:'Loose drummer',rn:.3});
  s.tracks.forEach((t,k)=>t.g=[0,1,1,0,0,3,2,2][k]);s.tracks[7].patch=preset(7,'Dusty keys');s.tracks[7].fx=full(CP,{rev:.3,cho:.5,duck:.2,filt:-.15});s.tracks[1].fx=full(CP,{rev:.12,drive:.2});s.tracks[0].fx=full(CP,{drive:.25});s.tracks[5].fx=full(CP,{dly:.3,rev:.2});s.tracks[5].pan=.4;s.tracks[3].pan=-.15;
  const[a,b]=s.pats;a.bars=b.bars=2;
  for(const p of[a,b]){put(p,0,'9.....7. .48.....','9.....7. .48...5.');put(p,1,'....9..2 .2..9...','....9..2 .2..9..3');put(p,3,'8.5.8.54 8.5.8.5.','8.5.8.54 8.5.8...');put(p,4,'','.............. 6.');
    notes(p,6,[[0,0,3,.9],[6,0,1],[7,2,2],[10,4,2],[16,3,3,.9],[22,3,1],[23,5,2],[26,4,2],[30,-1,2]]);notes(p,7,[[0,[0,2,4,6],6,.7],[10,[0,2,4,6],3,.5],[16,[3,5,7,9],6,.7],[26,[3,5,7,9],3,.5]])}
  put(b,5,'..5...4. ...5..3.','..5...4. ...5.63.')},
'Side street'(s){s.bpm=132;s.root=5;s.scale='Minor';
  const g=s.grooves;Object.assign(g[0],{tpl:'Accents only',sh:62});Object.assign(g[1],{tpl:'Accents only',amt:.4,sl:-8});Object.assign(g[2],{tpl:'Laid back',sh:60});Object.assign(g[3],{tpl:'Loose drummer',sh:58,rn:.2});
  s.tracks.forEach((t,k)=>{t.g=[2,1,1,0,0,3,2,2][k]});s.tracks[0].patch=preset(0,'Tight');s.tracks[1].patch=preset(1,'Rim');s.tracks[2].patch=preset(2,'Tight clap');s.tracks[3].patch=preset(3,'Crisp');s.tracks[4].patch=preset(4,'Short open');s.tracks[5].patch=preset(5,'Woodblock');s.tracks[6].patch=preset(6,'Reese');s.tracks[7].patch=preset(7,'Organ');
  s.tracks[6].fx=full(CP,{duck:.5});s.tracks[7].fx=full(CP,{dly:.35,rev:.35,duck:.4});s.tracks[2].fx=full(CP,{rev:.25});s.tracks[5].fx=full(CP,{dly:.4});
  for(const p of s.pats.slice(0,2)){p.bars=2;put(p,0,'9....... ..8.....','9......6 ..8.....');put(p,2,'....9... ....9...','....9... ....9...');put(p,1,'.......5 .4.....3','.......5 .4...3..');put(p,3,'6.7.5.76 6.7.5.7.','6.7.5.76 6.7.5.76');put(p,4,'..6..... ......6.','..6..... ......6.');
    notes(p,6,[[0,0,3,.9],[7,0,1],[10,4,3],[16,-2,3,.9],[23,-2,1],[26,2,2],[29,1,2]]);notes(p,7,[[3,[0,2,4,6],1,.7],[6,[0,2,4,6],2,.6],[19,[-2,0,2,4],1,.7],[22,[-2,0,2,4],2,.6]])}
  put(s.pats[1],5,'..5..4.. 5..4..5.','..5..4.. 5..45.5.')},
'Basement'(s){s.bpm=122;s.root=0;s.scale='Minor';
  const g=s.grooves;Object.assign(g[0],{tpl:'Offbeat lift',amt:.7,sh:55});Object.assign(g[1],{tpl:'Accents only',amt:0});Object.assign(g[2],{tpl:'MPC-style 58%'});Object.assign(g[3],{tpl:'Pushed',sl:-6});
  s.tracks.forEach((t,k)=>t.g=[1,1,1,0,0,2,2,3][k]);s.tracks[0].patch=preset(0,'Club');s.tracks[3].patch=preset(3,'Shaker');s.tracks[6].patch=preset(6,'Rubber');s.tracks[7].patch=preset(7,'House stab');s.tracks[6].fx=full(CP,{duck:.55});s.tracks[7].fx=full(CP,{dly:.4,rev:.3,duck:.4});s.tracks[2].fx=full(CP,{rev:.2});s.tracks[5].pan=.35;
  for(const p of s.pats.slice(0,2)){p.bars=2;put(p,0,'9...9... 9...9...','9...9... 9...9...');put(p,2,'....8... ....8...','....8... ....8...');put(p,3,'5676567656765676','5676567656765676');put(p,4,'..8...8. ..8...8.','..8...8. ..8...8.');put(p,5,'...6..5. .6..5...','...6..5. .6..5.4.');
    notes(p,6,[[2,0,1],[3,0,1,.6],[6,7,1],[10,0,1],[13,4,1,.7],[14,6,2],[18,-2,1],[19,-2,1,.6],[22,5,1],[26,-1,1],[29,3,1,.7],[30,6,2]]);notes(p,7,[[3,[0,2,4,6],1,.8],[9,[0,2,4,6],1,.65],[19,[-2,0,2,4],1,.8],[25,[-1,1,3,5],1,.65]])}
  s.pats[1].s[2].fill(null);put(s.pats[1],1,'....8... ....8..4','....8... ....8.45');s.pats[1].s[6].fill(null)},
'Slow drip'(s){s.bpm=142;s.root=1;s.scale='Phrygian';
  const g=s.grooves;Object.assign(g[0],{tpl:'Accents only',amt:.8});Object.assign(g[1],{tpl:'Behind the beat',amt:.6});Object.assign(g[2],{tpl:'Wonky',amt:.5});Object.assign(g[3],{tpl:'MPC-style 54%'});
  s.tracks.forEach((t,k)=>t.g=[-1,1,1,0,0,2,-1,1][k]);s.tracks[0].patch=preset(0,'Knock');s.tracks[1].patch=preset(1,'Crisp 909');s.tracks[4].patch=preset(4,'Sizzle');s.tracks[5].patch=preset(5,'Blip');s.tracks[6].patch=preset(6,'808 glide');s.tracks[7].patch=preset(7,'Glass bell');s.tracks[6].vol=.6;s.tracks[6].fx=full(CP,{drive:.2});s.tracks[7].fx=full(CP,{dly:.45,rev:.5});s.tracks[5].fx=full(CP,{dly:.4});
  for(const p of s.pats.slice(0,2)){p.bars=2;put(p,0,'9......8 ..8.....','9..8.... ..8..7..');put(p,2,'........ 9.......','........ 9.......');put(p,1,'........ 7.......','........ 7.....3.');put(p,3,'8.7.8.77 8.7.8.7.','8.7.8777 8.7.8.77');put(p,4,'','.......... ....6.');
    notes(p,6,[[0,0,6,.9],[7,0,3],[10,1,5],[16,0,3,.9],[19,0,6],[26,4,3],[29,-1,3]]);notes(p,7,[[0,7,3,.7],[3,9,3,.6],[6,8,4,.7],[12,4,4,.5],[16,7,3,.7],[19,9,3,.6],[22,11,6,.7]])}
  put(s.pats[1],5,'...5..4. .5..4...','...5..4. .5..4.54')}};
const starter=n=>{const s=blank();s.name=n;STARTERS[n](s);return s};
