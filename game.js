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
const DOOR={x:800,y:1640},PICK={x:1920,y:1600},DROP={x:3520,y:1600},RIV={x:3840,y:960},SHOPS=[{x:1280,y:2240},{x:2560,y:1600},{x:2240,y:640}];
const rs=(i,j,k)=>{const v=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5;return v-Math.floor(v)},pick2=(a,v)=>a[Math.floor(v*a.length)],PKS=new Set();
const HC=['#7a5c58','#6b705c','#8d6e63','#7f5539','#a68a64','#9c6644','#5e6472','#b5838d','#6d6875'],TC=['#4a5568','#3d5a80','#5c677d','#495057','#2f4858','#6c757d'];
for(let i=0;i<10;i++)for(let j=0;j<ROWS;j++){const x=i*CELL+50,y=j*CELL+50,s=220,r=k=>rs(i,j,k);
 if(i==3&&j==6)B.push({x,y,w:s,h:s,c:'#2a6f97',dealer:1,f:3});
 else if(i==2&&j==5)B.push({x,y,w:s,h:s,c:'#2a9d8f',home:1,k:'house',f:2});
 else if(j>=5){const n=2+Math.floor(r(1)*3),gap=14,w=(s-gap*(n-1))/n;
  for(let q=0;q<n;q++){const d=130+Math.floor(r(q+5)*90),top=r(q+9)<.5;B.push({x:x+q*(w+gap),y:top?y:y+s-d,w,h:d,c:pick2(HC,r(q+13)),k:r(q+2)<.3?'shop':'house',f:1+Math.floor(r(q+20)*3)})}}
 else if(r(1)<.15)PKS.add(i+','+j);
 else if(r(2)<.4){for(let q=0;q<2;q++)B.push({x:x+q*120,y,w:100,h:s,c:pick2(TC,r(q+3)),k:'tower',f:4+Math.floor(r(q+6)*8)})}
 else B.push({x,y,w:s,h:s,c:pick2(TC,r(4)),k:'tower',f:6+Math.floor(r(5)*12),heli:r(7)<.3})}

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
{who:'Chuy',n:'Repo Run',d:'Repossess two sports cars at the beach house and bring them to Shady Motors.',run:function*(){
 say('Chuy: Two Ryker GTs at the beach house. Let\'s move!');
 goal('Go to the beach house',BEACH);yield*until(()=>near(BEACH,100));
 const cs=[mk(BEACH.x-50,BEACH.y,0,'sport',null,'#c1121f'),mk(BEACH.x+50,BEACH.y,0,'sport',null,'#264653')];cs.forEach(c=>c.m=1);
 for(let n=0;n<2;n++){const c=cs[n];ms.guard=()=>c.hp<=0&&'The car was wrecked';
  goal('Steal the Ryker GT ('+(n+1)+'/2)',c);yield*until(()=>P.car==c);
  goal('Drive it to Shady Motors – dodge traffic!',DEAL);yield*until(()=>P.car==c&&near(DEAL,70)&&spd(c)<90);
  c.gone=1;P.car=null;P.x=c.x;P.y=c.y+45;P.cash+=250;say('Car delivered +$250','#8f8')}
 ms.guard=null;return 500}},
{who:'Chuy',n:'Hood Safari',d:'Rival gang is hitting the block. Defend it, then lose the cops.',run:function*(){
 say('Chuy: Los Perros are in our hood! Get home!');goal('Get to your block',HOME);yield*until(()=>near(HOME,140));
 for(const n of [3,4,5]){say('Rivals incoming!','#f88');spawnE(n,HOME.x,HOME.y,260);goal('Kill the rivals',null);yield*until(()=>!E.some(e=>e.m))}
 wanted=2;say('Cops are on the way – get away!','#8af');
 for(const s of[-1,1]){const c=mk(HOME.x+s*450,HOME.y+(s<0?25:-25),s<0?0:Math.PI,'cop','cop');c.m=1}
 goal('Lose the cops (get 650+ away and stay clear)',null);let t=0;
 yield*until(()=>{const cp=cars.filter(c=>c.ai=='cop'&&c.hp>0);if(cp.every(c=>D(c,P.car||P)>650))t+=DT;else t=0;return t>6});
 return 750}},
{who:'Don Ernesto',n:'The Dealership Setup',d:'Repo an SUV from a mansion, survive the ambush, crash it through the dealership window.',run:function*(){
 say('Dealer: Boro SUV at the Hillcrest Mansion. Easy money.');goal('Go to the mansion',MANSION);yield*until(()=>near(MANSION,130));
 const s=mk(MANSION.x+45,MANSION.y,0,'suv',null,'#1d3557');s.m=1;goal('Get in the SUV',s);yield*until(()=>P.car==s);
 say('Colonel Ruiz: Thief! You picked the wrong house!','#f88');spawnE(1,MANSION.x,MANSION.y,120,1);spawnE(3,MANSION.x,MANSION.y,160);
 ms.guard=()=>s.hp<=0&&'The SUV was wrecked';goal('Escape and crash the SUV through the dealership window!',WIN);
 yield*until(()=>P.car==s&&D(s,WIN)<70&&Math.sin(s.a)<-.6&&spd(s)>120);
 B.find(b=>b.dealer).broken=1;s.vx=s.vy=0;flash=.6;say('CRASH!','#ffd166');ms.guard=null;return 1500}}];
