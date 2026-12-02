'use strict';
const cv=document.getElementById('c'),g=cv.getContext('2d'),ph=document.getElementById('phone'),intro=document.getElementById('intro');
const fit=()=>{cv.width=innerWidth;cv.height=innerHeight};addEventListener('resize',fit);fit();
const CELL=320,RW=100,COLS=15,ROWS=11,W=COLS*CELL,H=ROWS*CELL,TAU=Math.PI*2;
const R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const angd=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const DEAL={x:1120,y:2250,n:'Shady Motors'},WIN={x:1120,y:2205},BEACH={x:150,y:2880,n:'Beach House'},HOME={x:640,y:1600,n:'Home'},MANSION={x:1920,y:960,n:'Hillcrest Mansion'};
const POIS=[DEAL,BEACH,HOME,MANSION];
const zone=(x,y)=>x>=10*CELL?'desert':y<5*CELL?'down':'south';
const TY={sedan:{n:'Halden Sedan',acc:330,max:330,hp:100},sport:{n:'Ryker GT',acc:520,max:470,hp:90},suv:{n:'Boro Trailhawk',acc:380,max:360,hp:150},cop:{n:'Solis PD Cruiser',acc:470,max:440,hp:120}};
const CC=['#c1121f','#2a9d8f','#e9c46a','#457b9d','#f4f1de','#6d597a','#e76f51','#8d99ae'];
// ---------- world ----------
const B=[];
for(let i=0;i<10;i++)for(let j=0;j<ROWS;j++){const x=i*CELL+50,y=j*CELL+50,s=220;
 if(i==3&&j==6)B.push({x,y,w:s,h:s,c:'#2a6f97',dealer:1});
 else if(j>=5){const c=pick(['#7a5c58','#6b705c','#8d6e63','#7f5539']);B.push({x,y,w:100,h:s,c},{x:x+120,y,w:100,h:s,c:pick(['#7a5c58','#6b705c','#8d6e63'])})}
 else B.push({x,y,w:s,h:s,c:'#4a5568',tall:1})}
function hitB(o,r){let hit=null;for(const b of B){const nx=cl(o.x,b.x,b.x+b.w),ny=cl(o.y,b.y,b.y+b.h);let dx=o.x-nx,dy=o.y-ny,d=Math.hypot(dx,dy);
 if(d<r){if(d<.01){dx=1;dy=0;d=1}dx/=d;dy/=d;o.x=nx+dx*r;o.y=ny+dy*r;hit={x:dx,y:dy}}}
 o.x=cl(o.x,30,W-30);o.y=cl(o.y,30,H-30);return hit}
// minimap prerender (1/8 scale)
const mm=document.createElement('canvas');mm.width=W/8;mm.height=H/8;
{const m=mm.getContext('2d');m.scale(1/8,1/8);m.fillStyle='#3c4252';m.fillRect(0,0,10*CELL,5*CELL);m.fillStyle='#4a4540';m.fillRect(0,5*CELL,10*CELL,6*CELL);m.fillStyle='#c8a66a';m.fillRect(10*CELL,0,5*CELL,H);
 m.fillStyle='#2b2d33';for(let i=0;i<=COLS;i++)m.fillRect(i*CELL-50,0,RW,H);for(let j=0;j<=ROWS;j++)m.fillRect(0,j*CELL-50,W,RW);
 for(const b of B){m.fillStyle=b.dealer?'#4cc9f0':'#80808a';m.fillRect(b.x,b.y,b.w,b.h)}}
