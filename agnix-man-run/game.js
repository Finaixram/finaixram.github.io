'use strict';
// Agnix Man Run. World units are metres; z is up from the lane he runs in. Art lives in a/ and atlas.json, so new art only means new atlases.
const $=i=>document.getElementById(i), Qs=new URLSearchParams(location.search), TEST=Qs.has('test');
const BD=document.createElement('canvas'),BG=BD.getContext('2d');
const cv=$('c');let g=cv.getContext('2d',{alpha:false});
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}, TAU=Math.PI*2;
let seed=11; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}, rr=(a,b)=>a+(b-a)*rnd();
const HU=1.62, SU=1.22, CYC=1.18*HU, GR=21, V0=8.0, LANE=.80;      // his height, Static's scale, metres per run cycle, gravity, jump speed, lane below the kerb
let VG,SK, A, IM={}, W=0, H=0, S=60, kerb=0, port=false, heroX=.24;
const img=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>(i.decode?i.decode():Promise.resolve()).catch(()=>{}).then(()=>ok(i));i.onerror=no;i.src=u});
async function load(){
  A=await (await fetch('a/atlas.json?v=3')).json(); const L=[];
  for(const w of['hero','static','props'])for(let i=0;i<A[w].pages;i++)L.push([w+i]);
  for(const k in A.fx)L.push([k]);
  for(const m of['dark','lit'])for(let i=0;i<A.street[m].n;i++)L.push([m+i]);
  if(port)for(const q of A.walls)for(const m of['dark','lit'])L.push(['w_'+q.n+'_'+m]);
  let n=0; await Promise.all(L.map(async([k])=>{IM[k]=await img('a/'+k+'.webp?v=3');n++;$('go').textContent='Loading '+Math.round(100*n/L.length)+'%'}));
  LS=A.street.len/14; $('go').textContent='Play'; $('go').disabled=false;
}
let DQ=(navigator.deviceMemory||8)<=4?1.5:2; function size(){const d=Math.min(devicePixelRatio||1,DQ), w=innerWidth,h=innerHeight; W=cv.width=Math.round(w*d);H=cv.height=Math.round(h*d); const was=port;port=h>w;if(was!==port){pause(true);walls()} S=port?Math.max(W/6.9,H/15.4):Math.max(H/7.1,W/17); kerb=port?H*.695:H-1.28*S; heroX=port?.18:.24; VG=SK=null; g.imageSmoothingQuality='high'}
// the painted walls have a layout of their own for an upright phone; it loads when the phone is upright
function walls(){if(port&&A&&A.walls&&mode!=='load')for(const q of A.walls)for(const m of['dark','lit']){const k='w_'+q.n+'_'+m;if(!IM[k])img('a/'+k+'.webp?v=3').then(i=>IM[k]=i).catch(()=>{})}}
// ---------- level: x in metres
const LV=[['say',4,'jump'],['bar',13],['orbs',12.2,1],['bar',22],['orbs',21.2,1],['say',24,'fire'],['cr',33],['cr',42],['say',44.5,'spark'],['ob',55],['pud',63],['orbs',62.2,1],
 ['bar',71],['cr',78.5],['ob',86],['say',88.2,'double'],['pud2',98.6],['orbs',97.2,2],['pud',108],['ob',113.5],['bar',120],['cr',126.5],['pud2',135],['orbs',133.6,2],['ob',143.5],['bar',149.5],['ob',155.5],['cr',162]], END=171, CP=[0,88,END];