function startMission(i){phoneOpen=false;ms={i,gen:M[i].run(),guard:null};say(M[i].n,'#ffd166')}
function endM(){E=E.filter(e=>!e.m);cars=cars.filter(c=>!(c.m&&c!=P.car));cars.forEach(c=>c.m=0);ms=null;goalPt=null;goalTxt='';wanted=0}
function tickM(){if(!ms)return;try{if(P.dead>0)throw'You died';const gd=ms.guard&&ms.guard();if(gd)throw gd;const r=ms.gen.next();
 if(r.done){const i=ms.i;if(!done.includes(i)){done.push(i);P.cash+=r.value;say('MISSION PASSED +$'+r.value,'#8f8')}else say('MISSION PASSED','#8f8');endM();save()}}
 catch(e){if(typeof e!='string')console.error(e);say('MISSION FAILED: '+e,'#f55');endM()}}
// ---------- save ----------
function save(m){const t=P.car||P;localStorage.setItem('losolis1',JSON.stringify({cash:P.cash,done,x:t.x,y:t.y,hp:P.hp,W:WI,stash:S.stash}));if(m)say('Game saved','#8f8')}
function load(){try{const s=JSON.parse(localStorage.getItem('losolis1'));if(s){P.cash=s.cash;done=s.done||[];P.x=s.x;P.y=s.y;P.hp=Math.max(40,s.hp);WI=s.W||0;S.stash=s.stash||0}}catch(e){}}
function resetGame(){localStorage.removeItem('losolis1');location.reload()}
function rph(){ph.hidden=!phoneOpen;if(!phoneOpen)return;
 ph.innerHTML=`<div class=pt><span>Petty Larceny OS</span><span>$${P.cash}</span></div><div class=po>${ms?'Objective: '+goalTxt:'No active mission'}</div>`+
 M.map((m,i)=>{const dn=done.includes(i),lk=i>0&&!done.includes(i-1)&&!dn;return`<div class=pm><b>${m.who}</b> – ${m.n}<small>${m.d}</small><button ${ms||lk?'disabled':''} onclick="startMission(${i})">${dn?'Replay':lk?'Locked':'Start'}</button></div>`}).join('')+
 `<div class=pb><button onclick="save(true)">Save</button><button onclick="resetGame()">New game</button></div><small>Autosaves every 15s &amp; after missions.</small>`}