// ---------- state ----------
let cars=[],E=[],bul=[],parts=[],msgs=[],ms=null,wanted=0,goalPt=null,goalTxt='',DT=.016,T0=0,Z=1,started=false,phoneOpen=false,done=[],mouseDown=false,mx=0,my=0,flash=0;
const cam={x:700,y:1600},P={x:700,y:1600,a:0,hp:100,car:null,cash:500,dead:0,cd:0},key={};
const say=(t,c)=>msgs.push({t,c:c||'#fff',life:5});
function mk(x,y,a,t,ai,col){const c={x,y,a,vx:0,vy:0,t:TY[t],hp:TY[t].hp,ai,d:Math.round(((a%TAU)+TAU)%TAU/(Math.PI/2))%4,sv:0,col:col||(t=='cop'?'#f1f1f1':pick(CC))};cars.push(c);return c}
const DX=[1,0,-1,0],DY=[0,1,0,-1];
function lane(c,i,j){c.x=i*CELL+(c.d==1?-25:c.d==3?25:0);c.y=j*CELL+(c.d==0?25:c.d==2?-25:0);c.a=c.d*Math.PI/2}
function spawnTraffic(n){for(let k=0;k<n;k++){const c=mk(0,0,0,Math.random()<.15?'sport':'sedan','traffic');c.d=Math.floor(R(0,4));const i=1+Math.floor(R(0,COLS-1)),j=1+Math.floor(R(0,ROWS-1));
 lane(c,i,j);if(c.d%2==0)c.x=R(120,W-120);else c.y=R(120,H-120);if(D(c,P)<400){cars.pop();k--}}}
// ---------- physics ----------
function bump(c,h){const imp=-(c.vx*h.x+c.vy*h.y);if(imp>0){c.vx+=h.x*imp*1.4;c.vy+=h.y*imp*1.4;if(imp>110)c.hp-=(imp-100)*.12}}
function drive(c,dt,k){const fx=Math.cos(c.a),fy=Math.sin(c.a);let f=c.vx*fx+c.vy*fy,l=-c.vx*fy+c.vy*fx;
 if(k.u)f+=c.t.acc*(1-cl(f/c.t.max,0,1))*dt;if(k.d)f-=(f>20?750:c.t.acc*.5)*dt;f=Math.max(f,-120);f*=Math.exp(-.6*dt);
 l*=Math.exp(-(k.hb?1.1:9)*dt);if(k.hb)f*=Math.exp(-.9*dt);
 c.a+=((k.r?1:0)-(k.l?1:0))*2.7*cl(f/130,-1,1)/(1+Math.abs(f)/450)*dt*(k.hb?1.5:1);
 c.vx=fx*f-fy*l;c.vy=fy*f+fx*l;free(c,dt,1)}
function free(c,dt,keep){if(!keep){c.vx*=Math.exp(-2.2*dt);c.vy*=Math.exp(-2.2*dt)}c.x+=c.vx*dt;c.y+=c.vy*dt;const h=hitB(c,17);if(h)bump(c,h)}
function traffic(c,dt){const ax=Math.cos(c.a),ay=Math.sin(c.a);let go=1;
 for(const o of cars.concat(P.car?[]:[P])){if(o==c)continue;const dx=o.x-c.x,dy=o.y-c.y,rel=dx*ax+dy*ay,lat=Math.abs(-dx*ay+dy*ax);if(rel>0&&rel<80&&lat<26)go=0}
 c.sv+=((go?95:0)-c.sv)*3*dt;c.vx=ax*c.sv;c.vy=ay*c.sv;const ox=c.x,oy=c.y;c.x+=c.vx*dt;c.y+=c.vy*dt;
 let cross=null;if(c.d%2==0){const a0=Math.floor(ox/CELL),a1=Math.floor(c.x/CELL);if(a0!=a1)cross=[Math.max(a0,a1),Math.round(c.y/CELL)]}
 else{const a0=Math.floor(oy/CELL),a1=Math.floor(c.y/CELL);if(a0!=a1)cross=[Math.round(c.x/CELL),Math.max(a0,a1)]}
 if(cross){const [i,j]=cross;const ok=d=>{const a=i+DX[d],b=j+DY[d];return a>=1&&a<COLS&&b>=1&&b<ROWS};
  let opts=[0,1,2,3].filter(d=>d!=(c.d+2)%4&&ok(d));if(!opts.length)opts=[(c.d+2)%4];
  c.d=Math.random()<.55&&opts.includes(c.d)?c.d:pick(opts);lane(c,i,j)}}