const SAY={jump:['Tap the left side to jump','Press Space to jump'],fire:['Tap the right side to throw fire','Press F to throw fire'],spark:['Burn the lightning before it reaches you','Burn the lightning before it reaches you'],double:['Jump, then tap again in the air','Jump, then press Space again in the air']};
let touch=matchMedia('(pointer:coarse)').matches;
// ---------- state
let LS=8.4, mode='load', T=0, h, st, ob, fb, bolts, P, FL, orbs, front, cam, shake, freeze, score=0, cpScore=0, cp=0, lastLamp, flash, sweep, evs=[], barT='', K=0;
function reset(c){
  cp=c; score=cpScore; const x=CP[c];
  h={x,z:0,vz:0,v:4.8,s:'run',wf:0,sk:null,t:0,ph:0,inv:c?1:0,hp:3,cd:0,air:false,lf:0,dbl:false,p0:0,want:0};
  st=null; fb=[];bolts=[];P=[];FL=[];orbs=[];ob=[];front=x+W/S*.34;cam=x-heroX*W/S;shake=0;freeze=0;lastLamp=Math.floor(x/LS);flash=0;sweep=0;
  for(const o of LV){const[k,X,n]=o;if(X<x+(c&&k!=='say'?5:0))continue;
    if(k==='orbs'){const m=n===2?7:5;for(let i=0;i<m;i++){const u=i/(m-1);orbs.push({x:X-.6+u*(n===2?4.6:2.7),z:1.0+(n===2?1.35:1.05)*Math.sin(Math.PI*u),k:i})}}
    else ob.push({k,x:X,n,hp:1,s:rr(0,9)})}
  // light sparks on the ground stretches
  for(const a of[17.2,37.5,46,67,75,82.4,103,117,130.6,140,147])if(a>x+3)for(let i=0;i<3;i++)orbs.push({x:a+i*.62,z:.85,k:i});
  hud();
}
function hud(){$('hearts').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 24 28" class="${i<h.hp?'':'off'}"><path fill="#ff6a13" d="M13 1c1 5-2 6.500-4 9.500-1-1.200-1.300-2.400-1.300-3.600C5 10 3 13.300 3 17c0 6 4.300 10 9 10s9-4 9-10c0-3.600-1.800-6.300-3.400-8.400-.2 2-1.100 3.200-2.300 4C15.900 8.700 15.800 4 13 1z"/><path fill="#ffe08a" d="M12.300 13c.4 2.700-3.600 4.300-3.600 8 0 2.600 1.600 4.300 3.500 4.300s3.500-1.700 3.500-4.200c0-3-2.600-4.500-3.400-8.100z"/></svg>`).join('');$('score').textContent=score}
function say(t,d=2.6){$('say').textContent=t;$('say').classList.add('on');say.t=d}
function bar(){const b=st&&st.on;const n=b?'Static':'Lights back',w=b?st.hp/5:clamp(h.x/END,0,1);const k=n+Math.round(w*200);if(k!==barT){barT=k;$('barn').textContent=n;$('barb').style.width=w*100+'%';$('bar').classList.toggle('boss',!!b)}}
// ---------- sound
let AC,mst,mus,muted=(()=>{try{return localStorage.agnixMute==='1'}catch(e){return false}})(),nextBar=0,barN=0;
function audio(){if(TEST||AC)return;try{AC=new(window.AudioContext||webkitAudioContext)();const c=AC.createDynamicsCompressor();c.connect(AC.destination);mst=AC.createGain();mst.gain.value=.9;mst.connect(c);mus=AC.createGain();mus.gain.value=muted?0:.42;mus.connect(mst)}catch(e){}}
const snd=(n,k)=>{if(TEST)evs.push([+T.toFixed(3),n,k]);else if(AC&&!muted&&!document.hidden)SND.S[n](AC,mst,AC.currentTime+.005,k)};
function music(){if(TEST){if(mode==='play'&&T>=nextBar){evs.push([+nextBar.toFixed(3)||0,'bar',barN,st&&st.on?1:0]);nextBar+=SND.BAR;barN++}return}
  if(!AC)return; const on=mode==='play'&&!muted; if(!on){nextBar=0;return} if(!nextBar||nextBar<AC.currentTime-.2)nextBar=AC.currentTime+.08; if(nextBar<AC.currentTime+.25){SND.bar(AC,mus,nextBar,barN++,st&&st.on?1:0);nextBar+=SND.BAR}}
// ---------- particles
function pt(o){if(P.length<260)P.push(Object.assign({x:0,z:0,vx:0,vz:0,g:0,l:1,a:0,r:.05,k:'em',dr:.6,c:0},o))}
const embers=(x,z,n,v,c=0)=>{for(let i=0;i<n;i++){const a=rr(0,TAU),q=v*rr(.2,1);pt({x,z,vx:Math.cos(a)*q,vz:Math.sin(a)*q+v*.25,g:c?9:2.2,l:rr(.35,.95),r:rr(.015,.045),k:c?'sp':'em',c})}};
const fx=(k,x,z,s,f=30,o={})=>FL.push(Object.assign({k,x,z,s,f,t:0,vx:0,rot:0,fl:1},o));
// ---------- him
const sets=()=>A.hero.sets, low=(s,i)=>{const f=sets()[s].f[i];return f[6]-f[4]/A.hero.ppu}, G0=()=>low('run',0), G00=0;
const ending=()=>h.s==='stop'||h.s==='win'||!!st&&st.s==='fall';
function jump(){
  if(mode!=='play'||ending())return; h.want=.14;
}
function tryJump(){
  if(h.s==='hit'&&h.t<7)return; if(h.shot===false)shoot();
  if(!h.air){h.air=true;h.vz=V0;h.s='leap';h.lf=0;h.t=0;h.dbl=false;h.want=0;snd('jump');fx('dust',h.x-.15,.12,1.1,24,{vx:-.6});splash(h.x,5)}
  else if(!h.dbl){h.dbl=true;h.vz=7.3;h.s='flip';h.t=0;h.want=0;snd('flip');embers(h.x,h.z+.7,10,2.2)}
}
function fire(){if(mode!=='play'||ending())return;if(h.cd>0||(h.s==='hit'&&h.t<8)){h.wf=.2;return}h.wf=0;h.cd=.46;h.shot=false;
  if(h.air){h.s='air';h.t=0}else{const f=(h.ph/CYC%1)*24;h.p0=Math.round(f/4)%6;h.off=f-h.p0*4;if(h.off>12)h.off-=24;h.s='thr';h.t=0}}
const splash=(x,n)=>{for(let i=0;i<n;i++)pt({x:x+rr(-.1,.1),z:.03,vx:rr(-1.6,.6),vz:rr(.5,1.7),g:9,l:rr(.15,.32),r:rr(.008,.018),k:'wa'})};
const anc=(k,s=curSet(),i=curF())=>{const a=sets()[s][k];const p=a[i]||a[a.length-1];return[h.x+p[0]*HU,drawZ()+p[1]*HU]};
const curSet=()=>h.s==='thr'?'thr'+h.p0:h.s, curF=()=>h.s==='win'&&h.t>41?41-Math.round(6.5*(1-Math.cos((h.t-41)*.11))):h.s==='run'?Math.floor((h.ph/CYC%1)*24)%24:h.s==='leap'?clamp(Math.round(h.lf),0,17):clamp(Math.floor(h.t),0,sets()[curSet()].n-1);
function drawZ(){if(!h.air)return 0; const b=lerp(low('leap',0),low('leap',17),h.lf/17);return h.z-(b-G0())*HU}
function hurt(){if(h.inv>0||mode!=='play'||h.s==='stop')return;h.hp--;h.inv=1.7;flash=.5;shake=.35;freeze=.07;snd('zap');snd('hurt');embers(h.x+.2,h.z+.9,14,5,1);hud();
  if(h.hp<=0){h.s='lose';h.t=0;h.dead=0;h.air=false;h.z=0;mode='down';snd('lose')}else if(!h.air){h.s='hit';h.t=0}}
function hero(dt){
  h.inv-=dt;h.cd-=dt;h.want-=dt;h.wf-=dt; if(h.want>0)tryJump(); if(h.wf>0&&h.cd<=0)fire();
  let v=h.v; const cr=st&&st.s==='fall'&&st.x-h.x<6?2.2:lerp(4.9,5.9,clamp(h.x/END,0,1))*(port?.93:1); h.v=lerp(h.v,h.s==='hit'?3.0:cr,1-Math.exp(-dt*(h.s==='hit'?14:st&&st.s==='fall'?5:3)));
  if(h.s==='run'){h.ph+=v*dt}
  else if(h.s==='thr'){const n=30*v/(1.74*30*CYC/24);h.t+=n*dt;h.ph+=v*dt;if(!h.shot&&h.t>=5)shoot();if(h.t>=13.6){h.ph=CYC*((h.p0*4+h.t*1.74)%24)/24;h.s='run'}}
  else if(h.s==='land'){const L=sets().land;h.t+=24*v/(L.rate*CYC)*dt;h.ph=CYC*((L.run0+h.t*L.rate)%24)/24;if(h.t>=L.n-.2)h.s='run'}
  else if(h.s==='hit'){h.t+=30*dt;if(h.t>=13.5){h.s='run';h.ph=CYC*A.hero.match.hit/24}}
  else if(h.s==='lose'){h.t+=24*dt;v=Math.max(0,h.v*(1-h.t/11));if(h.t<11&&rnd()<.5)pt({x:h.x-.1,z:.05,vx:-rr(.5,2),vz:rr(.4,1.5),g:8,l:.4,r:.03,k:'em'});h.dead+=dt;if(h.dead>1.9&&mode==='down')over()}
  else if(h.s==='stop'){h.t+=45*dt;const a=sets().stop.travel,i=Math.min(h.t,a.length-1),j=Math.floor(i);h.x=h.sx+HU*lerp(a[j],a[Math.min(j+1,a.length-1)],i-j);v=0;if(h.t>=a.length+14){h.s='win';h.t=0;h.won=0}}
  else if(h.s==='win'){h.t+=30*dt;v=0}
  if(h.air){
    h.vz-=GR*dt;h.z+=h.vz*dt; const left=(h.vz+Math.sqrt(Math.max(0,h.vz*h.vz+2*GR*Math.max(h.z,0))))/GR;
    if(h.s==='flip'){h.t+=70*dt;h.lf=lerp(h.lf,8,1-Math.exp(-dt*14));if(h.t>=29.5)h.s='leap'}
    else h.lf=Math.min(17,h.lf+(17-h.lf)*Math.min(1,dt/Math.max(left,dt)));
    if(h.s==='air'){h.t+=30*dt;if(!h.shot&&h.t>=5)shoot();if(h.t>=13.5)h.s='leap'}
    if(h.z<=0&&h.vz<0){if(h.shot===false)shoot();h.z=0;h.air=false;h.vz=0;h.s='land';h.t=0;snd('land');fx('dust',h.x+.1,.14,1.5,26,{vx:.8});splash(h.x,9);shake=Math.max(shake,.07)}
  }
  h.x+=v*dt;
  if(!h.air&&(h.s==='run'||h.s==='thr'||h.s==='hit'||h.s==='land')){if(Math.floor(h.ph/CYC*2+.24)!==h.fs){h.fs=Math.floor(h.ph/CYC*2+.24);snd('step');splash(h.x+.05,3)}}
  if(rnd()<dt*16){const e=anc(rnd()<.5?'crown':'hem'+Math.floor(rnd()*5));pt({x:e[0],z:e[1],vx:h.v*.35+rr(-.6,.2),vz:rr(.4,1.5),g:-1,l:rr(.4,1),r:rr(.010,.026)})}
}
function shoot(){h.shot=true;const a=anc('handR');fb.push({x:a[0]+.06,z:a[1],vx:h.v+8.5,t:0,z0:a[1]});snd('fire');embers(a[0]+.2,a[1],8,2.6);shake=Math.max(shake,.04)}
// ---------- things in the road
const box=o=>o.k==='bar'?[.45,.52]:o.k==='cr'?[.62,1.25]:o.k==='ob'?[.30,0]:o.k==='pud'?[1.0,.12]:[1.95,.12];
function things(dt){
  for(const o of ob){ if(o.dead)continue; const d=o.x-h.x;
    if(o.k==='say'){if(d<0){o.dead=1;say(SAY[o.n][touch?0:1],o.n==='double'?2:2.6)}continue}
    if(o.k==='ob'&&d<11)o.x-=(port?.6:1.5)*dt;
    if(d>4||d<-3)continue; const[w,t]=box(o);
    if(o.k==='ob'){const z=1.05+.12*Math.sin(T*3+o.s);o.z=z;if(Math.abs(d)<.52&&h.z<z+.25&&h.z+1.5>z-.2){hurt();pop(o,1)}}
    else if(o.k==='pud'||o.k==='pud2'){if(Math.abs(d)<w&&h.z<.12)hurt()}
    else if(Math.abs(d)<w+.16&&h.z<t){hurt();if(o.k==='cr')smash(o);else{o.dead=1;o.fly={vx:6,vz:4,r:0,z:0}}}
  }
  for(const o of ob)if(o.fly){const f=o.fly;f.vz-=18*dt;o.x+=f.vx*dt;f.z+=f.vz*dt;f.r+=5*dt;if(f.z<0){f.z=0;f.vz=Math.abs(f.vz)*.35;f.vx*=.5;if(!f.hit)snd('wood');f.hit=1}}
  for(const q of orbs){if(q.got)continue;const zz=q.z,d=Math.hypot(q.x-h.x-.1,zz-(h.z+.85));if(d<.80){q.got=1;score+=10;snd('orb',q.k);embers(q.x,zz,5,1.6);$('score').textContent=score}}
}
function pop(o,q){o.dead=1;fx('burst',o.x,o.z||1.05,2.0,34);embers(o.x,o.z||1.05,16,5,1);snd('boom');if(!q)add(50)}
const add=n=>{score+=n;$('score').textContent=score};
function smash(o){o.dead=1;snd('wood');for(let i=0;i<13;i++)pt({x:o.x+rr(-.5,.5),z:rr(.15,1.3),vx:rr(-1,6.5),vz:rr(1,6.5),g:15,l:rr(.8,1.4),r:1,k:'plank'+(i%4),rot:rr(0,6),vr:rr(-11,11),b:1});fx('dust',o.x,.4,2.6,20)}
function balls(dt){
  for(const f of fb){f.t+=dt;f.x+=f.vx*dt;f.z=lerp(f.z0,.98,sm(f.t*2.6));if(rnd()<dt*34)pt({x:f.x-.3,z:f.z+rr(-.12,.12),vx:f.vx*.3,vz:rr(-.3,1.2),g:-.6,l:rr(.25,.6),r:rr(.012,.03)});
    for(const o of ob){if(o.dead||f.dead)continue;if(o.k==='ob'&&Math.abs(o.x-f.x)<.5){f.dead=1;pop(o);shake=.12}else if(o.k==='cr'&&Math.abs(o.x-f.x)<.65){f.dead=1;fx('burst',o.x-.2,.95,2.5,32);snd('boom');smash(o);add(30);shake=.16;freeze=.035}}
    for(const b of bolts)if(!b.dead&&!f.dead&&b.k==='hi'&&Math.abs(b.x-f.x)<.6){b.dead=f.dead=1;fx('burst',b.x,b.z,2.0,34);embers(b.x,b.z,18,6,1);snd('clash');add(40);shake=.12}
    if(st&&!f.dead&&st.s==='fall'&&f.x>st.x-.3&&f.x<st.x+1){f.dead=1;fx('burst',st.x,Math.max(.5,1.1-st.t*.04),2.0,32);embers(st.x,.8,12,4)}
    if(st&&!f.dead&&st.s!=='fall'&&f.x>st.x-.35){f.dead=1;if(st.open)hitStatic(f);else{snd('fizz');embers(st.x-.6,1.2,12,4,1);st.sh=.4}}
    if(f.x>cam+W/S+2)f.dead=1}
  fb=fb.filter(f=>!f.dead)}
// ---------- Static
const SS=()=>A.static.sets, sCYC=()=>SS().run.D*SU;
function boss(dt){
  if(!st){if(mode==='play'&&h.x>END-3){st={x:cam+W/S+1.2,s:'run',t:0,ph:0,hp:5,v:h.v,on:true,next:1.3,open:false,n:0,sh:0};say('Jump the low lightning, burn the high one, then hit him',3.4);cp=2;cpScore=score;snd('zap')}return}
  const gap=st.x-h.x, view=W/S*(1-heroX), want=Math.min(view-1.5,7.6); st.sh-=dt;
  if(st.s==='fall'){st.t+=30*dt;const v=Math.max(0,st.v*(1-st.t/16));st.x+=v*dt;if(st.t<14&&rnd()<.7)pt({x:st.x-.3,z:.05,vx:-rr(0,2),vz:rr(.5,3),g:9,l:.4,r:.02,k:'sp',c:1});
    if(st.t>11&&!st.kn){st.kn=1;snd('wood');fx('dust',st.x+.2,.1,1.6,24);shake=.1}
    if(st.t>27&&!st.down){st.down=1;shake=.3;fx('dust',st.x,.2,3,20);splash(st.x,14)}
    if(!st.free&&st.t>44){st.free=1;sweep=.01;snd('bright');flash=.0}
    if((h.s==='run'||h.s==='land')&&!h.air&&mode==='play'){const tr=sets().stop.travel;const d=tr[tr.length-1]*HU;if(gap<d+1.7){h.s='stop';h.t=0;h.sx=h.x;$('pj').hidden=$('pf').hidden=true}}
    return}
  if(mode!=='play'){st.v=lerp(st.v,6,dt*2);st.x+=st.v*dt;st.ph+=st.v*dt;st.s='run';return}
  st.v=h.v+clamp((want-gap)*1.1,-2.6,1.6); if(st.s==='hit')st.v=Math.max(st.v,h.v*.8)+(st.t<7?1.5:-.8); st.x+=st.v*dt;
  if(st.open&&(st.ot+=dt)>2.1)st.open=false;
  const fr=st.ph/sCYC()*24;
  if(st.s==='run'){st.ph+=st.v*dt;st.next-=dt;const f2=st.ph/sCYC()*24;if(st.next<=0&&gap<want+1.4&&Math.floor(f2/24)!==Math.floor(fr/24)){st.s='back';st.t=0;st.shot=0;st.open=false;st.k='lhllhhlh'[st.n%8]==='l'?'lo':'hi'}}
  else if(st.s==='back'){st.t+=st.v*dt/sCYC()*24/1.36;if(!st.shot&&st.t>=8.5){st.shot=1;const a=SS().back.handR[9],k=st.k;st.n++;bolts.push({k,x:st.x+a[0]*SU-.2,z:a[1]*SU,z0:a[1]*SU,t:0,s:rr(0,9)});snd('bolt');st.open=true;st.ot=0;st.next=st.hp<=2&&st.n%2?.05:rr(.7,1.1);embers(st.x+a[0]*SU,a[1]*SU,10,4,1)}if(st.t>=16.9){st.s='run';st.ph=sCYC()*((st.t*1.36)%24)/24}}
  else if(st.s==='hit'){st.t+=23*dt;if(st.t>=16.6){st.s='run';st.ph=sCYC()*SS().hit.run1/24}}
  for(const b of bolts){if(b.dead)continue;b.t+=dt;b.x+=(h.v-(port?3.7:6.0))*dt;b.z=lerp(b.z0,b.k==='lo'?.30:1.12,sm(b.t*3));const d=b.x-h.x;
    if(Math.abs(d)<.42&&(b.k==='lo'?h.z<.50:h.z<1.35)){b.dead=1;hurt();fx('burst',b.x,b.z,1.2,40)}if(d<-3)b.dead=1}
  bolts=bolts.filter(b=>!b.dead);
}
function hitStatic(f){st.hp--;st.open=false;st.next=.5;st.s='hit';st.t=0;snd('clash');fx('burst',f.x+.2,f.z+.2,2.9,30);embers(f.x,f.z,20,6,1);embers(f.x,f.z,14,4);shake=.24;freeze=.075;add(100);
  if(st.hp<=0){st.s='fall';st.t=0;st.on=false;bolts=[];snd('fall');add(300);h.inv=9;$('bar').classList.remove('boss')}}
// ---------- flow
function step(dt){
  if(mode==='pause'||mode==='load')return; T+=dt; if(say.t>0&&(say.t-=dt)<=0)$('say').classList.remove('on');
  if(freeze>0){freeze-=dt;return}
  if(mode==='title'){h.ph+=4.8*dt;h.x+=4.8*dt;h.s='run';if(rnd()<dt*14){const e=anc('crown');pt({x:e[0],z:e[1],vx:2,vz:1,g:-1,l:.7,r:.02})}}
  else{hero(dt);things(dt);boss(dt);balls(dt)}
  shake*=Math.exp(-dt*7);flash=Math.max(0,flash-dt*1.6);
  cam=h.x-heroX*W/S+(st&&st.s==='fall'?1:0)*0;
  if(sweep>0)sweep+=dt;front=Math.max(front,h.x+W/S*.34+(sweep>0?sweep*sweep*16:0));
  {const L=A.street.len,b=Math.floor((h.x+2.6)/L)*L;for(const q of A.walls)if(h.x>b+q.x0-2.6&&h.x<b+q.x1&&front<b+q.x1+1.6)front=Math.min(b+q.x1+1.6,front+15*dt)} // a painted wall lights up whole as he reaches it
  const L=Math.floor(front/LS);if(L>lastLamp){if(!sweep||L-lastLamp<9){lastLamp=L;if(mode!=='title')snd('lamp');fx('glow',L*LS,3.4,5,1,{life:.8})}}
  for(const p of P){p.a+=dt;p.vz-=p.g*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;if(p.vr)p.rot+=p.vr*dt;if(p.z<.02&&(p.k==='sp'||p.b)){p.z=.02;p.vz=Math.abs(p.vz)*.35;p.vx*=.6;if(p.vr)p.vr*=.5}}
  P=P.filter(p=>p.a<p.l);for(const f of FL){f.t+=dt;f.x+=f.vx*dt}FL=FL.filter(f=>f.life?f.t<f.life:f.t*f.f<A.fx[f.k].n);
  if(mode==='play'){bar();for(let c=1;c<CP.length-1;c++)if(cp<c&&h.x>=CP[c]&&!h.air){cp=c;cpScore=score}
    if(h.s==='win'&&!h.wd&&h.t>9){h.wd=1;snd('win');embers(...anc('handR'),30,4)}if(h.s==='win'&&h.t>95){win()}}
  music();
}
const show=(id,on)=>$(id).classList.toggle('on',on), ui=on=>{$('hud').hidden=!on;$('pj').hidden=$('pf').hidden=!on||!touch};
function start(c){audio();if(AC&&AC.state==='suspended')AC.resume();for(const i of['title','lose','win','pause'])show(i,false);if(!c)cpScore=0;barN=0;nextBar=TEST?T:0;reset(c);ui(true);mode='play';barT='';say.t=.01}
function over(){mode='over';$('say').classList.remove('on');ui(false);$('losep').textContent=cp===2?'Static got away this time. Jump the low lightning, burn the high one, then hit him right after he throws.':'You lit '+Math.round(clamp(h.x/END,0,1)*100)+'% of it. You start again from where the light held.';show('lose',true)}
function win(){mode='won';ui(false);score+=100*h.hp;let b=0;try{b=+localStorage.agnixBest||0;if(score>b)localStorage.agnixBest=score}catch(e){}$('wins').textContent=score;$('winp').textContent=score>b?'Your best run yet.':'Your best is '+b+'.';show('win',true)}
let back=0;
function pause(on){if(on&&(mode==='play'||back)){clearTimeout(back);back=0;mode='pause';$('say').classList.remove('on');show('pause',true)}else if(!on&&mode==='pause'&&!back){show('pause',false);if(TEST){mode='play';return}
  let n=3;const t=()=>{if(!n){back=0;say('',.01);mode='play';return}say(''+n--,9);back=setTimeout(t,500)};t()}}
// ---------- drawing
const X=x=>(x-cam)*S, Y=z=>kerb+(LANE-z)*S;
const GL={};function glowS(c){if(GL[c])return GL[c];const q=document.createElement('canvas');q.width=q.height=128;const x=q.getContext('2d'),r=x.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,`rgba(${c},.9)`);r.addColorStop(.25,`rgba(${c},.42)`);r.addColorStop(.6,`rgba(${c},.10)`);r.addColorStop(1,`rgba(${c},0)`);x.fillStyle=r;x.fillRect(0,0,128,128);return GL[c]=q}
const WARM='255,150,50',HOT='255,214,140',BLUE='70,150,255',ICE='190,230,255';
function glow(x,z,r,c,a=1){g.globalAlpha=clamp(a,0,1);const R=r*S;g.drawImage(glowS(c),X(x)-R,Y(z)-R,2*R,2*R);g.globalAlpha=1}
function flat(x,r,c,a){g.globalAlpha=clamp(a,0,1);const R=r*S;g.drawImage(glowS(c),X(x)-R,Y(0)-R*.2,2*R,.4*R);g.globalAlpha=1}
function strip(m,x0,x1,a){ // street from world x0 to x1
  const q=A.street[m],k=S/q.ppm,L=A.street.len,y=kerb-A.street.top*S,hh=q.h*k;g.globalAlpha=a;
  for(let b=Math.floor(x0/L)*L;b<x1;b+=L)for(let i=0;i<q.n;i++){const w=Math.min(q.tw,q.w-i*q.tw),a0=b+i*q.tw/q.ppm,a1=a0+w/q.ppm;if(a1<x0||a0>x1)continue;const u=Math.max(a0,x0),v=Math.min(a1,x1),sx=(u-a0)*q.ppm,sw=(v-u)*q.ppm;const px=Math.round(X(u)),pe=Math.round(X(v));if(pe>px)g.drawImage(IM[m+i],sx,0,Math.max(sw,.5),q.h,px,y,pe-px,hh)}
  if(port)for(let b=Math.floor(x0/L)*L;b<x1;b+=L)for(const w of A.walls){const I=IM['w_'+w.n+'_'+m],u=Math.max(b+w.x0,x0),v=Math.min(b+w.x1,x1);if(!I||v<=u)continue;const f=I.width/(w.x1-w.x0),px=Math.round(X(u)),pe=Math.round(X(v));if(pe>px)g.drawImage(I,(u-b-w.x0)*f,0,(v-u)*f,I.height,px,y+w.y0*S,pe-px,(w.y1-w.y0)*S)}
  g.globalAlpha=1}