// ---------- update ----------
function respawn(){P.x=HOME.x+60;P.y=HOME.y;P.hp=100;P.car=null;P.cash=Math.max(0,P.cash-100)}
function update(dt){DT=dt;T0+=dt;if(inside){updInside(dt);return}const k={u:key.KeyW||key.ArrowUp,d:key.KeyS||key.ArrowDown,l:key.KeyA||key.ArrowLeft,r:key.KeyD||key.ArrowRight,hb:key.Space};
 if(P.dead>0){P.dead-=dt;if(P.dead<=0)respawn()}
 else if(!P.car){let dx=(k.r?1:0)-(k.l?1:0),dy=(k.d?1:0)-(k.u?1:0);const n=Math.hypot(dx,dy)||1,s=key.ShiftLeft?240:150;
  P.x+=dx/n*s*dt;P.y+=dy/n*s*dt;hitB(P,9);P.a=Math.atan2((my-cv.height/2)/Z+cam.y-P.y,(mx-cv.width/2)/Z+cam.x-P.x);
  P.cd-=dt;if(mouseDown&&P.cd<=0)fire()}
 else{const c=P.car;if(c.hp>0)drive(c,dt,k);else{free(c,dt);P.hp-=8*dt}P.x=c.x;P.y=c.y}
 if(P.hp<100&&P.hp>0)P.hp+=1.5*dt;if(P.hp<=0&&P.dead<=0){P.dead=3.5;say('WASTED','#f55')}
 for(const c of cars){if(c==P.car)continue;if(c.ai=='traffic')traffic(c,dt);else if(c.ai=='cop')chase(c,dt);else free(c,dt);
  const sp=spd(c);if(sp>100){if(!P.car&&P.dead<=0&&D(c,P)<26)P.hp-=sp*.25*dt;for(const e of E)if(D(c,e)<24)e.hp-=sp*.5*dt}}
 for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
  if(d<34&&d>.01){dx/=d;dy/=d;const o=(34-d)/2;a.x-=dx*o;a.y-=dy*o;b.x+=dx*o;b.y+=dy*o;const rel=(a.vx-b.vx)*dx+(a.vy-b.vy)*dy;
   if(rel>0){const im=rel*.8;a.vx-=dx*im;a.vy-=dy*im;b.vx+=dx*im;b.vy+=dy*im;if(rel>100){a.hp-=(rel-90)*.1;b.hp-=(rel-90)*.1}if(a.ai=='traffic')a.ai=null;if(b.ai=='traffic')b.ai=null}}}
 cars=cars.filter(c=>!c.gone);for(const p of peds){p[p.ax?'y':'x']+=p.v*dt;const q=p.ax?p.y:p.x;if(q<80||q>(p.ax?H:10*CELL)-80||Math.random()<.002)p.v*=-1;for(const c of cars)if(Math.hypot(c.vx,c.vy)>90&&D(c,p)<22){p.dead=1;P.cash+=8;bodies.push({x:p.x,y:p.y,a:R(0,TAU),s:p.s})}}peds=peds.filter(p=>!p.dead);
 for(const e of E){const d=D(e,P),ta=Math.atan2(P.y-e.y,P.x-e.x);e.a=ta;
  if(P.dead<=0&&d<450){const mv=d>180?1:d<110?-1:0;e.x+=Math.cos(ta)*mv*70*dt;e.y+=Math.sin(ta)*mv*70*dt;hitB(e,9);e.cd-=dt;
   if(e.cd<=0&&d<400){e.cd=e.boss?.5:R(.8,1.4);const a=ta+R(-.15,.15);bul.push({x:e.x,y:e.y,vx:Math.cos(a)*420,vy:Math.sin(a)*420,t:1,own:'e',dmg:e.boss?10:7})}}}
 for(const e of E)if(e.hp<=0){P.cash+=Math.floor(R(15,40));bodies.push({x:e.x,y:e.y,a:R(0,TAU),s:e.boss?SP.boss:SP.thug});if(bodies.length>40)bodies.shift();for(let i=0;i<6;i++)parts.push({x:e.x,y:e.y,vx:R(-60,60),vy:R(-60,60),t:.6})}
 E=E.filter(e=>e.hp>0);
 for(const b of bul){b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt;if(B.some(r=>b.x>r.x&&b.x<r.x+r.w&&b.y>r.y&&b.y<r.y+r.h))b.t=0;
  if(b.own=='p'){for(const e of E)if(Math.hypot(e.x-b.x,e.y-b.y)<12){e.hp-=b.dmg;b.t=0}}
  else{const tg=P.car||P;if(P.dead<=0&&Math.hypot(tg.x-b.x,tg.y-b.y)<(P.car?20:11)){if(P.car)P.car.hp-=b.dmg*.4;else P.hp-=b.dmg;b.t=0}}}
 for(const b of bul)if(b.t<=0&&b.rk)boom(b.x,b.y);bul=bul.filter(b=>b.t>0);for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt}parts=parts.filter(p=>p.t>0);
 msgs.forEach(m=>m.life-=dt);msgs=msgs.filter(m=>m.life>0);flash=Math.max(0,flash-dt);tickM()}
// ---------- draw ----------
function drawCar(c){const s=carSpr(c.hp>0?c.col:'#333');g.save();g.translate(c.x,c.y);g.rotate(c.a);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(-18,-8,44,24);g.drawImage(s,-22,-12,44,24);
 if(c.ai=='cop'){const f=Math.floor(T0*8)%2;g.fillStyle=f?'#f00':'#00f';g.fillRect(-4,-9,6,9);g.fillStyle=f?'#00f':'#f00';g.fillRect(-4,0,6,9)}
 g.restore();if(c.hp<35){g.fillStyle='rgba(60,60,60,.5)';g.beginPath();g.arc(c.x+R(-6,6),c.y+R(-6,6)-8,10+R(0,6),0,TAU);g.fill()}}