function chase(c,dt){const t=P.car||P,dx=t.x-c.x,dy=t.y-c.y,da=angd(c.a,Math.atan2(dy,dx)),d=Math.hypot(dx,dy);
 const k={l:da<-.12,r:da>.12,u:Math.abs(da)<1.4&&(P.car||d>50),d:Math.abs(da)>2.2&&d<220,hb:Math.abs(da)>.9&&c.vx*c.vx+c.vy*c.vy>48400};
 if(c.hp>0)drive(c,dt,k);else free(c,dt)}
// ---------- missions ----------
const goal=(t,p)=>{goalTxt=t;goalPt=p||null};
const near=(p,r)=>D(P.car||P,p)<r;
function* until(f){while(!f())yield}
function spawnE(n,cx,cy,sp,boss){for(let k=0;k<n;k++){const h=Math.random()<.5;E.push({x:h?cx+R(-sp,sp):cx+R(-30,30),y:h?cy+R(-30,30):cy+R(-sp,sp),hp:boss?150:60,a:0,cd:R(.5,1.5),m:1,boss})}}
const spd=c=>Math.hypot(c.vx,c.vy);
const M=[
{who:'Lamar',n:'Repo Run',d:'Repossess two sports cars at the beach house and bring them to Shady Motors.',run:function*(){
 say('Lamar: Two Ryker GTs at the beach house. Let\'s move!');
 goal('Go to the beach house',BEACH);yield*until(()=>near(BEACH,100));
 const cs=[mk(BEACH.x-50,BEACH.y,0,'sport',null,'#c1121f'),mk(BEACH.x+50,BEACH.y,0,'sport',null,'#264653')];cs.forEach(c=>c.m=1);
 for(let n=0;n<2;n++){const c=cs[n];ms.guard=()=>c.hp<=0&&'The car was wrecked';
  goal('Steal the Ryker GT ('+(n+1)+'/2)',c);yield*until(()=>P.car==c);
  goal('Drive it to Shady Motors – dodge traffic!',DEAL);yield*until(()=>P.car==c&&near(DEAL,70)&&spd(c)<90);
  c.gone=1;P.car=null;P.x=c.x;P.y=c.y+45;P.cash+=250;say('Car delivered +$250','#8f8')}
 ms.guard=null;return 500}},
{who:'Lamar',n:'Hood Safari',d:'Rival gang is hitting the block. Defend it, then lose the cops.',run:function*(){
 say('Lamar: Rivals are in our hood! Get home!');goal('Get to your block',HOME);yield*until(()=>near(HOME,140));
 for(const n of [3,4,5]){say('Rivals incoming!','#f88');spawnE(n,HOME.x,HOME.y,260);goal('Kill the rivals',null);yield*until(()=>!E.some(e=>e.m))}
 wanted=2;say('Cops are on the way – get away!','#8af');
 for(const s of[-1,1]){const c=mk(HOME.x+s*450,HOME.y+(s<0?25:-25),s<0?0:Math.PI,'cop','cop');c.m=1}
 goal('Lose the cops (get 650+ away and stay clear)',null);let t=0;
 yield*until(()=>{const cp=cars.filter(c=>c.ai=='cop'&&c.hp>0);if(cp.every(c=>D(c,P.car||P)>650))t+=DT;else t=0;return t>6});
 return 750}},
{who:'Old Harlan',n:'The Dealership Setup',d:'Repo an SUV from a mansion, survive the ambush, crash it through the dealership window.',run:function*(){
 say('Dealer: Boro SUV at the Hillcrest Mansion. Easy money.');goal('Go to the mansion',MANSION);yield*until(()=>near(MANSION,130));
 const s=mk(MANSION.x+45,MANSION.y,0,'suv',null,'#1d3557');s.m=1;goal('Get in the SUV',s);yield*until(()=>P.car==s);
 say('Harlan: Thief! You picked the wrong house!','#f88');spawnE(1,MANSION.x,MANSION.y,120,1);spawnE(3,MANSION.x,MANSION.y,160);
 ms.guard=()=>s.hp<=0&&'The SUV was wrecked';goal('Escape and crash the SUV through the dealership window!',WIN);
 yield*until(()=>P.car==s&&D(s,WIN)<70&&Math.sin(s.a)<-.6&&spd(s)>120);
 B.find(b=>b.dealer).broken=1;s.vx=s.vy=0;flash=.6;say('CRASH!','#ffd166');ms.guard=null;return 1500}}];