function street(){
  const x0=cam,x1=cam+W/S,y=kerb-A.street.top*S;
  if(y>0){if(!SK){SK=document.createElement('canvas');SK.width=W;SK.height=Math.ceil(y+2);const c=SK.getContext('2d'),s=c.createLinearGradient(0,0,0,y+S);s.addColorStop(0,'#050816');s.addColorStop(1,'#0c1530');c.fillStyle=s;c.fillRect(0,0,W,y+2);for(let i=0;i<40;i++){const a=(i*.618034)%1,b=(i*.381966*1.7)%1;c.fillStyle='rgba(200,220,255,'+(.25+.5*((i*.27)%1))+')';c.fillRect(a*W,b*y*.9,2,2)}}g.drawImage(SK,0,0)}
  strip('dark',x0,x1,1); const F=3.2, e=front;
  if(e-F>x0)strip('lit',x0,Math.min(e-F,x1),1);
  if(e>x0&&e-F<x1){ // the soft edge of the light: lit street through a fading mask
    const bw=Math.ceil(F*S),bh=Math.ceil(kerb+1.25*S);if(BD.width!==bw||BD.height!==bh){BD.width=bw;BD.height=bh}const g0=g,c0=cam;BG.globalCompositeOperation='source-over';BG.clearRect(0,0,bw,bh);const px=Math.round(X(e-F));
    cam=e-F;g=BG;strip('lit',e-F,e,1);g=g0;cam=c0;const m=BG.createLinearGradient(0,0,bw,0),f=.95+.05*Math.sin(T*31)*Math.sin(T*13);for(let i=0;i<=8;i++)m.addColorStop(i/8,`rgba(0,0,0,${(i?f:1)*sm(1-i/8)})`);BG.globalCompositeOperation='destination-in';BG.fillStyle=m;BG.fillRect(0,0,bw,bh);g.drawImage(BD,px,0)}
  const yb=Math.floor(kerb+1.17*S),bd=Math.floor(.55*S);if(yb<H){g.save();g.translate(0,yb);g.scale(1,-1);g.drawImage(cv,0,yb-bd,W,bd,0,-(H-yb),W,H-yb);g.restore();const s=g.createLinearGradient(0,yb,0,H);s.addColorStop(0,'#05060c00');s.addColorStop(1,'#05060ce6');g.fillStyle=s;g.fillRect(0,yb,W,H-yb)}
}
function melt(o,who,s,i){const q=o.sk||(o.sk={s,i,a:0,T});if(q.s!==s){q.os=q.s;q.oi=q.i;q.a=s==='flip'||s==='win'||s==='stop'?0:1;q.s=s;q.T=T}q.i=i;return q.a?Math.max(0,1-(T-q.T)/.06):0}
function spr(who,set,i,x,z,U,mir){const q=A[who],f=q.sets[set].f[i],k=U*S/q.ppu;if(mir){for(const[a,d]of[[.45,1.0],[.35,.7],[.35,.4]]){g.save();g.beginPath();g.rect(X(x)-3*S,Y(0),6*S,d*S);g.clip();g.globalAlpha=mir*a;g.translate(0,Y(0)+z*S*.8);g.scale(1,-.8);g.drawImage(IM[who+f[0]],f[1],f[2],f[3],f[4],X(x)+f[5]*U*S,-f[6]*U*S,f[3]*k,f[4]*k);g.restore()}}else g.drawImage(IM[who+f[0]],f[1],f[2],f[3],f[4],X(x)+f[5]*U*S,Y(z)-f[6]*U*S,f[3]*k,f[4]*k)}
function cell(k,i,x,z,s,{rot=0,ax=.5,ay=.5,a=1,sx=1}={}){const q=A.fx[k];i=Math.floor(i);if(i<0||i>=q.n)return;const w=s*S*sx,hh=s*S*q.h/q.w;g.globalAlpha=a;g.save();g.translate(X(x),Y(z));g.rotate(rot);g.drawImage(IM[k],(i%q.cols)*q.w,Math.floor(i/q.cols)*q.h,q.w,q.h,-w*ax,-hh*ay,w,hh);g.restore();g.globalAlpha=1}
let zs=1;const zr=()=>{zs=(zs*16807)%2147483647;return zs/2147483647-.5};
function arc(x0,z0,x1,z1,r,w=1,sd=1,al=1){zs=Math.floor(sd*997+Math.floor(T*24)*131)%2147483646+1;const n=9,p=[];for(let i=0;i<=n;i++){const u=i/n,e=Math.sin(Math.PI*u)*r;p.push([X(lerp(x0,x1,u)+zr()*2*e),Y(lerp(z0,z1,u)+zr()*2*e)])}
  g.lineJoin='round';for(const[c,b]of[['rgba(40,110,255,'+.28*al+')',.10],['rgba(110,190,255,'+.7*al+')',.035],['rgba(240,250,255,'+al+')',.014]]){g.strokeStyle=c;g.lineWidth=b*w*S;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()}}