function draw(){if(inside){drawInside();return}g.imageSmoothingEnabled=false;const w=cv.width,h=cv.height,t=P.car||P;cam.x+=(t.x-cam.x)*.15;cam.y+=(t.y-cam.y)*.15;
 Z+=((P.car?.9-Math.min(.2,spd(P.car)/2200):1)-Z)*.05;g.setTransform(1,0,0,1,0,0);g.fillStyle='#111';g.fillRect(0,0,w,h);
 g.setTransform(Z,0,0,Z,w/2-cam.x*Z,h/2-cam.y*Z);const vx0=cam.x-w/2/Z-60,vx1=cam.x+w/2/Z+60,vy0=cam.y-h/2/Z-60,vy1=cam.y+h/2/Z+60;
 const gx0=Math.max(0,vx0),gy0=Math.max(0,vy0),gx1=Math.min(W,vx1),gy1=Math.min(H,vy1);
 g.fillStyle=PT.road;g.fillRect(gx0,gy0,gx1-gx0,gy1-gy0);
 if(gx1>10*CELL){const sx=Math.max(gx0,10*CELL);g.fillStyle=PT.sand;g.fillRect(sx,gy0,gx1-sx,gy1-gy0);g.fillStyle=PT.road;for(let i=10;i<=COLS;i++)g.fillRect(i*CELL-50,0,RW,H);for(let j=0;j<=ROWS;j++)g.fillRect(10*CELL,j*CELL-50,5*CELL,RW)}
 g.strokeStyle='#d9c84a';g.lineWidth=2;g.setLineDash([14,14]);g.beginPath();for(let i=0;i<=COLS;i++){g.moveTo(i*CELL,0);g.lineTo(i*CELL,H)}for(let j=0;j<=ROWS;j++){g.moveTo(0,j*CELL);g.lineTo(W,j*CELL)}g.stroke();g.setLineDash([]);
g.stroke();g.setLineDash([]);
 if(goalPt){const r=34+Math.sin(T0*5)*5;g.strokeStyle='#ffd166';g.lineWidth=4;g.beginPath();g.arc(goalPt.x,goalPt.y,r,0,TAU);g.stroke()}
 g.textAlign='center';
for(let i=0;i<10;i++)for(let j=0;j<ROWS;j++){const x=i*CELL+38,y=j*CELL+38;if(x>vx1||x+244<vx0||y>vy1||y+244<vy0)continue;const pk=PKS.has(i+','+j);
 g.fillStyle=PT.walk;g.fillRect(x,y,244,244);g.strokeStyle='#000';g.lineWidth=1;g.strokeRect(x+12,y+12,220,220);g.fillStyle=pk?PT.grass:'#6b6a58';g.fillRect(x+12,y+12,220,220);
 if(pk)for(let q=0;q<9;q++){const tx=x+30+rs(i,j,q)*184,ty=y+30+rs(j,i,q+3)*184,r=12+rs(i,j,q+9)*8;g.fillStyle='#1d4a1a';g.beginPath();g.arc(tx,ty,r+2,0,TAU);g.fill();g.fillStyle='#2f6b2a';g.beginPath();g.arc(tx,ty,r,0,TAU);g.fill();g.fillStyle='#4d9a45';g.fillRect(tx-4,ty-4,4,4)}}
for(const b of B){if(b.x>vx1||b.x+b.w<vx0||b.y>vy1||b.y+b.h<vy0)continue;const so=4+b.f*2.5;
 g.fillStyle='rgba(0,0,0,.4)';g.fillRect(b.x+so,b.y+so,b.w,b.h);g.fillStyle=roof(b.c);g.fillRect(b.x,b.y,b.w,b.h);
 g.fillStyle='rgba(255,255,255,.2)';g.fillRect(b.x,b.y,b.w,3);g.fillRect(b.x,b.y,3,b.h);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(b.x,b.y+b.h-3,b.w,3);g.fillRect(b.x+b.w-3,b.y,3,b.h);
 g.strokeStyle='#000';g.lineWidth=2;g.strokeRect(b.x,b.y,b.w,b.h);
 if(b.k=='house'||b.k=='shop'){g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=3;g.beginPath();if(b.w>b.h){g.moveTo(b.x+4,b.y+b.h/2);g.lineTo(b.x+b.w-4,b.y+b.h/2)}else{g.moveTo(b.x+b.w/2,b.y+4);g.lineTo(b.x+b.w/2,b.y+b.h-4)}g.stroke();g.fillStyle='#222';g.fillRect(b.x+b.w-24,b.y+10,10,10)}
 if(b.k=='tower'){for(let q=1;q<=Math.min(3,b.f/3);q++){g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.strokeRect(b.x+12*q,b.y+12*q,b.w-24*q,b.h-24*q)}g.fillStyle='#888';g.fillRect(b.x+12,b.y+12,16,12);g.fillStyle='#333';g.fillRect(b.x+16,b.y+16,8,4);g.fillStyle='#777';g.fillRect(b.x+b.w-30,b.y+b.h-26,18,14);
  if(b.heli){g.strokeStyle='#ffd166';g.lineWidth=3;g.beginPath();g.arc(b.x+b.w/2,b.y+b.h/2,34,0,TAU);g.stroke();g.fillStyle='#ffd166';g.font='bold 30px system-ui';g.fillText('H',b.x+b.w/2,b.y+b.h/2+10)}}
 if(b.k=='shop')for(let q=0;q*10<b.w;q++){g.fillStyle=q%2?'#f1f1f1':'#e63946';g.fillRect(b.x+q*10,b.y+b.h,Math.min(10,b.w-q*10),8)}
 if(b.home){g.fillStyle='#ffd166';g.fillRect(DOOR.x-10,b.y-2,20,6)}
 if(b.dealer){g.fillStyle=b.broken?'#111':'#9bd7e8';g.fillRect(b.x+30,b.y+b.h-8,b.w-60,8)}}

 g.fillStyle='#fff';g.font='bold 15px system-ui';g.textAlign='center';for(const p of POIS)g.fillText(p.n,p.x,p.y-60);
 for(const b of bodies){g.save();g.translate(b.x,b.y);g.rotate(b.a);g.fillStyle='#7a0000';g.beginPath();g.arc(0,0,11,0,TAU);g.fill();g.drawImage(b.s[0],-12,-12,28,24);g.restore()}for(const p of peds)drawP(p,p.s,p.v>0?(p.ax?1.57:0):(p.ax?-1.57:Math.PI),0);for(const c of cars)drawCar(c);
 for(const e of E)drawP(e,e.boss?SP.boss:SP.thug,e.a,e.boss?14:10);
 if(!P.car&&P.dead<=0)drawP(P,SP.dick,P.a,[8,12,16,18,22,18][WI]);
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
 g.rotate(P.car?P.car.a:P.a);g.fillStyle='#fff';g.beginPath();g.moveTo(7,0);g.lineTo(-5,-5);g.lineTo(-5,5);g.fill();g.restore();g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(ox,oy,S,S);hudExtra()}