function startMission(i){phoneOpen=false;ms={i,gen:M[i].run(),guard:null};say(M[i].n,'#ffd166')}
function endM(){E=E.filter(e=>!e.m);cars=cars.filter(c=>!(c.m&&c!=P.car));cars.forEach(c=>c.m=0);ms=null;goalPt=null;goalTxt='';wanted=0}
function tickM(){if(!ms)return;try{if(P.dead>0)throw'You died';const gd=ms.guard&&ms.guard();if(gd)throw gd;const r=ms.gen.next();
 if(r.done){const i=ms.i;if(!done.includes(i)){done.push(i);P.cash+=r.value;say('MISSION PASSED +$'+r.value,'#8f8')}else say('MISSION PASSED','#8f8');endM();save()}}
 catch(e){if(typeof e!='string')console.error(e);say('MISSION FAILED: '+e,'#f55');endM()}}
// ---------- save ----------
function save(m){const t=P.car||P;localStorage.setItem('losolis1',JSON.stringify({cash:P.cash,done,x:t.x,y:t.y,hp:P.hp}));if(m)say('Game saved','#8f8')}
function load(){try{const s=JSON.parse(localStorage.getItem('losolis1'));if(s){P.cash=s.cash;done=s.done||[];P.x=s.x;P.y=s.y;P.hp=Math.max(40,s.hp)}}catch(e){}}
function resetGame(){localStorage.removeItem('losolis1');location.reload()}
function rph(){ph.hidden=!phoneOpen;if(!phoneOpen)return;
 ph.innerHTML=`<div class=pt><span>Los Solis OS</span><span>$${P.cash}</span></div><div class=po>${ms?'Objective: '+goalTxt:'No active mission'}</div>`+
 M.map((m,i)=>{const dn=done.includes(i),lk=i>0&&!done.includes(i-1)&&!dn;return`<div class=pm><b>${m.who}</b> – ${m.n}<small>${m.d}</small><button ${ms||lk?'disabled':''} onclick="startMission(${i})">${dn?'Replay':lk?'Locked':'Start'}</button></div>`}).join('')+
 `<div class=pb><button onclick="save(true)">Save</button><button onclick="resetGame()">New game</button></div><small>Autosaves every 15s &amp; after missions.</small>`}