function sparkBall(x,z,r,sd){glow(x,z,r*4.2,BLUE,.75);glow(x,z,r*1.7,ICE,1);for(let i=0;i<6;i++){const a=i*TAU/6+T*2.4+sd,q=r*(1.5+.5*Math.sin(T*17+i*2+sd));arc(x,z,x+Math.cos(a)*q,z+Math.sin(a)*q,r*.34,.75,sd+i)}flat(x,r*5,BLUE,.35)}
const prop=(k,x,z,rot=0)=>{const f=A.props.f[k],q=S/A.props.ppu;g.save();g.translate(X(x),Y(z));if(rot)g.rotate(rot);g.drawImage(IM.props0,f[1],f[2],f[3],f[4],f[5]*S,-f[6]*S,f[3]*q,f[4]*q);g.restore()};
const shadow=(x,z,w)=>{const k=1/(1+z*1.1);g.fillStyle='rgba(0,0,0,'+.34*k+')';g.beginPath();g.ellipse(X(x),Y(.0),w*S*k,w*S*.12*k,0,0,TAU);g.fill();g.fillStyle='rgba(0,0,0,'+.25*k+')';g.beginPath();g.ellipse(X(x),Y(.0),w*.6*S*k,w*S*.07*k,0,0,TAU);g.fill()};
const add_=f=>{g.globalCompositeOperation='lighter';f();g.globalCompositeOperation='source-over'};
function drawHero(){
  const s=curSet(),i=curF(),z=drawZ(),x=h.x;shadow(x-.05,h.air?h.z:Math.max(0,low(s,i)-G00)*HU*2.5,.46);
  const c=anc('crown'),run=h.air||mode==='title'||mode==='play'&&h.s!=='stop'&&h.s!=='win'; const tilt=h.s==='flip'?Math.atan2(anc('crownup')[0]-c[0],anc('crownup')[1]-c[1]):0, fr=Math.floor(T*30)%28;
  g.save();spr('hero',s,i,x,z,HU,.20);g.restore();
  add_(()=>{flat(x,1.5,WARM,.42/(1+h.z));glow(c[0],c[1]+.05,.95,WARM,.38);
    for(const[dx,sz,o]of[[-.17,.36,5],[.02,.46,0],[.19,.34,13]])cell('flame',(fr+o)%28,c[0]+dx*Math.cos(tilt),c[1]-.10-dx*Math.sin(tilt),sz,{rot:tilt+(run?-.50:-.06)+.08*Math.sin(T*9+o),ay:.87,a:.95})});
  const ml=melt(h,'hero',s,i);if(ml>0){g.save();g.beginPath();g.rect(X(x)-2*S,Y(z+.95),1.80*S,1.1*S);g.clip();g.globalAlpha=ml;spr('hero',h.sk.os,h.sk.oi,x,z,HU);g.restore()} // the cape behind him melts from the old move into the new one
  spr('hero',s,i,x,z,HU);
  add_(()=>{for(let j=0;j<5;j++){const p=anc('hem'+j);cell('flame',(fr+j*6)%28,p[0],p[1]-.03,.21+.05*(j%2),{rot:run?-1.0+.12*j:-.15,ay:.87,a:.85})}
    if((h.s==='thr'||h.s==='air')&&h.t<5.2){const p=anc('handR'),q=clamp(h.t/4,0,1);cell('flame',(fr*2)%28,p[0],p[1]-.05,.45*q+.1,{rot:-.3,ay:.85});glow(p[0],p[1],.55*q,HOT,.8*q)}
    if(h.s==='win'&&h.t>8){const p=anc('handR'),q=sm((h.t-8)/8);cell('flame',(fr*2)%28,p[0],p[1]-.06,.62*q,{rot:-.05,ay:.86});cell('flame',(fr+9)%28,p[0],p[1]-.06,.42*q,{rot:.12,ay:.86});glow(p[0],p[1]+.1,.7*q,WARM,.6)}
    if(h.inv>0&&h.s!=='stop'&&h.s!=='win'&&!(st&&st.s==='fall')){const a=clamp(h.inv/1.7,0,1)*.9;for(let j=0;j<4;j++){const y0=z+.3+j*.36;arc(x-.28+zr()*.2,y0,x+.32,y0+.2,.14,.55,j+3,a)}}
  });
}
function drawStatic(){if(!st||X(st.x)>W+2*S)return;const dn=st.s==='fall'&&st.t>=SS().fall.n,s=dn?'down':st.s,i=dn?Math.floor((st.t-SS().fall.n)*.42+18)%24:s==='run'?Math.floor(st.ph/sCYC()*24)%24:clamp(Math.floor(st.t),0,SS()[s].n-1),q=SS()[s],an=k=>[st.x+q[k][i][0]*SU,q[k][i][1]*SU],fell=st.s==='fall',alive=!fell||st.t<26+8*Math.sin(st.t);
  {const f=q.f[i];const fl=st.s==='fall'?sm((st.t-8)/16):0;shadow(st.x+.1*fl,Math.max(0,f[6]-f[4]/A.static.ppu)*SU*2.5*(1-fl),.6+.55*fl)}spr('static',s,i,st.x,0,SU,.18);add_(()=>{if(alive){flat(st.x,2,BLUE,.4);glow(st.x-.05,1.2,1.7,BLUE,.42)}});spr('static',s,i,st.x,0,SU);
  add_(()=>{const c=an('chest'),hR=an('handR'),hL=an('handL'),hd=an('head');if(alive){glow(c[0],c[1],.7,BLUE,.14);glow(hd[0]+.12,hd[1]+.15,.26,ICE,.35);arc(hR[0],hR[1],c[0],c[1],.14,.6,3,.8);if(Math.floor(T*7)%3===0)arc(hL[0],hL[1],an('footL')[0],.05,.16,.6,8,.8)}
    if(s==='back'&&st.t<9){const k=clamp((st.t-1)/6,0,1);sparkBall(hR[0],hR[1],.05+.16*k,2);if(st.k==='lo')arc(hR[0],hR[1],st.x-.6,.05,.16,1,4,k);else glow(hR[0],hR[1],1.0*k,ICE,.7)}
    if(fell&&st.t>52&&(T*1.3)%1<.16)arc(c[0]-.2,c[1],c[0]+.25,c[1]+.12,.10,.5,4,.8);if(!st.open&&!fell){const R=1.18+.03*Math.sin(T*8),n=9,a0=T*1.3;glow(st.x,1.15,1.9,BLUE,.04+(st.sh>0?.4:0));for(let j=0;j<n;j++){if(st.sh<=0&&(j+Math.floor(T*6))%3)continue;const a=a0+j*TAU/n,b=a+TAU/n;arc(st.x+Math.cos(a)*R*.78,1.13+Math.sin(a)*R,st.x+Math.cos(b)*R*.78,1.13+Math.sin(b)*R,.07,.5,j+20,st.sh>0?1:.55)}}
    if(st.free&&sweep<1.6){const u=clamp(sweep/1.1,0,1);glow(st.x,1+u*4.5,1+u*6,HOT,1-u);glow(st.x,1+u*4.5,.8,'255,250,230',1-u*u)}})}