// ---------- weapons, home interior ----------
const WP=[{n:'Pistol',cd:.22,dmg:25,k:1,sp:.02,v:700,t:.8},{n:'SMG',cd:.08,dmg:12,k:1,sp:.12,v:750,t:.7},{n:'Shotgun',cd:.8,dmg:14,k:6,sp:.3,v:650,t:.35},{n:'Rifle',cd:.11,dmg:20,k:1,sp:.05,v:900,t:.9},{n:'Sniper',cd:1,dmg:100,k:1,sp:0,v:1400,t:1.2},{n:'Rockets',cd:1.2,dmg:0,k:1,sp:0,v:520,t:1.4,rk:1}];
const OP={},OPW={Shotgun:{cd:.3,dmg:80,k:16,sp:.35,t:.55},SMG:{cd:.025,dmg:35,sp:.05,t:1,v:1000}};let cb=[];
let WI=0,wheel=false,inside=false;const IP={x:300,y:370},S={stash:0};
function fire(){let w=WP[WI];if(OP[w.n])w={...w,...OPW[w.n]};P.cd=w.cd;for(let i=0;i<w.k;i++){const a=P.a+R(-w.sp,w.sp);bul.push({x:P.x+Math.cos(P.a)*14,y:P.y+Math.sin(P.a)*14,vx:Math.cos(a)*w.v,vy:Math.sin(a)*w.v,t:w.t,own:'p',dmg:w.dmg,rk:w.rk})}}
function cheat(c){if(!c.startsWith('Arrow'))return;cb.push(c.slice(5));if(cb.length>4)cb.shift();const s=cb.join();
 if(s=='Up,Down,Up,Down'){OP.Shotgun=!OP.Shotgun;WI=2;say('CHEAT: OP SHOTGUN '+(OP.Shotgun?'ON':'OFF'),'#f0f')}
 if(s=='Left,Right,Left,Right'){OP.SMG=!OP.SMG;WI=1;say('CHEAT: OP SMG '+(OP.SMG?'ON':'OFF'),'#f0f')}}
function boom(x,y){flash=.15;for(let i=0;i<24;i++)parts.push({x,y,vx:R(-200,200),vy:R(-200,200),t:.5});for(const e of E)if(Math.hypot(e.x-x,e.y-y)<100)e.hp-=150;
 for(const c of cars)if(Math.hypot(c.x-x,c.y-y)<110){c.hp-=90;c.vx+=(c.x-x)*3;c.vy+=(c.y-y)*3;if(c.ai=='traffic')c.ai=null}if(Math.hypot(P.x-x,P.y-y)<90)P.hp-=45}