// ---------- update ----------
function respawn(){P.x=HOME.x+60;P.y=HOME.y;P.hp=100;P.car=null;P.cash=Math.max(0,P.cash-100)}
function update(dt){DT=dt;T0+=dt;const k={u:key.KeyW||key.ArrowUp,d:key.KeyS||key.ArrowDown,l:key.KeyA||key.ArrowLeft,r:key.KeyD||key.ArrowRight,hb:key.Space};
 if(P.dead>0){P.dead-=dt;if(P.dead<=0)respawn()}
 else if(!P.car){let dx=(k.r?1:0)-(k.l?1:0),dy=(k.d?1:0)-(k.u?1:0);const n=Math.hypot(dx,dy)||1,s=key.ShiftLeft?240:150;
  P.x+=dx/n*s*dt;P.y+=dy/n*s*dt;hitB(P,9);P.a=Math.atan2((my-cv.height/2)/Z+cam.y-P.y,(mx-cv.width/2)/Z+cam.x-P.x);
  P.cd-=dt;if(mouseDown&&P.cd<=0){P.cd=.22;bul.push({x:P.x+Math.cos(P.a)*14,y:P.y+Math.sin(P.a)*14,vx:Math.cos(P.a)*700,vy:Math.sin(P.a)*700,t:.8,own:'p',dmg:25})}}
 else{const c=P.car;if(c.hp>0)drive(c,dt,k);else{free(c,dt);P.hp-=8*dt}P.x=c.x;P.y=c.y}
 if(P.hp<100&&P.hp>0)P.hp+=1.5*dt;if(P.hp<=0&&P.dead<=0){P.dead=3.5;say('WASTED','#f55')}
 for(const c of cars){if(c==P.car)continue;if(c.ai=='traffic')traffic(c,dt);else if(c.ai=='cop')chase(c,dt);else free(c,dt);
  const sp=spd(c);if(sp>100){if(!P.car&&P.dead<=0&&D(c,P)<26)P.hp-=sp*.25*dt;for(const e of E)if(D(c,e)<24)e.hp-=sp*.5*dt}}
 for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
  if(d<34&&d>.01){dx/=d;dy/=d;const o=(34-d)/2;a.x-=dx*o;a.y-=dy*o;b.x+=dx*o;b.y+=dy*o;const rel=(a.vx-b.vx)*dx+(a.vy-b.vy)*dy;
   if(rel>0){const im=rel*.8;a.vx-=dx*im;a.vy-=dy*im;b.vx+=dx*im;b.vy+=dy*im;if(rel>100){a.hp-=(rel-90)*.1;b.hp-=(rel-90)*.1}if(a.ai=='traffic')a.ai=null;if(b.ai=='traffic')b.ai=null}}}
 cars=cars.filter(c=>!c.gone);
 for(const e of E){const d=D(e,P),ta=Math.atan2(P.y-e.y,P.x-e.x);e.a=ta;
  if(P.dead<=0&&d<450){const mv=d>180?1:d<110?-1:0;e.x+=Math.cos(ta)*mv*70*dt;e.y+=Math.sin(ta)*mv*70*dt;hitB(e,9);e.cd-=dt;
   if(e.cd<=0&&d<400){e.cd=e.boss?.5:R(.8,1.4);const a=ta+R(-.15,.15);bul.push({x:e.x,y:e.y,vx:Math.cos(a)*420,vy:Math.sin(a)*420,t:1,own:'e',dmg:e.boss?10:7})}}}
 for(const e of E)if(e.hp<=0){P.cash+=Math.floor(R(15,40));for(let i=0;i<6;i++)parts.push({x:e.x,y:e.y,vx:R(-60,60),vy:R(-60,60),t:.6})}
 E=E.filter(e=>e.hp>0);
 for(const b of bul){b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt;if(B.some(r=>b.x>r.x&&b.x<r.x+r.w&&b.y>r.y&&b.y<r.y+r.h))b.t=0;
  if(b.own=='p'){for(const e of E)if(Math.hypot(e.x-b.x,e.y-b.y)<12){e.hp-=b.dmg;b.t=0}}
  else{const tg=P.car||P;if(P.dead<=0&&Math.hypot(tg.x-b.x,tg.y-b.y)<(P.car?20:11)){if(P.car)P.car.hp-=b.dmg*.4;else P.hp-=b.dmg;b.t=0}}}
 bul=bul.filter(b=>b.t>0);for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt}parts=parts.filter(p=>p.t>0);
 msgs.forEach(m=>m.life-=dt);msgs=msgs.filter(m=>m.life>0);flash=Math.max(0,flash-dt);tickM()}
// ---------- draw ----------
function drawCar(c){g.save();g.translate(c.x,c.y);g.rotate(c.a);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(-18,-9,40,22);
 g.fillStyle=c.hp>0?c.col:'#222';g.fillRect(-20,-11,40,22);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(-6,-9,14,18);g.fillStyle='#9fd3e6';g.fillRect(8,-9,6,18);
 g.fillStyle='#ffe';g.fillRect(18,-9,3,4);g.fillRect(18,5,3,4);
 if(c.ai=='cop'){const f=Math.floor(T0*8)%2;g.fillStyle=f?'#f00':'#00f';g.fillRect(-4,-9,5,9);g.fillStyle=f?'#00f':'#f00';g.fillRect(-4,0,5,9)}
 g.restore();if(c.hp<35){g.fillStyle='rgba(60,60,60,.5)';g.beginPath();g.arc(c.x+R(-6,6),c.y+R(-6,6)-8,10+R(0,6),0,TAU);g.fill()}}