function draw(){
  g.setTransform(1,0,0,1,0,0);const sx=shake*.16*S*Math.sin(T*71),sy=shake*.12*S*Math.sin(T*93+1);g.fillStyle='#070912';g.fillRect(0,0,W,H);g.translate(sx,sy);
  street();
  for(const o of ob){const x=X(o.x);if(x<-3*S||x>W+3*S||o.k==='say')continue;
    if(o.k==='bar'){if(!o.fly)shadow(o.x,0,.8);prop('barrier',o.x,o.fly?o.fly.z:0,o.fly?o.fly.r:0);if(!o.fly)add_(()=>{const b=.5+.5*Math.sin(T*7);glow(o.x-.55,.83,.45,WARM,.35+.5*b);glow(o.x+.55,.83,.45,WARM,.85-.5*b);flat(o.x,1.4,WARM,.25)})}
    else if(o.dead)continue;
    else if(o.k==='cr'){shadow(o.x,0,.95);prop('crates',o.x,0)}
    else if(o.k==='ob')add_(()=>sparkBall(o.x,o.z||1.05,.2,o.s));
    else{const w=o.k==='pud'?1.0:1.95,gr=g.createLinearGradient(0,Y(.12),0,Y(-.2));gr.addColorStop(0,'#17315ccc');gr.addColorStop(1,'#0a1630ee');g.fillStyle=gr;g.beginPath();g.ellipse(x,Y(-.04),(w+.12)*S,.19*S,0,0,TAU);g.fill();g.strokeStyle='#8fd0ff66';g.lineWidth=.02*S;g.stroke();
      add_(()=>{flat(o.x,w*1.7,BLUE,.8);const n=o.k==='pud'?4:7;for(let i=0;i<n;i++){const a=o.x-w+2*w*((i*.618+Math.floor(T*5+i)*.37)%1),b=clamp(a+.5*Math.sin(i*9+Math.floor(T*5)),o.x-w,o.x+w);arc(a,-.02,b,.02,.16,.8,i+o.s)}glow(o.x,.1,w*1.3,BLUE,.32)})}}
  add_(()=>{for(const q of orbs){if(q.got)continue;const x=X(q.x);if(x<-S||x>W+S)continue;const z=q.z+.05*Math.sin(T*4+q.k);glow(q.x,z,.34,WARM,.75);glow(q.x,z,.13,'255,246,214',1);flat(q.x,.4,WARM,.22)}});
  drawStatic(); 
  for(const f of FL)if(f.k==='dust')cell('dust',f.t*f.f,f.x,f.z,f.s,{ay:.8,a:.55});
  for(const p of P)if(p.k[0]==='p'){g.globalAlpha=clamp((p.l-p.a)*4,0,1);prop(p.k,p.x,p.z,p.rot);g.globalAlpha=1}
  if(h.s!=='none')drawHero();
  add_(()=>{
    for(const f of fb){const i=Math.floor(f.t*30)%20;glow(f.x,f.z,1.25,WARM,.6);flat(f.x,1.6,WARM,.5);cell('ball',i,f.x,f.z,1.75*(.3+.7*sm(f.t*8)),{ax:.77,ay:.5,rot:.02});glow(f.x,f.z,.26,HOT,.9)}
    for(const b of bolts){sparkBall(b.x,b.z,b.k==='lo'?.17:.2,b.s);if(b.k==='lo')arc(b.x,b.z,b.x+.9,.05,.2,.8,b.s+5)}
    for(const f of FL){if(f.k==='burst'){const i=f.t*f.f,q=1-i/24;glow(f.x,f.z,f.s*.9,WARM,q*.8);if(i<4)glow(f.x,f.z,f.s*.6,'255,250,230',1-i/4);cell('burst',i,f.x,f.z,f.s*1.25,{ay:.56});cell('burst',i*.9,f.x,f.z,f.s*1.0,{ay:.56,sx:-1,rot:1.9,a:.8})}else if(f.k==='glow')glow(f.x,f.z,f.s,HOT,.36*(1-f.t/f.life))}
    for(const p of P){const a=clamp((p.l-p.a)/p.l*1.6,0,1);if(p.k==='em')glow(p.x,p.z,p.r*2.6,p.a<p.l*.4?HOT:WARM,a);else if(p.k==='sp'||p.k==='wa'){g.strokeStyle=p.k==='wa'?`rgba(170,200,235,${a*.5})`:p.c?`rgba(170,220,255,${a})`:`rgba(255,190,90,${a})`;g.lineWidth=p.r*S*(p.k==='wa'?1:.8);g.beginPath();g.moveTo(X(p.x),Y(p.z));g.lineTo(X(p.x-p.vx*.022),Y(p.z-p.vz*.022));g.stroke()}}
    // thin rain, nearer drops faster
    g.strokeStyle='rgba(150,180,230,.13)';g.lineWidth=Math.max(1,.010*S);g.beginPath();for(let i=0;i<70;i++){const d=1+(i%5)*.35,u=((i*.618034+T*.9*d+i*.13)%1),x=(((i*.7548776)*W*1.3-cam*S*.25*d)%(W*1.2)+W*1.2)%(W*1.2)-W*.1;g.moveTo(x,u*H*1.1-.1*H);g.lineTo(x-.07*S*d,u*H*1.1-.1*H+.42*S*d)}g.stroke();
  });
  g.setTransform(1,0,0,1,0,0);
  if(flash>0){g.fillStyle=`rgba(150,205,255,${flash*.5})`;g.fillRect(0,0,W,H)}
  if(!VG){VG=document.createElement('canvas');VG.width=W>>2;VG.height=H>>2;const c=VG.getContext('2d');c.scale(.25,.25);const v=c.createRadialGradient(W/2,H*.5,Math.min(W,H)*.45,W/2,H*.5,Math.max(W,H)*.72);v.addColorStop(0,'#0000');v.addColorStop(1,'#000a');c.fillStyle=v;c.fillRect(0,0,W,H)}g.drawImage(VG,0,0,W,H);
}
// ---------- input
const IC=['<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z"/>','<path d="M16 8.500a5 5 0 010 7M18.500 5.500a9 9 0 010 13"/></svg>','<path d="M16 9l6 6M22 9l-6 6"/></svg>'];
const mic=()=>$('bm').innerHTML=IC[0]+IC[muted?2:1];mic();
$('bm').onclick=()=>{muted=!muted;try{localStorage.agnixMute=muted?'1':''}catch(e){}if(mus)mus.gain.value=muted?0:.42;mic();$('bm').blur()};$('bp').onclick=()=>pause(true);$('res').onclick=()=>pause(false);
$('go').onclick=()=>start(0);$('again').onclick=()=>start(cp);$('re').onclick=$('re2').onclick=()=>start(0);
addEventListener('pointerdown',e=>{if(e.target.closest('button,a'))return;if(e.pointerType==='touch'&&!touch){touch=true;if(mode==='play')ui(true)}const l=e.clientX<innerWidth/2;if(mode==='play'){l?jump():fire();const p=$(l?'pj':'pf');p.classList.add('on');setTimeout(()=>p.classList.remove('on'),130)}});
addEventListener('keydown',e=>{if(e.repeat)return;const k=e.code;if(mode==='play'){if(k==='Space'||k==='ArrowUp'||k==='KeyW'){e.preventDefault();jump()}else if(k==='KeyF'||k==='KeyX'||k==='ArrowRight'||k==='Enter'){e.preventDefault();fire()}}if(k==='Escape'||k==='KeyP')pause(mode==='play')});
addEventListener('contextmenu',e=>e.preventDefault());addEventListener('resize',size);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true);if(AC)document.hidden?AC.suspend():AC.resume()});
// ---------- test player: looks at what is ahead and presses the same buttons
let botT=0;function bot(){if(mode!=='play'||T<botT)return;const v=h.v;
  for(const o of ob){if(o.dead||o.k==='say')continue;const d=o.x-h.x;if(d<-.5||d>7)continue;
    if((o.k==='cr'||o.k==='ob')&&d<4.6&&d>1&&h.cd<=0&&!fb.length){fire();botT=T+.1;return}
    if(!h.air&&(o.k==='bar'&&d<1.75||o.k==='pud'&&d<1.95||o.k==='pud2'&&d<2.7)){jump();botT=T+.1;return}
    if(h.air&&!h.dbl&&o.k==='pud2'&&h.vz<-.5){jump();return}}
  for(const b of bolts){const d=b.x-h.x;if(b.k==='lo'&&d>0&&d<1.9&&!h.air){jump();return}if(b.k==='hi'&&d<4.6&&h.cd<=0&&!fb.length){fire();return}}
  if(st&&st.on&&st.open&&!bolts.some(b=>b.x>h.x)&&h.cd<=0)fire()}
window.GAME={step(dt,n=1,b=1,d=1){for(let i=0;i<n;i++){if(b)bot();step(dt)}if(d)draw();return{T,mode,x:h.x,hp:h.hp,score,s:h.s,boss:st&&st.hp}},start,jump,fire,get ev(){return evs},get h(){return h},get st(){return st},set(k,v){h[k]=v},draw,END};
// ---------- go
size();let last=0,acc=0,slow=0,cnt=0;
function frame(t){requestAnimationFrame(frame);const d=Math.min(.05,(t-last)/1000||0);last=t;if(mode==='load')return;if(mode==='play'&&!Qs.has('auto')){cnt++;slow+=d;if(cnt===90){if(slow/cnt>.024&&DQ>1){DQ=DQ>1.5?1.5:1;size()}cnt=slow=0}}if(Qs.has('auto'))bot();acc+=d;while(acc>=1/120){step(1/120);acc-=1/120}draw()}
load().then(()=>{reset(0);ob=[];orbs=[];mode='title';show('title',true);if(TEST)window.READY=1;else requestAnimationFrame(frame)}).catch(e=>{$('go').textContent='Could not load. Refresh the page.';console.error(e)});show('title',true);