function wheelSel(){const dx=mx-cv.width/2,dy=my-cv.height/2;if(Math.hypot(dx,dy)<38)return -1;const a=Math.atan2(dy,dx);let b=0,bd=9;for(let i=0;i<6;i++){const d=Math.abs(angd(-Math.PI/2+i*Math.PI/3,a));if(d<bd){bd=d;b=i}}return b}
function pickWheel(){const s=wheelSel();if(s>=0)WI=s;wheel=false}
function hudExtra(){const w=cv.width,h=cv.height;g.textAlign='right';g.font='bold 16px system-ui';g.fillStyle='#fff';g.fillText('['+WP[WI].n+']  B: weapons',w-20,h-24);
 if(!P.car&&D(P,DOOR)<55&&!wanted){g.textAlign='center';g.fillStyle='#ffd166';g.fillText('F: Enter home',w/2,h-70)}
 if(wheel){const cx=w/2,cy=h/2,sel=wheelSel();g.fillStyle='#000a';g.fillRect(0,0,w,h);
  for(let i=0;i<6;i++){const c=-Math.PI/2+i*Math.PI/3;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,150,c-Math.PI/6+.03,c+Math.PI/6-.03);g.closePath();g.fillStyle=i==sel?'#ffd166':'#2b2d33';g.fill();
   g.fillStyle=i==sel?'#000':'#fff';g.textAlign='center';g.font='bold 15px system-ui';g.fillText((i+1)+'. '+WP[i].n,cx+Math.cos(c)*98,cy+Math.sin(c)*98+5)}
  g.fillStyle='#111';g.beginPath();g.arc(cx,cy,38,0,TAU);g.fill();g.fillStyle='#fff';g.fillText(WP[WI].n,cx,cy+5)}}
const FUR=[{x:20,y:20,w:130,h:90,c:'#6d597a',n:'Bed',act(){P.hp=100;save(true);say('You slept. HP restored.','#8f8')}},
{x:200,y:20,w:150,h:40,c:'#222',n:'TV',act(){say('News: shootout in Southside. Black Sun is hiring.')}},
{x:380,y:20,w:90,h:60,c:'#ddd',n:'Fridge',act(){P.hp=Math.min(100,P.hp+25);say('Cold beer. +health')}},
{x:500,y:20,w:80,h:80,c:'#b08968',n:'Stash',act(){if(!S.stash){S.stash=1;P.cash+=800;say('Stash: +$800','#8f8')}else say('The stash is empty.')}},
{x:200,y:150,w:150,h:50,c:'#8d6e63',n:'Couch',act(){say('Dick: Long day for the cartel...')}},
{x:30,y:290,w:90,h:80,c:'#2b2d33',n:'Gun locker',act(){say('Press B (or 1-3) outside to pick pistol, SMG or shotgun.')}},
{x:470,y:260,w:100,h:70,c:'#a98467',n:'Table',act(){say('A photo of your family back in Sinaloa.')}}];
function hitI(o){for(const b of FUR){const nx=cl(o.x,b.x,b.x+b.w),ny=cl(o.y,b.y,b.y+b.h),dx=o.x-nx,dy=o.y-ny,d=Math.hypot(dx,dy);if(d<10&&d>.01){o.x=nx+dx/d*10;o.y=ny+dy/d*10}}o.x=cl(o.x,15,585);o.y=cl(o.y,15,385)}
const nearF=()=>FUR.find(f=>Math.hypot(IP.x-cl(IP.x,f.x,f.x+f.w),IP.y-cl(IP.y,f.y,f.y+f.h))<30);
function useF(){if(IP.y>350&&Math.abs(IP.x-300)<60){inside=false;P.x=DOOR.x;P.y=DOOR.y-5;return}const f=nearF();if(f)f.act()}
function updInside(dt){const dx=(key.KeyD||key.ArrowRight?1:0)-(key.KeyA||key.ArrowLeft?1:0),dy=(key.KeyS||key.ArrowDown?1:0)-(key.KeyW||key.ArrowUp?1:0),n=Math.hypot(dx,dy)||1;
 IP.x+=dx/n*130*dt;IP.y+=dy/n*130*dt;hitI(IP);T0+=dt;msgs.forEach(m=>m.life-=dt);msgs=msgs.filter(m=>m.life>0)}
