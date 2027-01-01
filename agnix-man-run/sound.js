// Every sound is made here from noise and tones, so nothing is borrowed. Each maker takes (ctx, out, time, pan).
const SND=(()=>{
let NB=null;
const noise=c=>{if(!NB||NB.rate!==c.sampleRate){const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);let s=7;for(let i=0;i<d.length;i++){s=(s*16807)%2147483647;d[i]=s/1073741823-1}NB={b,rate:c.sampleRate}}return NB.b};
const env=(c,o,t,a,d,g)=>{const n=c.createGain();n.gain.setValueAtTime(0.0001,t);n.gain.exponentialRampToValueAtTime(g,t+a);n.gain.exponentialRampToValueAtTime(0.0001,t+a+d);n.connect(o);return n};
const hiss=(c,o,t,{a=.005,d=.2,g=.3,f=1000,f2=f,q=1,type='bandpass',off=0})=>{const s=c.createBufferSource();s.buffer=noise(c);s.loop=true;const b=c.createBiquadFilter();b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+a+d);s.connect(b);b.connect(env(c,o,t,a,d,g));s.start(t,(off+t*.37)%1.5);s.stop(t+a+d+.05)};
const tone=(c,o,t,{a=.004,d=.2,g=.3,f=200,f2=f,type='sine'})=>{const s=c.createOscillator();s.type=type;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(f2,t+a+d);s.connect(env(c,o,t,a,d,g));s.start(t);s.stop(t+a+d+.05)};
const crackle=(c,o,t,n,span,g)=>{for(let i=0;i<n;i++){const u=t+span*((i*.618)%1);hiss(c,o,u,{a:.001,d:.012+.02*((i*.37)%1),g:g*(.4+.6*((i*.71)%1)),f:2200+3800*((i*.29)%1),q:2.5,off:i*.13})}};
const S={
 step:(c,o,t)=>{tone(c,o,t,{d:.06,g:.16,f:120,f2:55});hiss(c,o,t,{a:.002,d:.045,g:.10,f:1900,f2:700,q:.8});hiss(c,o,t+.02,{a:.01,d:.07,g:.035,f:4200,q:.7,off:.4})},
 jump:(c,o,t)=>{hiss(c,o,t,{a:.03,d:.24,g:.20,f:500,f2:1700,q:1.1});tone(c,o,t,{d:.12,g:.12,f:150,f2:300,type:'triangle'})},
 flip:(c,o,t)=>{for(let i=0;i<2;i++)hiss(c,o,t+i*.15,{a:.06,d:.13,g:.22,f:700+i*300,f2:2400,q:1.6,off:i})},
 land:(c,o,t)=>{tone(c,o,t,{d:.16,g:.42,f:130,f2:42});hiss(c,o,t,{d:.10,g:.18,f:900,f2:300,q:.6});hiss(c,o,t+.02,{a:.02,d:.16,g:.06,f:3800,q:.6})},
 fire:(c,o,t)=>{hiss(c,o,t,{a:.03,d:.42,g:.42,f:260,f2:900,q:.7});hiss(c,o,t+.01,{a:.02,d:.25,g:.16,f:2600,f2:1200,q:.8});tone(c,o,t,{a:.02,d:.3,g:.26,f:95,f2:60});crackle(c,o,t+.05,8,.35,.10)},
 boom:(c,o,t)=>{hiss(c,o,t,{a:.004,d:.55,g:.55,f:900,f2:110,q:.5,type:'lowpass'});tone(c,o,t,{d:.4,g:.5,f:120,f2:34});crackle(c,o,t+.03,16,.5,.13)},
 wood:(c,o,t)=>{for(let i=0;i<7;i++){const u=t+i*.035*(1+.5*((i*.7)%1));tone(c,o,u,{d:.05,g:.22,f:260+190*((i*.62)%1),f2:140,type:'triangle'});hiss(c,o,u,{a:.001,d:.05,g:.25,f:1200+900*((i*.41)%1),q:3,off:i*.2})}},
 zap:(c,o,t)=>{crackle(c,o,t,22,.32,.32);for(let i=0;i<3;i++)tone(c,o,t+i*.05,{a:.002,d:.09,g:.13,f:1400-i*300,f2:90,type:'sawtooth'});hiss(c,o,t,{d:.3,g:.20,f:5200,f2:2400,q:.7})},
 hurt:(c,o,t)=>{tone(c,o,t,{d:.22,g:.30,f:240,f2:80,type:'triangle'});hiss(c,o,t,{d:.12,g:.25,f:700,f2:250,q:.7})},
 orb:(c,o,t,k=0)=>{const f=[523.25,587.33,698.46,783.99,880,1046.5][k%6];tone(c,o,t,{a:.003,d:.45,g:.13,f});tone(c,o,t,{a:.003,d:.22,g:.06,f:f*2.76});tone(c,o,t+.05,{a:.003,d:.4,g:.07,f:f*1.5})},
 lamp:(c,o,t)=>{hiss(c,o,t,{a:.001,d:.02,g:.16,f:3000,q:2});tone(c,o,t+.01,{a:.05,d:.5,g:.030,f:100,type:'sawtooth'});tone(c,o,t+.03,{a:.01,d:.35,g:.030,f:1318})},
 bolt:(c,o,t)=>{crackle(c,o,t,14,.22,.26);tone(c,o,t,{a:.01,d:.35,g:.16,f:900,f2:140,type:'sawtooth'});hiss(c,o,t,{a:.02,d:.35,g:.24,f:2600,f2:800,q:1})},
 fizz:(c,o,t)=>{hiss(c,o,t,{a:.004,d:.35,g:.20,f:6000,f2:2500,q:.8});tone(c,o,t,{d:.25,g:.10,f:620,f2:480,type:'square'})},
 clash:(c,o,t)=>{S.boom(c,o,t);tone(c,o,t,{d:.5,g:.12,f:430,f2:405,type:'square'});tone(c,o,t,{d:.7,g:.10,f:1137});S.zap(c,o,t+.04)},
 fall:(c,o,t)=>{tone(c,o,t+.30,{d:.5,g:.6,f:90,f2:30});hiss(c,o,t+.30,{d:.4,g:.35,f:600,f2:120,q:.5});for(let i=0;i<5;i++)tone(c,o,t+.3+i*.07,{d:.18,g:.09,f:700+i*233,f2:640+i*200,type:'square'});crackle(c,o,t,26,1.2,.18)},
 bright:(c,o,t)=>{hiss(c,o,t,{a:.5,d:.9,g:.20,f:400,f2:5000,q:.8});[261.6,329.6,392,523.3,659.3].forEach((f,i)=>tone(c,o,t+.25+i*.07,{a:.02,d:1.6,g:.10,f,type:'triangle'}))},
 win:(c,o,t)=>{[[0,293.7],[.16,370],[.32,440],[.48,587.3],[.80,554.4],[.96,587.3]].forEach(([u,f],i)=>{const d=i>4?1.4:.28;tone(c,o,t+u,{a:.01,d,g:.15,f,type:'sawtooth'});tone(c,o,t+u,{a:.01,d,g:.13,f:f/2,type:'triangle'})});tone(c,o,t+.96,{d:.7,g:.4,f:110,f2:45})},
 lose:(c,o,t)=>{[[0,293.7],[.25,277.2],[.5,220]].forEach(([u,f])=>tone(c,o,t+u,{a:.02,d:.5,g:.15,f,type:'triangle'}))},
 tap:(c,o,t)=>tone(c,o,t,{d:.07,g:.12,f:660,f2:880})};
