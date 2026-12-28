// Effect settings for each track and for the whole groove.
const CP={filt:N('Filter',-1,1,0,v=>Math.abs(v)<.03?'Open':v<0?'Low '+hz(fHz(v)):'High '+hz(fHz(v))),drive:N('Drive',0,1,0),comp:N('Compressor',0,1,0),duck:N('Duck to kick',0,1,0),dly:N('Send to delay',0,1,0),rev:N('Send to reverb',0,1,0),cho:N('Send to chorus',0,1,0)};
const fHz=v=>v<0?18000*Math.pow(80/18000,-v):20*Math.pow(6000/20,v);
const DT=[1,4/3,2,8/3,3,4];
const XP={dt:O('Delay time',['1/16','1/8 triplet','1/8','1/4 triplet','Dotted 1/8','1/4'],4),df:N('Delay feedback',0,.88,.4),dc:N('Delay tone',400,9000,2800,hz,1),dl:N('Delay level',0,1,.7),rs:N('Reverb size',.3,6,1.8,sec,1),rc:N('Reverb tone',600,12000,4500,hz,1),rl:N('Reverb level',0,1,.7),cr:N('Chorus rate',.1,5,.7,v=>v.toFixed(1)+' Hz',1),cd:N('Chorus depth',0,1,.5),glue:N('Glue compressor',0,1,.3),md:N('Master drive',0,1,.1),vol:N('Master volume',0,1,.8)};