function drawInside(){const w=cv.width,h=cv.height;g.setTransform(1,0,0,1,0,0);g.fillStyle='#0b0b0e';g.fillRect(0,0,w,h);g.translate(w/2-300,h/2-200);
 g.fillStyle='#8b6b4a';g.fillRect(0,0,600,400);g.fillStyle='rgba(0,0,0,.08)';for(let x=0;x<600;x+=40)g.fillRect(x,0,2,400);g.fillStyle='#9d0208';g.fillRect(180,230,240,90);
 g.strokeStyle='#222';g.lineWidth=10;g.strokeRect(0,0,600,400);g.fillStyle='#ffd166';g.fillRect(250,394,100,8);
 g.textAlign='center';g.font='12px system-ui';for(const f of FUR){g.fillStyle=f.c;g.fillRect(f.x,f.y,f.w,f.h);g.fillStyle='#fff';g.fillText(f.n,f.x+f.w/2,f.y+f.h/2+4)}
 g.fillStyle='#ffd166';g.beginPath();g.arc(IP.x,IP.y,9,0,TAU);g.fill();
 const f=nearF(),ex=IP.y>350&&Math.abs(IP.x-300)<60;g.font='bold 16px system-ui';if(ex||f){g.fillStyle='#fff';g.fillText(ex?'F: Leave':'F: Use '+f.n,300,430)}
 g.setTransform(1,0,0,1,0,0);g.textAlign='left';g.font='bold 22px system-ui';g.fillStyle='#8f8';g.fillText('$'+P.cash,20,34);g.textAlign='center';g.font='bold 18px system-ui';msgs.forEach((m,i)=>{g.fillStyle=m.c;g.fillText(m.t,w/2,40+i*24)})}
const NM=[{who:'Don Ernesto',n:'Package Run',d:'Pick up a package for the Black Sun cartel and deliver it across town in 100 seconds.',run:function*(){
 say('Don Ernesto: Pick up the package. Do not open it.');goal('Pick up the package',PICK);yield*until(()=>near(PICK,60));
 wanted=1;say('Federales spotted you!','#8af');const c=mk(PICK.x-400,PICK.y+25,0,'cop','cop');c.m=1;
 let t=100;goal('Deliver the package to the desert drop (100s)',DROP);ms.guard=()=>{t-=DT;return t<=0&&'Too slow'};
 yield*until(()=>near(DROP,70));ms.guard=null;return 1200}},
{who:'Chuy',n:'Collections',d:'Three shop owners are behind on protection money. Visit them.',run:function*(){
 for(let n=0;n<3;n++){const p=SHOPS[n];goal('Collect from shop '+(n+1)+'/3',p);yield*until(()=>near(p,90));spawnE(2,p.x,p.y,90);say('He brought friends!','#f88');goal('Take out the bodyguards',null);yield*until(()=>!E.some(e=>e.m));P.cash+=300;say('Collected +$300','#8f8')}
 return 600}},
{who:'Don Ernesto',n:'Rival Boss',d:'The boss of Los Perros hides in the desert. End him.',run:function*(){
 say('Don Ernesto: Go to the desert. Bring me his ring.');goal('Go to the desert hideout',RIV);yield*until(()=>near(RIV,260));
 spawnE(1,RIV.x,RIV.y,100,1);spawnE(6,RIV.x,RIV.y,220);goal('Eliminate the boss and his crew',null);yield*until(()=>!E.some(e=>e.m));return 3000}}];
M.push(...NM);
// ---------- pixel art ----------
function tile(fn){const c=document.createElement('canvas');c.width=c.height=16;fn(c.getContext('2d'));const d=document.createElement('canvas');d.width=d.height=32;const y=d.getContext('2d');y.imageSmoothingEnabled=false;y.drawImage(c,0,0,32,32);return g.createPattern(d,'repeat')}
const sh=(c,a)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(c.substr(i,2),16)+a)).toString(16).padStart(2,'0')).join('');
const nz=(x,c,n)=>{for(let i=0;i<n;i++){x.fillStyle=sh(c,Math.floor(R(-16,16)));x.fillRect(Math.floor(R(0,16)),Math.floor(R(0,16)),1,1)}};
const base=(c,f)=>tile(x=>{x.fillStyle=c;x.fillRect(0,0,16,16);if(f)f(x);nz(x,c,22)});
const PT={road:base('#4b4a68'),sand:base('#caa86b'),grass:base('#3f7d3a'),walk:base('#c4ba8a',x=>{x.fillStyle='#a39a6c';x.fillRect(0,0,16,1);x.fillRect(0,0,1,16);x.fillRect(0,8,16,1);x.fillRect(8,0,1,16)})},roofP={};
const roof=c=>roofP[c]||(roofP[c]=base(c,x=>{x.fillStyle=sh(c,28);x.fillRect(0,0,8,1);x.fillRect(0,0,1,8);x.fillRect(8,8,8,1);x.fillRect(8,8,1,8);x.fillStyle=sh(c,-30);x.fillRect(0,7,8,1);x.fillRect(7,0,1,8);x.fillRect(8,15,8,1);x.fillRect(15,8,1,8)}));
function ppl(sh_,sk,hr,ac,fr){const c=document.createElement('canvas');c.width=14;c.height=12;const x=c.getContext('2d'),p=(f,a,b,w,h)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};
 p('#000',2,1,8,10);p(sh_,3,2,6,8);const arm=(ax,ay)=>{p('#000',ax-1,ay-1,5,4);p(sk,ax,ay,3,2)};arm(8+fr,2);arm(9-fr,8);
 p('#000',3,3,7,7);p(sk,4,4,5,5);p(hr,4,4,3,5);if(ac)p(ac,6,4,1,5);return c}