function draw(){const w=cv.width,h=cv.height,t=P.car||P;cam.x+=(t.x-cam.x)*.15;cam.y+=(t.y-cam.y)*.15;
 Z+=((P.car?.9-Math.min(.2,spd(P.car)/2200):1)-Z)*.05;g.setTransform(1,0,0,1,0,0);g.fillStyle='#111';g.fillRect(0,0,w,h);
 g.setTransform(Z,0,0,Z,w/2-cam.x*Z,h/2-cam.y*Z);const vx0=cam.x-w/2/Z-60,vx1=cam.x+w/2/Z+60,vy0=cam.y-h/2/Z-60,vy1=cam.y+h/2/Z+60;
 g.fillStyle='#3c4252';g.fillRect(0,0,10*CELL,5*CELL);g.fillStyle='#4a4540';g.fillRect(0,5*CELL,10*CELL,6*CELL);g.fillStyle='#c8a66a';g.fillRect(10*CELL,0,5*CELL,H);
 g.fillStyle='#2b2d33';for(let i=0;i<=COLS;i++)g.fillRect(i*CELL-50,0,RW,H);for(let j=0;j<=ROWS;j++)g.fillRect(0,j*CELL-50,W,RW);
 g.strokeStyle='#e0c34a';g.lineWidth=3;g.setLineDash([22,22]);g.beginPath();for(let i=0;i<=COLS;i++){g.moveTo(i*CELL,0);g.lineTo(i*CELL,H)}for(let j=0;j<=ROWS;j++){g.moveTo(0,j*CELL);g.lineTo(W,j*CELL)}g.stroke();g.setLineDash([]);
 if(goalPt){const r=34+Math.sin(T0*5)*5;g.strokeStyle='#ffd166';g.lineWidth=4;g.beginPath();g.arc(goalPt.x,goalPt.y,r,0,TAU);g.stroke()}
 for(const b of B){if(b.x>vx1||b.x+b.w<vx0||b.y>vy1||b.y+b.h<vy0)continue;g.fillStyle='rgba(0,0,0,.4)';g.fillRect(b.x+8,b.y+8,b.w,b.h);g.fillStyle=b.c;g.fillRect(b.x,b.y,b.w,b.h);
  g.fillStyle='rgba(255,255,255,.08)';g.fillRect(b.x+10,b.y+10,b.w-20,b.h-20);if(b.dealer){g.fillStyle=b.broken?'#111':'#9bd7e8';g.fillRect(b.x+30,b.y+b.h-8,b.w-60,8)}}
 g.fillStyle='#fff';g.font='bold 15px system-ui';g.textAlign='center';for(const p of POIS)g.fillText(p.n,p.x,p.y-60);
 for(const c of cars)drawCar(c);
 for(const e of E){g.fillStyle=e.boss?'#7b2cbf':'#d62828';g.beginPath();g.arc(e.x,e.y,e.boss?11:9,0,TAU);g.fill();g.strokeStyle='#000';g.lineWidth=3;g.beginPath();g.moveTo(e.x,e.y);g.lineTo(e.x+Math.cos(e.a)*15,e.y+Math.sin(e.a)*15);g.stroke()}
 if(!P.car&&P.dead<=0){g.fillStyle='#ffd166';g.beginPath();g.arc(P.x,P.y,9,0,TAU);g.fill();g.strokeStyle='#000';g.lineWidth=3;g.beginPath();g.moveTo(P.x,P.y);g.lineTo(P.x+Math.cos(P.a)*16,P.y+Math.sin(P.a)*16);g.stroke()}
 g.fillStyle='#ff0';for(const b of bul)g.fillRect(b.x-2,b.y-2,4,4);g.fillStyle='#a00';for(const p of parts)g.fillRect(p.x,p.y,4,4);
 // HUD
 g.setTransform(1,0,0,1,0,0);g.textAlign='left';g.font='bold 22px system-ui';g.fillStyle='#8f8';g.fillText('$'+P.cash,20,34);
 g.fillStyle='#400';g.fillRect(20,44,160,10);g.fillStyle='#e63946';g.fillRect(20,44,160*cl(P.hp/100,0,1),10);
 if(P.car){g.fillStyle='#333';g.fillRect(20,58,160,6);g.fillStyle='#4cc9f0';g.fillRect(20,58,160*cl(P.car.hp/P.car.t.hp,0,1),6);g.fillStyle='#fff';g.font='14px system-ui';g.fillText(P.car.t.n+' · '+Math.round(spd(P.car)/4)+' km/h',20,82)}
 g.font='22px system-ui';g.fillStyle='#ffd166';g.fillText('★'.repeat(wanted)+'☆'.repeat(5-wanted),20,P.car?110:84);
 g.textAlign='center';g.font='bold 18px system-ui';if(goalTxt){g.fillStyle='#000a';g.fillRect(w/2-300,h-46,600,32);g.fillStyle='#ffd166';g.fillText(goalTxt,w/2,h-24)}
 msgs.forEach((m,i)=>{g.fillStyle=m.c;g.fillText(m.t,w/2,40+i*24)});if(P.dead>0){g.fillStyle='#f55';g.font='bold 64px system-ui';g.fillText('WASTED',w/2,h/2)}
 if(flash>0){g.fillStyle=`rgba(255,255,255,${flash})`;g.fillRect(0,0,w,h)}
 // minimap
 const S=180,ox=20,oy=h-S-20,px=t.x/8,py=t.y/8;g.save();g.beginPath();g.rect(ox,oy,S,S);g.clip();g.fillStyle='#000';g.fillRect(ox,oy,S,S);g.translate(ox+S/2,oy+S/2);g.drawImage(mm,-px,-py);
 const bl=(o,c,r)=>{let dx=(o.x-t.x)/8,dy=(o.y-t.y)/8;dx=cl(dx,-S/2+4,S/2-4);dy=cl(dy,-S/2+4,S/2-4);g.fillStyle=c;g.beginPath();g.arc(dx,dy,r,0,TAU);g.fill()};
 if(goalPt)bl(goalPt,'#ffd166',5);E.forEach(e=>bl(e,'#f33',3));cars.filter(c=>c.ai=='cop').forEach(c=>bl(c,'#39f',3));
 g.rotate(P.car?P.car.a:P.a);g.fillStyle='#fff';g.beginPath();g.moveTo(7,0);g.lineTo(-5,-5);g.lineTo(-5,5);g.fill();g.restore();g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(ox,oy,S,S)}