// music: our own loop, 4 bars of 8 at 132 beats a minute; hand drum, bass, plucked string. lvl 0 run, 1 boss
const Q=60/132/2, D=146.83, sc=[0,1,4,5,7,8,11,12], hz=n=>D*2**((sc[((n%7)+7)%7]+12*Math.floor(n/7))/12);
const TUNE=[[7,,8,7,,5,4,,],[4,5,,7,,8,7,,],[9,,8,7,8,,7,5],[4,,5,3,,1,0,,]], TUNE2=[[0,,0,1,,0,4,3],[0,,0,1,,3,4,5],[7,,7,8,,7,5,4],[3,4,3,1,,1,0,,]], BASS=[0,0,-3,-2];
const pluck=(c,o,t,f,g,d)=>{const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(f*9,t);lp.frequency.exponentialRampToValueAtTime(f*1.6,t+d);lp.connect(o);tone(c,lp,t,{a:.003,d,g,f,type:'sawtooth'});tone(c,lp,t,{a:.003,d:d*.7,g:g*.5,f:f*2.003,type:'triangle'})};
const bar=(c,o,t,b,lvl)=>{for(let i=0;i<8;i++){const u=t+i*Q;
  if('10010010'[i]==='1')tone(c,o,u,{a:.002,d:.20,g:.42,f:i?92:78,f2:46});            // low skin
  if('00101011'[i]==='1'||(b%4===3&&i>3))tone(c,o,u,{a:.001,d:.07,g:.13,f:330,f2:250,type:'triangle'}),hiss(c,o,u,{a:.001,d:.03,g:.07,f:1500,q:2,off:i*.1}); // high skin
  hiss(c,o,u,{a:.001,d:i%2?.03:.05,g:i%2?.022:.04,f:8000,q:.8,off:i*.17});
  if(i%2===0||lvl)pluck(c,o,u,hz(BASS[b%4]-7+(i===6?1:0)),lvl?.12:.10,Q*1.5);
  const n=(lvl?TUNE2:TUNE)[b%4][i];if(n!==undefined&&(lvl||b%8>1)){pluck(c,o,u,hz(n+(lvl?0:0)),.085,.34);if(b%8>5)pluck(c,o,u,hz(n+7),.03,.25)}}
  if(b%4===0)[0,4].forEach(n=>tone(c,o,t,{a:.4,d:Q*30,g:.028,f:hz(n-7),type:'sawtooth'}))};
return{S,bar,BAR:Q*8}})();