const mkS=(a,b,c,d)=>[ppl(a,b,c,d,0),ppl(a,b,c,d,1)];
const SP={dick:mkS('#f2f2f2','#c68642','#111','#d62828'),thug:mkS('#2a5db0','#e0ac69','#222',0),boss:mkS('#6a1b9a','#e0ac69','#ddd','#ffd166'),
 peds:[mkS('#d62828','#f1c27d','#5a3a1a',0),mkS('#2a9d8f','#8d5524','#111',0),mkS('#e9c46a','#e0ac69','#c9a227',0),mkS('#8d99ae','#c68642','#222',0),mkS('#f4a261','#f1c27d','#a33',0)]};
function drawP(o,spr,a,gun){g.save();g.translate(o.x,o.y);g.rotate(a);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(2,2,9,0,TAU);g.fill();g.drawImage(spr[Math.floor(T0*8+o.x)%2],-12,-12,28,24);if(gun){g.fillStyle='#111';g.fillRect(8,-2,gun,4)}g.restore()}
const carC={};
function carSpr(col){return carC[col]||(carC[col]=(()=>{const c=document.createElement('canvas');c.width=22;c.height=12;const x=c.getContext('2d'),p=(f,a,b,w,h)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};
 p('#111',1,0,20,12);p(col,2,1,18,10);p(sh(col,30),15,2,4,8);p(sh(col,-40),4,2,9,8);p('#9fd3e6',13,2,2,8);p('#7fb0c4',3,2,1,8);
 p('#ffe36e',20,2,2,2);p('#ffe36e',20,8,2,2);p('#c1121f',0,2,1,2);p('#c1121f',0,8,1,2);p('#000',4,0,4,1);p('#000',4,11,4,1);p('#000',14,0,4,1);p('#000',14,11,4,1);return c})())}
let bodies=[],peds=[];
for(let k=0;k<45;k++){const ax=k%2,side=Math.random()<.5?-44:44,l=1+Math.floor(R(0,ax?9:ROWS-1));peds.push({ax,x:ax?l*CELL+side:R(100,10*CELL-100),y:ax?R(100,H-100):l*CELL+side,v:R(25,45)*(Math.random()<.5?-1:1),s:pick(SP.peds)})}
// ---------- input & loop ----------
addEventListener('keydown',e=>{key[e.code]=1;if(['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(!started)return;if(!e.repeat)cheat(e.code);
 if(e.code=='Tab'){phoneOpen=!phoneOpen;rph()}
 if(e.code=='KeyB'&&!phoneOpen&&!inside)wheel=!wheel;if(/^Digit[1-6]$/.test(e.code))WI=+e.code[5]-1;if(e.code=='KeyF'&&inside)useF();else if(e.code=='KeyF'&&!P.car&&D(P,DOOR)<55&&!wanted&&!phoneOpen&&!wheel&&P.dead<=0){inside=true;IP.x=300;IP.y=370}else if(e.code=='KeyF'&&!phoneOpen&&P.dead<=0){if(P.car){const c=P.car;P.car=null;P.x=c.x+Math.cos(c.a+1.57)*32;P.y=c.y+Math.sin(c.a+1.57)*32;hitB(P,10)}
  else{let b=null,bd=60;for(const c of cars){const d=D(c,P);if(d<bd&&c.hp>0){b=c;bd=d}}if(b){P.car=b;if(b.ai=='traffic'||b.ai=='cop')b.ai=null;if(wanted&&b.t==TY.cop)wanted=wanted}}}});
addEventListener('keyup',e=>key[e.code]=0);addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY});
cv.addEventListener('mousedown',()=>{if(wheel){pickWheel();return}mouseDown=true});addEventListener('mouseup',()=>mouseDown=false);
document.getElementById('play').onclick=()=>{intro.hidden=true;started=true};
load();cam.x=P.x;cam.y=P.y;spawnTraffic(26);say('Tip: press Tab for your phone and start Chuy\'s first job.','#ffd166');
let last=performance.now(),as=0;
(function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;if(started&&!phoneOpen&&!wheel){update(dt);as+=dt;if(as>15){as=0;save()}}draw();requestAnimationFrame(loop)})(last);