// ---------- input & loop ----------
addEventListener('keydown',e=>{key[e.code]=1;if(['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(!started)return;
 if(e.code=='Tab'){phoneOpen=!phoneOpen;rph()}
 if(e.code=='KeyF'&&!phoneOpen&&P.dead<=0){if(P.car){const c=P.car;P.car=null;P.x=c.x+Math.cos(c.a+1.57)*32;P.y=c.y+Math.sin(c.a+1.57)*32;hitB(P,10)}
  else{let b=null,bd=60;for(const c of cars){const d=D(c,P);if(d<bd&&c.hp>0){b=c;bd=d}}if(b){P.car=b;if(b.ai=='traffic'||b.ai=='cop')b.ai=null;if(wanted&&b.t==TY.cop)wanted=wanted}}}});
addEventListener('keyup',e=>key[e.code]=0);addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY});
cv.addEventListener('mousedown',()=>mouseDown=true);addEventListener('mouseup',()=>mouseDown=false);
document.getElementById('play').onclick=()=>{intro.hidden=true;started=true};
load();cam.x=P.x;cam.y=P.y;spawnTraffic(26);say('Tip: press Tab for your phone and start Lamar\'s first job.','#ffd166');
let last=performance.now(),as=0;
(function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;if(started&&!phoneOpen){update(dt);as+=dt;if(as>15){as=0;save()}}draw();requestAnimationFrame(loop)})(last);
