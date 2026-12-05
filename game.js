'use strict';
const cv=document.getElementById('c'),g=cv.getContext('2d'),ph=document.getElementById('phone'),intro=document.getElementById('intro');
const fit=()=>{cv.width=innerWidth;cv.height=innerHeight};addEventListener('resize',fit);fit();
const CELL=440,RW=160,RH=80,COLS=15,ROWS=11,W=COLS*CELL,H=ROWS*CELL,TAU=Math.PI*2;
const R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const angd=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const DEAL={x:3.5*CELL,y:7*CELL,n:'Shady Motors'},WIN={x:3.5*CELL,y:6*CELL+338},BEACH={x:CELL*.4,y:9*CELL,n:'Beach House'},HOME={x:2*CELL,y:5*CELL,n:'Home'},MANSION={x:6*CELL,y:3*CELL,n:'Hillcrest Mansion'};
const POIS=[DEAL,BEACH,HOME,MANSION];
const zone=(x,y)=>x>=10*CELL?'desert':y<5*CELL?'down':'south';
const TY={sedan:{n:'Halden Sedan',acc:330,max:330,hp:100},sport:{n:'Ryker GT',acc:520,max:470,hp:90},suv:{n:'Boro Trailhawk',acc:380,max:360,hp:150},cop:{n:'Solis PD Cruiser',acc:470,max:440,hp:120},swat:{n:'SWAT Van',acc:520,max:480,hp:240},taxi:{n:'Yellow Cab',acc:350,max:340,hp:100},pickup:{n:'Rancho Pickup',acc:360,max:350,hp:140},van:{n:'Delivery Van',acc:300,max:300,hp:130,sx:1.15},bike:{n:'Street Bike',acc:620,max:520,hp:45,sx:.8,sy:.55},bus:{n:'City Bus',acc:240,max:260,hp:260,sx:1.7,sy:1.2}};
const CC=['#c1121f','#2a9d8f','#e9c46a','#457b9d','#f4f1de','#6d597a','#e76f51','#8d99ae'];
// ---------- world ----------
const B=[];
const DOOR={x:2.5*CELL,y:5*CELL+96},PICK={x:6*CELL,y:5*CELL},DROP={x:11*CELL,y:5*CELL},RIV={x:12*CELL,y:3*CELL},SHOPS=[{x:4*CELL,y:7*CELL},{x:8*CELL,y:5*CELL},{x:7*CELL,y:2*CELL}];
const rs=(i,j,k)=>{const v=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5;return v-Math.floor(v)},pick2=(a,v)=>a[Math.floor(v*a.length)],PKS=new Set(),GRS=new Set();
const HC=['#7a5c58','#6b705c','#8d6e63','#7f5539','#a68a64','#9c6644','#5e6472','#b5838d','#6d6875'],TC=['#4a5568','#3d5a80','#5c677d','#495057','#2f4858','#6c757d'];
const FE=[{t:'park',n:'Solis Park',i:4,j:1,w:2,h:2},{t:'arena',n:'Solis Arena',i:0,j:2,w:2,h:2},{t:'mall',n:'Plaza Mall',i:7,j:7,w:2,h:2},{t:'ind',n:'Docks Yard',i:3,j:9,w:3,h:2}],RM=new Set(),ES=['#3d405b','#4a4e69','#5e548e','#22333b'];
const inF=(i,j)=>FE.some(f=>i>=f.i&&i<f.i+f.w&&j>=f.j&&j<f.j+f.h),fr=f=>({x0:f.i*CELL+RH,y0:f.j*CELL+RH,x1:(f.i+f.w)*CELL-RH,y1:(f.j+f.h)*CELL-RH});
const inFp=(x,y)=>FE.some(f=>{const q=fr(f);return x>q.x0+36&&x<q.x1-36&&y>q.y0+36&&y<q.y1-36});
const segOK=(i,j,d)=>!RM.has(d==0?'h,'+i+','+j:d==2?'h,'+(i-1)+','+j:d==1?'v,'+i+','+j:'v,'+i+','+(j-1));
const offR=c=>inFp(c.x,c.y)||RM.has(c.d%2==0?'h,'+Math.floor(c.x/CELL)+','+Math.round(c.y/CELL):'v,'+Math.round(c.x/CELL)+','+Math.floor(c.y/CELL));
const PI=[[2,5],[6,5],[8,5],[4,7],[3,7],[5,4],[6,3],[7,2],[0,9],[1,9]],prot=(i,j)=>PI.some(p=>p[0]==i&&p[1]==j);
for(const f of FE){for(let j=f.j+1;j<f.j+f.h;j++)for(let i=f.i;i<f.i+f.w;i++)RM.add('h,'+i+','+j);for(let i=f.i+1;i<f.i+f.w;i++)for(let j=f.j;j<f.j+f.h;j++)RM.add('v,'+i+','+j);const q=fr(f);POIS.push({n:f.n,x:(q.x0+q.x1)/2,y:(q.y0+q.y1)/2+10})}
for(const j of[6,8,10])for(let i=0;i<10;i++)if(rs(i,j,77)<.22&&!prot(i,j)&&!prot(i+1,j)&&!inF(i,j)&&!inF(i,j-1))RM.add('h,'+i+','+j);
for(let i=1;i<10;i++)for(let j=5;j<10;j++)if(rs(i,j,78)<.16&&!prot(i,j)&&!prot(i,j+1)&&!inF(i,j)&&!inF(i-1,j))RM.add('v,'+i+','+j);
function featB(){for(const f of FE){const q=fr(f),ix=q.x0+32,iy=q.y0+32,iw=q.x1-q.x0-64,ih=q.y1-q.y0-64;
 if(f.t=='park')B.push({x:ix+iw*.3,y:iy+ih*.3,w:iw*.4,h:ih*.4,k:'water',c:'#2b6cb0'});
 else if(f.t=='mall')B.push({x:ix+60,y:iy+60,w:iw-120,h:ih-120,c:'#8d99ae',k:'tower',f:3});
 else if(f.t=='arena')B.push({x:ix+30,y:iy+30,w:iw-60,h:ih-60,c:'#9c4a5a',k:'tower',f:5});
 else for(let a=0;a<3;a++)for(let b=0;b<2;b++){const w=(iw-100)/3,h=(ih-90)/2;B.push({x:ix+20+a*(w+30),y:iy+30+b*(h+30),w,h,c:pick2(TC,rs(a,b,9)),k:'tower',f:2})}}}
function drawFeat(f,a,b,c,d){const q=fr(f);if(q.x0>b||q.x1<a||q.y0>d||q.y1<c)return;const w=q.x1-q.x0,h=q.y1-q.y0,ix=q.x0+32,iy=q.y0+32,iw=w-64,ih=h-64;
 g.fillStyle=PT.walk;g.fillRect(q.x0,q.y0,w,h);g.strokeStyle='#000';g.lineWidth=1;g.strokeRect(ix,iy,iw,ih);
 if(f.t=='park'){g.fillStyle=PT.grass;g.fillRect(ix,iy,iw,ih);g.strokeStyle='#c4ba8a';g.lineWidth=16;g.beginPath();g.moveTo(ix,iy+ih/2);g.lineTo(ix+iw,iy+ih/2);g.moveTo(ix+iw/2,iy);g.lineTo(ix+iw/2,iy+ih);g.stroke();
  for(let k=0;k<45;k++){const tx=ix+20+rs(f.i,f.j,k)*(iw-40),ty=iy+20+rs(f.j,f.i,k+5)*(ih-40),r=9+rs(k,1,2)*8;g.fillStyle='#1d4a1a';g.beginPath();g.arc(tx,ty,r+2,0,TAU);g.fill();g.fillStyle='#2f6b2a';g.beginPath();g.arc(tx,ty,r,0,TAU);g.fill()}}
 else if(f.t=='mall'){g.fillStyle='#55555e';g.fillRect(ix,iy,iw,ih);for(let k=0;k<iw;k+=18){g.fillStyle='#ddd';g.fillRect(ix+k,iy+4,2,26);g.fillRect(ix+k,iy+ih-30,2,26);if(rs(k,1,3)<.5){g.fillStyle=CC[Math.floor(rs(k,2,3)*8)];g.fillRect(ix+k+4,iy+7,10,20)}if(rs(k,3,4)<.5){g.fillStyle=CC[Math.floor(rs(k,4,4)*8)];g.fillRect(ix+k+4,iy+ih-27,10,20)}}}
 else{g.fillStyle=f.t=='arena'?'#6b6a58':'#6f6f78';g.fillRect(ix,iy,iw,ih);if(f.t=='ind')for(let k=0;k<16;k++){g.fillStyle=CC[k%8];g.fillRect(ix+10+rs(k,f.i,7)*(iw-60),iy+10+rs(f.j,k,8)*(ih-30),40,16)}}}
for(let i=0;i<10;i++)for(let j=0;j<ROWS;j++){if(inF(i,j))continue;const x=i*CELL+112,y=j*CELL+112,s=216,r=k=>rs(i,j,k);
 if(i==3&&j==6)B.push({x,y,w:s,h:s,c:'#2a6f97',dealer:1,f:3});
 else if(i==2&&j==5)B.push({x,y,w:s,h:s,c:'#2a9d8f',home:1,k:'house',f:2});
 else if(j<5&&r(1)<.12)PKS.add(i+','+j);
 else{const dt=j<5,n=dt?1+Math.floor(r(3)*3):(i<4?3+Math.floor(r(1)*3):i<7?1+Math.floor(r(1)*4):1+Math.floor(r(1)*2)),gap=12,wt=[];let tw=0;for(let q=0;q<n;q++){wt[q]=.7+r(q+30)*1.2;tw+=wt[q]}const av=s-gap*(n-1);let cx=x;if(!dt&&(n>1||i>=7))GRS.add(i+','+j);
  for(let q=0;q<n;q++){const w=av*wt[q]/tw,mn=dt?110:(i<4?40:60),d=n==1?s:mn+Math.floor(r(q+5)*(s-mn)),top=r(q+9)<.5,by=top?y:y+s-d,c=pick2(dt?TC:(i>=7?ES:HC),r(q+13));
   if(dt)B.push({x:cx,y:by,w,h:d,c,k:'tower',f:4+Math.floor(r(q+6)*10),heli:r(q+7)<.2});
   else{const sp=r(q+2)<.25;B.push({x:cx,y:by,w,h:d,c,k:sp?'shop':'house',f:1+Math.floor(r(q+20)*3)});
    if(!sp&&w>70&&d>70&&r(q+40)<(i>=7?.9:.5)){const ww=w*.5,wd=d*.45,wy=top?by+d-3:by-wd+3;if(wy>=y&&wy+wd<=y+s)B.push({x:cx+(r(q+41)<.5?0:w-ww),y:wy,w:ww,h:wd,c,k:'house',f:1})}}
   cx+=w+gap}}}
featB();

function hitB(o,r){let hit=null;for(const b of B){const nx=cl(o.x,b.x,b.x+b.w),ny=cl(o.y,b.y,b.y+b.h);let dx=o.x-nx,dy=o.y-ny,d=Math.hypot(dx,dy);
 if(d<r){if(d<.01){dx=1;dy=0;d=1}dx/=d;dy/=d;o.x=nx+dx*r;o.y=ny+dy*r;hit={x:dx,y:dy}}}
 o.x=cl(o.x,30,W-30);o.y=cl(o.y,30,H-30);return hit}
// minimap prerender (1/8 scale)
const mm=document.createElement('canvas');mm.width=W/8;mm.height=H/8;
{const m=mm.getContext('2d');m.scale(1/8,1/8);m.fillStyle='#3c4252';m.fillRect(0,0,10*CELL,5*CELL);m.fillStyle='#4a4540';m.fillRect(0,5*CELL,10*CELL,6*CELL);m.fillStyle='#c8a66a';m.fillRect(10*CELL,0,5*CELL,H);
 m.fillStyle='#2b2d33';for(let i=0;i<=COLS;i++)m.fillRect(i*CELL-RH,0,RW,H);for(let j=0;j<=ROWS;j++)m.fillRect(0,j*CELL-RH,W,RW);
 m.fillStyle='#4a4540';for(const e of RM){const[t,a,b]=e.split(','),i=+a,j=+b;if(t=='h')m.fillRect(i*CELL+RH,j*CELL-RH,CELL-2*RH,RW);else m.fillRect(i*CELL-RH,j*CELL+RH,RW,CELL-2*RH)}for(const f of FE){const q=fr(f);m.fillStyle=f.t=='park'?'#3f7d3a':'#6f6f78';m.fillRect(q.x0,q.y0,q.x1-q.x0,q.y1-q.y0)}
for(const b of B){m.fillStyle=b.dealer?'#4cc9f0':b.k=='water'?'#2b6cb0':'#80808a';m.fillRect(b.x,b.y,b.w,b.h)}}
// ---------- state ----------
let cars=[],E=[],bul=[],parts=[],msgs=[],ms=null,wanted=0,goalPt=null,goalTxt='',DT=.016,T0=0,Z=1,started=false,phoneOpen=false,done=[],mouseDown=false,mx=0,my=0,flash=0;
const cam={x:2*CELL+120,y:5*CELL},P={x:2*CELL+120,y:5*CELL,a:0,hp:100,car:null,cash:500,dead:0,cd:0},key={};
const say=(t,c,l)=>msgs.push({t,c:c||'#fff',life:l||5});
function mk(x,y,a,t,ai,col){const c={x,y,a,vx:0,vy:0,t:TY[t],hp:TY[t].hp,ai,d:Math.round(((a%TAU)+TAU)%TAU/(Math.PI/2))%4,sv:0,col:col||(t=='cop'?'#f1f1f1':t=='taxi'?'#f4c430':t=='bus'?'#2a9d8f':pick(CC))};cars.push(c);return c}
const DX=[1,0,-1,0],DY=[0,1,0,-1];
function lane(c,i,j){c.x=i*CELL+(c.d==1?-40:c.d==3?40:0);c.y=j*CELL+(c.d==0?40:c.d==2?-40:0);c.a=c.d*Math.PI/2}
function spawnTraffic(n){for(let k=0;k<n;k++){const c=mk(0,0,0,pick(['sedan','sedan','sedan','sport','taxi','taxi','pickup','van','bus','bike']),'traffic');c.d=Math.floor(R(0,4));const i=1+Math.floor(R(0,COLS-1)),j=1+Math.floor(R(0,ROWS-1));
 lane(c,i,j);if(c.d%2==0)c.x=R(120,W-120);else c.y=R(120,H-120);if(D(c,P)<400||offR(c)){cars.pop();k--}}}
// ---------- physics ----------
function bump(c,h){const imp=-(c.vx*h.x+c.vy*h.y);if(imp>0){c.vx+=h.x*imp*1.4;c.vy+=h.y*imp*1.4;if(imp>110)c.hp-=(imp-100)*.12}}
function drive(c,dt,k){const fx=Math.cos(c.a),fy=Math.sin(c.a);let f=c.vx*fx+c.vy*fy,l=-c.vx*fy+c.vy*fx;
 const em=c==P.car?1+.12*MOD.eng:1;if(k.u)f+=c.t.acc*em*(1-cl(f/(c.t.max*em),0,1))*dt;if(k.d)f-=(f>20?750:c.t.acc*.5)*dt;f=Math.max(f,-120);f*=Math.exp(-.6*dt);
 l*=Math.exp(-(k.hb?1.1:(RAIN()?6.5:9)+(c==P.car?MOD.tire*3:0))*dt);if(k.hb)f*=Math.exp(-.9*dt);
 c.a+=((k.r?1:0)-(k.l?1:0))*2.7*cl(f/130,-1,1)/(1+Math.abs(f)/450)*dt*(k.hb?1.5:1);
 c.vx=fx*f-fy*l;c.vy=fy*f+fx*l;free(c,dt,1)}
function free(c,dt,keep){if(!keep){c.vx*=Math.exp(-2.2*dt);c.vy*=Math.exp(-2.2*dt)}c.x+=c.vx*dt;c.y+=c.vy*dt;for(const k of[-14*(c.t.sx||1),0,14*(c.t.sx||1)]){const t={x:c.x+Math.cos(c.a)*k,y:c.y+Math.sin(c.a)*k},ox=t.x,oy=t.y,h=hitB(t,12);if(h){c.x+=t.x-ox;c.y+=t.y-oy;bump(c,h)}}}
function traffic(c,dt){const ax=Math.cos(c.a),ay=Math.sin(c.a);let go=1;
 for(const o of cars.concat(P.car?[]:[P])){if(o==c)continue;const dx=o.x-c.x,dy=o.y-c.y,rel=dx*ax+dy*ay,lat=Math.abs(-dx*ay+dy*ax);if(rel>0&&rel<80&&lat<26)go=0}
 c.sv+=((go?95:0)-c.sv)*3*dt;c.vx=ax*c.sv;c.vy=ay*c.sv;const ox=c.x,oy=c.y;c.x+=c.vx*dt;c.y+=c.vy*dt;
 let cross=null;if(c.d%2==0){const a0=Math.floor(ox/CELL),a1=Math.floor(c.x/CELL);if(a0!=a1)cross=[Math.max(a0,a1),Math.round(c.y/CELL)]}
 else{const a0=Math.floor(oy/CELL),a1=Math.floor(c.y/CELL);if(a0!=a1)cross=[Math.round(c.x/CELL),Math.max(a0,a1)]}
 if(cross){const [i,j]=cross;const ok=d=>{const a=i+DX[d],b=j+DY[d];return a>=1&&a<COLS&&b>=1&&b<ROWS&&segOK(i,j,d)};
  let opts=[0,1,2,3].filter(d=>d!=(c.d+2)%4&&ok(d));if(!opts.length)opts=[(c.d+2)%4];
  c.d=Math.random()<.55&&opts.includes(c.d)?c.d:pick(opts);lane(c,i,j)}}
function chase(c,dt){const t=P.car||P,dx=t.x-c.x,dy=t.y-c.y,da=angd(c.a,Math.atan2(dy,dx)),d=Math.hypot(dx,dy);
 const k={l:da<-.12,r:da>.12,u:Math.abs(da)<1.4&&(P.car||d>50),d:Math.abs(da)>2.2&&d<220,hb:Math.abs(da)>.9&&c.vx*c.vx+c.vy*c.vy>48400};
 if(c.hp>0)drive(c,dt,k);else free(c,dt)}
// ---------- missions ----------
const goal=(t,p)=>{goalTxt=t;goalPt=p||null};
const near=(p,r)=>D(P.car||P,p)<r;
function* until(f){while(!f())yield}
function spawnE(n,cx,cy,sp,boss){for(let k=0;k<n;k++){const h=Math.random()<.5;E.push({x:h?cx+R(-sp,sp):cx+R(-30,30),y:h?cy+R(-30,30):cy+R(-sp,sp),hp:boss?150:60,a:0,cd:R(.5,1.5),m:1,boss,v:Math.floor(Math.random()*3)})}}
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
function startMission(i){phoneOpen=false;ms={i,gen:(function*(){yield*talk(STORY[i]||[M[i].who+': '+M[i].fl]);const r=yield*M[i].run();yield*talk(OUT[i]||['Nice work. Here is your cut.']);return r})(),guard:null};say(M[i].n,'#ffd166')}
function endM(){E=E.filter(e=>!e.m);cars=cars.filter(c=>!(c.m&&c!=P.car));cars.forEach(c=>c.m=0);ms=null;goalPt=null;goalTxt='';wanted=0}
function tickM(){if(!ms)return;try{if(P.dead>0)throw'You died';const gd=ms.guard&&ms.guard();if(gd)throw gd;const r=ms.gen.next();
 if(r.done){const i=ms.i;if(!done.includes(i)){done.push(i);P.cash+=r.value;say('MISSION PASSED +$'+r.value,'#8f8')}else say('MISSION PASSED','#8f8');endM();save();nextI=i+1;nextT=5}}
 catch(e){if(typeof e!='string')console.error(e);say('MISSION FAILED: '+e+' – retrying...','#f55');nextI=ms.i;nextT=5;endM()}}
// ---------- save ----------
function save(m){const t=P.car||P;localStorage.setItem('plo1',JSON.stringify({cash:P.cash,done,x:t.x,y:t.y,hp:P.hp,W:WI,stash:S.stash,own:OWN,am:AM,mod:MOD}));if(m)say('Game saved','#8f8')}
function load(){try{const s=JSON.parse(localStorage.getItem('plo1'));if(s){P.cash=s.cash;done=s.done||[];P.x=s.x;P.y=s.y;P.hp=Math.max(40,s.hp);WI=s.W==null?6:s.W;if(s.own)Object.assign(OWN,s.own);if(s.am)Object.assign(AM,s.am);if(s.mod)Object.assign(MOD,s.mod);S.stash=s.stash||0}}catch(e){}}
function resetGame(){localStorage.removeItem('plo1');location.reload()}
function rph(){ph.hidden=!phoneOpen;if(!phoneOpen)return;
 ph.innerHTML=`<div class=pt><span>Petty Larceny OS</span><span>$${P.cash}</span></div><div class=po>${ms?'Objective: '+goalTxt:'No active mission'}</div>`+
 M.map((m,i)=>{const dn=done.includes(i),lk=i>0&&!done.includes(i-1)&&!dn;return`<div class=pm><b>${m.who}</b> – ${m.n}<small>${m.d}</small><button ${ms||lk?'disabled':''} onclick="startMission(${i})">${dn?'Replay':lk?'Locked':'Start'}</button></div>`}).join('')+
 `<div class=pb><button onclick="save(true)">Save</button><button onclick="resetGame()">New game</button></div><small>Autosaves every 15s &amp; after missions.</small>`}
// ---------- update ----------
function respawn(){const sp=NET?LOC():HOME;P.x=sp.x+60;P.y=sp.y;P.hp=100;P.car=null;P.cash=Math.max(0,P.cash-100)}
function update(dt){DT=dt;T0+=dt;if(inside){updInside(dt);return}const hp0=P.hp,pc0=P.car,ch0=pc0?pc0.hp:0;const k={u:key.KeyW||key.ArrowUp,d:key.KeyS||key.ArrowDown,l:key.KeyA||key.ArrowLeft,r:key.KeyD||key.ArrowRight,hb:key.Space};if(joy.on){k.u=k.u||joy.y<-.35;k.d=k.d||joy.y>.35;k.l=k.l||joy.x<-.35;k.r=k.r||joy.x>.35}
 if(P.dead>0){P.dead-=dt;if(P.dead<=0)respawn()}
 else if(!P.car){let dx=(k.r?1:0)-(k.l?1:0),dy=(k.d?1:0)-(k.u?1:0);const n=Math.hypot(dx,dy)||1,s=key.ShiftLeft?240:150;
  P.x+=dx/n*s*dt;P.y+=dy/n*s*dt;hitB(P,9);P.a=TOUCH?touchAim():Math.atan2((my-cv.height/2)/Z+cam.y-P.y,(mx-cv.width/2)/Z+cam.x-P.x);
  P.cd-=dt;if(mouseDown&&P.cd<=0)fire()}
 else{const c=P.car;if(c.hp>0)drive(c,dt,k);else{free(c,dt);P.hp-=8*dt}P.x=c.x;P.y=c.y}
 if(P.hp<100&&P.hp>0)P.hp+=1.5*dt;if(P.hp<=0&&P.dead<=0){P.dead=3.5;say('WASTED','#f55');if(NET)netDead()}
 for(const c of cars){if(c==P.car)continue;if(c.rem){}else if(c.ai=='traffic')traffic(c,dt);else if(c.ai=='cop')chase(c,dt);else free(c,dt);
  const sp=spd(c);if(sp>100){if(!P.car&&P.dead<=0&&D(c,P)<26&&P.ht<=0){P.hp-=sp*.22;if(c.rid)lastBy=c.rid;P.ht=.5;P.kx=c.vx*.8;P.ky=c.vy*.8;say('Run over!','#f55')}for(const e of E)if(D(c,e)<24)e.hp-=sp*.5*dt}}
 for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j];if(Math.hypot(b.x-a.x,b.y-a.y)>75)continue;
 for(const ka of[-13,0,13])for(const kb of[-13,0,13]){const sa=a.t.sx||1,sb=b.t.sx||1,ax=a.x+Math.cos(a.a)*ka*sa,ay=a.y+Math.sin(a.a)*ka*sa,bx=b.x+Math.cos(b.a)*kb*sb,by=b.y+Math.sin(b.a)*kb*sb;let dx=bx-ax,dy=by-ay;const d=Math.hypot(dx,dy);
  if(d<24&&d>.01){dx/=d;dy/=d;const o=(24-d)/2;a.x-=dx*o;a.y-=dy*o;b.x+=dx*o;b.y+=dy*o;const rel=(a.vx-b.vx)*dx+(a.vy-b.vy)*dy;
   if(rel>0){const im=rel*.9;a.vx-=dx*im;a.vy-=dy*im;b.vx+=dx*im;b.vy+=dy*im;if(rel>90){a.hp-=(rel-80)*.1;b.hp-=(rel-80)*.1}if(a.ai=='traffic')a.ai=null;if(b.ai=='traffic')b.ai=null}}}}
 cars=cars.filter(c=>!c.gone);for(const p of peds){const tg=P.car||P;p.ht-=dt;
 if(p.st==0){if(inFp(p.x,p.y))p.v*=-1;p[p.ax?'y':'x']+=p.v*dt;const q=p.ax?p.y:p.x;if(q<80||q>(p.ax?H:10*CELL)-80||Math.random()<.002)p.v*=-1;p.a=p.v>0?(p.ax?1.57:0):(p.ax?-1.57:Math.PI)}
 else{const d=D(p,tg),ta=Math.atan2(tg.y-p.y,tg.x-p.x);
  if(p.st==1){p.a=ta+Math.PI;p.x+=Math.cos(p.a)*120*dt;p.y+=Math.sin(p.a)*120*dt;if(d>700&&Math.random()<.01)p.st=0}
  else{p.a=ta;if(d>140){p.x+=Math.cos(ta)*60*dt;p.y+=Math.sin(ta)*60*dt}p.cd-=dt;if(d<330&&p.cd<=0&&P.dead<=0){p.cd=R(.9,1.6);const a=ta+R(-.2,.2);bul.push({x:p.x,y:p.y,vx:Math.cos(a)*400,vy:Math.sin(a)*400,t:1,own:'e',dmg:6})}}
  hitB(p,8)}
 p.x+=p.kx*dt;p.y+=p.ky*dt;p.kx*=Math.exp(-5*dt);p.ky*=Math.exp(-5*dt);if(p.kx*p.kx+p.ky*p.ky>400)hitB(p,8);
 if(!P.car&&P.dead<=0){const d=D(p,P);if(d<16&&d>.1){p.x+=(p.x-P.x)/d*(16-d);p.y+=(p.y-P.y)/d*(16-d)}}
 for(const c of cars){const sp=Math.hypot(c.vx,c.vy);if(sp>30&&D(c,p)<22){if(sp>70){if(p.ht<=0){p.hp-=sp*.5;p.ht=.4;if(c==P.car)p.by=1;p.kx+=c.vx*.9;p.ky+=c.vy*.9;for(let i=0;i<5;i++)parts.push({x:p.x,y:p.y,vx:R(-80,80),vy:R(-80,80),t:.5});if(p.hp>0)hurt(p)}}else{p.x+=c.vx*dt*1.2;p.y+=c.vy*dt*1.2}}}
 if(p.hp<=0){p.dead=1;bodies.push({x:p.x,y:p.y,a:R(0,TAU),s:p.s});if(bodies.length>40)bodies.shift();P.cash+=Math.floor(R(2,9));if(p.by)crime(1)}}
peds=peds.filter(p=>!p.dead);if(peds.length<45&&Math.random()<.05)spawnPed(Math.random()<.5?0:1);
for(let i=0;i<peds.length;i++)for(let j=i+1;j<peds.length;j++){const a=peds[i],b=peds[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<13&&d>.1){const o=(13-d)/2,nx=(a.x-b.x)/d,ny=(a.y-b.y)/d;a.x+=nx*o;a.y+=ny*o;b.x-=nx*o;b.y-=ny*o}}
P.ht-=dt;P.x+=P.kx*dt;P.y+=P.ky*dt;P.kx*=Math.exp(-6*dt);P.ky*=Math.exp(-6*dt);if(!P.car&&Math.abs(P.kx)+Math.abs(P.ky)>20)hitB(P,9);

 for(const e of E){const d=D(e,P),ta=Math.atan2(P.y-e.y,P.x-e.x);e.a=ta;
  if(P.dead<=0&&d<450){const mv=d>180?1:d<110?-1:0;e.x+=Math.cos(ta)*mv*70*dt;e.y+=Math.sin(ta)*mv*70*dt;hitB(e,9);e.cd-=dt;
   if(e.cd<=0&&d<400){e.cd=e.boss?.5:R(.8,1.4);const a=ta+R(-.15,.15);bul.push({x:e.x,y:e.y,vx:Math.cos(a)*420,vy:Math.sin(a)*420,t:1,own:'e',dmg:e.boss?10:7})}}}
 for(const e of E)if(e.hp<=0){if(e.cop)crime(Math.min(5,wanted+1));{const gn=WP[WI].n;if(AM[gn]!==undefined)AM[gn]=Math.min(MAXA[gn],AM[gn]+Math.ceil(R(2,8)))}P.cash+=Math.floor(R(15,40));bodies.push({x:e.x,y:e.y,a:R(0,TAU),s:e.cop?SP.cop:e.boss?SP.boss:SP.thugs[e.v||0]});if(bodies.length>40)bodies.shift();for(let i=0;i<6;i++)parts.push({x:e.x,y:e.y,vx:R(-60,60),vy:R(-60,60),t:.6})}
 E=E.filter(e=>e.hp>0);
 for(const b of bul){b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt;if(B.some(r=>b.x>r.x&&b.x<r.x+r.w&&b.y>r.y&&b.y<r.y+r.h))b.t=0;
  if(b.own=='p'){for(const e of E)if(Math.hypot(e.x-b.x,e.y-b.y)<12){e.hp-=b.dmg;b.t=0}for(const p of peds)if(b.t>0&&Math.hypot(p.x-b.x,p.y-b.y)<11){p.hp-=b.dmg;b.t=0;p.by=1;p.kx+=b.vx*.1;p.ky+=b.vy*.1;parts.push({x:p.x,y:p.y,vx:R(-60,60),vy:R(-60,60),t:.4});hurt(p)}}
  else{const tg=P.car||P;if(P.dead<=0&&Math.hypot(tg.x-b.x,tg.y-b.y)<(P.car?20:11)){if(P.car)P.car.hp-=b.dmg*.4;else P.hp-=b.dmg;if(b.from)lastBy=b.from;b.t=0}}}
 for(const b of bul)if(b.t<=0&&b.rk){if(b.from)lastBy=b.from;boom(b.x,b.y)}bul=bul.filter(b=>b.t>0);for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt}parts=parts.filter(p=>p.t>0);
 msgs.forEach(m=>m.life-=dt);msgs=msgs.filter(m=>m.life>0);flash=Math.max(0,flash-dt);autoM(dt);netTick(dt);atmM(dt);copsM(dt);tickM();if(P.ar>0&&P.hp<hp0){const ab=Math.min(P.ar,(hp0-P.hp)*.7);P.ar-=ab;P.hp+=ab}if(pc0&&P.car==pc0&&pc0.hp<ch0&&MOD.arm)pc0.hp+=(ch0-pc0.hp)*.2*MOD.arm}
// ---------- draw ----------
function drawCar(c){const s=carSpr(c.hp>0?c.col:'#333333');g.save();g.translate(c.x,c.y);g.rotate(c.a);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(-18,-8,44,24);g.drawImage(s,-22*(c.t.sx||1),-12*(c.t.sy||1),44*(c.t.sx||1),24*(c.t.sy||1));
 if(c.ai=='cop'&&!c.rv){const f=Math.floor(T0*8)%2;g.fillStyle=f?'#f00':'#00f';g.fillRect(-4,-9,6,9);g.fillStyle=f?'#00f':'#f00';g.fillRect(-4,0,6,9)}
 if(c.t.n=='Yellow Cab'){g.fillStyle='#fff';g.fillRect(-3,-4,6,8)}g.restore();if(c.hp<35){g.fillStyle='rgba(60,60,60,.5)';g.beginPath();g.arc(c.x+R(-6,6),c.y+R(-6,6)-8,10+R(0,6),0,TAU);g.fill()}}
function draw(){if(inside){drawInside();return}g.imageSmoothingEnabled=false;const w=cv.width,h=cv.height,t=P.car||P;cam.x+=(t.x-cam.x)*.15;cam.y+=(t.y-cam.y)*.15;
 Z+=((P.car?2-Math.min(.55,spd(P.car)/800):2.4)-Z)*.05;g.setTransform(1,0,0,1,0,0);g.fillStyle='#111';g.fillRect(0,0,w,h);
 g.setTransform(Z,0,0,Z,w/2-cam.x*Z,h/2-cam.y*Z);const vx0=cam.x-w/2/Z-60,vx1=cam.x+w/2/Z+60,vy0=cam.y-h/2/Z-60,vy1=cam.y+h/2/Z+60;
 const gx0=Math.max(0,vx0),gy0=Math.max(0,vy0),gx1=Math.min(W,vx1),gy1=Math.min(H,vy1);
 g.fillStyle=PT.road;g.fillRect(gx0,gy0,gx1-gx0,gy1-gy0);
 if(gx1>10*CELL){const sx=Math.max(gx0,10*CELL);g.fillStyle=PT.sand;g.fillRect(sx,gy0,gx1-sx,gy1-gy0);g.fillStyle=PT.road;for(let i=10;i<=COLS;i++)g.fillRect(i*CELL-RH,0,RW,H);for(let j=0;j<=ROWS;j++)g.fillRect(10*CELL,j*CELL-RH,5*CELL,RW)}
 g.strokeStyle='#d9c84a';g.lineWidth=2;g.setLineDash([14,14]);g.beginPath();for(let i=0;i<=COLS;i++){g.moveTo(i*CELL,0);g.lineTo(i*CELL,H)}for(let j=0;j<=ROWS;j++){g.moveTo(0,j*CELL);g.lineTo(W,j*CELL)}g.stroke();g.setLineDash([]);
g.stroke();g.setLineDash([]);
 g.fillStyle=PT.grass;for(const e of RM){const[t,a,b]=e.split(','),i=+a,j=+b;if(t=='h')g.fillRect(i*CELL+RH,j*CELL-RH,CELL-2*RH,RW);else g.fillRect(i*CELL-RH,j*CELL+RH,RW,CELL-2*RH)}
 for(const f of FE)drawFeat(f,vx0,vx1,vy0,vy1);
 if(goalPt){const r=34+Math.sin(T0*5)*5;g.strokeStyle='#ffd166';g.lineWidth=4;g.beginPath();g.arc(goalPt.x,goalPt.y,r,0,TAU);g.stroke()}
 g.textAlign='center';
for(let i=0;i<10;i++)for(let j=0;j<ROWS;j++){if(inF(i,j))continue;const x=i*CELL+RH,y=j*CELL+RH,S2=CELL-2*RH;if(x>vx1||x+S2<vx0||y>vy1||y+S2<vy0)continue;const pk=PKS.has(i+','+j);
 g.fillStyle=PT.walk;g.fillRect(x,y,S2,S2);g.strokeStyle='#000';g.lineWidth=1;g.strokeRect(x+32,y+32,S2-64,S2-64);g.fillStyle=(pk||GRS.has(i+','+j))?PT.grass:'#6b6a58';g.fillRect(x+32,y+32,S2-64,S2-64);
 if(pk||GRS.has(i+','+j))for(let q=0;q<(pk?9:4);q++){const tx=x+46+rs(i,j,q)*(S2-92),ty=y+46+rs(j,i,q+3)*(S2-92),r=(pk?12:7)+rs(i,j,q+9)*(pk?8:4);g.fillStyle='#1d4a1a';g.beginPath();g.arc(tx,ty,r+2,0,TAU);g.fill();g.fillStyle='#2f6b2a';g.beginPath();g.arc(tx,ty,r,0,TAU);g.fill();g.fillStyle='#4d9a45';g.fillRect(tx-4,ty-4,4,4)}if(GRS.has(i+','+j)&&rs(i,j,50)<.4){g.fillStyle='#fff';g.fillRect(x+40,y+S2-80,46,30);g.fillStyle='#4cc9f0';g.fillRect(x+43,y+S2-77,40,24)}}
for(const b of B){if(b.x>vx1||b.x+b.w<vx0||b.y>vy1||b.y+b.h<vy0)continue;if(b.k=='water'){g.fillStyle='#2b6cb0';g.fillRect(b.x,b.y,b.w,b.h);g.fillStyle='#4aa3df';g.fillRect(b.x+8,b.y+8,b.w-16,b.h/4);g.strokeStyle='#e0d8a8';g.lineWidth=6;g.strokeRect(b.x,b.y,b.w,b.h);continue}const so=4+(b.f||2)*2.5;
 g.fillStyle='rgba(0,0,0,.4)';g.fillRect(b.x+so,b.y+so,b.w,b.h);g.fillStyle=roof(b.c);g.fillRect(b.x,b.y,b.w,b.h);
 g.fillStyle='rgba(255,255,255,.2)';g.fillRect(b.x,b.y,b.w,3);g.fillRect(b.x,b.y,3,b.h);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(b.x,b.y+b.h-3,b.w,3);g.fillRect(b.x+b.w-3,b.y,3,b.h);
 g.strokeStyle='#000';g.lineWidth=2;g.strokeRect(b.x,b.y,b.w,b.h);
 if(b.k=='house')hip(b);else if(b.k=='shop'){g.fillStyle='#777';g.fillRect(b.x+10,b.y+10,18,12);g.fillRect(b.x+b.w-30,b.y+b.h-24,16,12)}
 if(b.k=='tower'){for(let q=1;q<=Math.min(3,b.f/3);q++){g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.strokeRect(b.x+12*q,b.y+12*q,b.w-24*q,b.h-24*q)}g.fillStyle='#888';g.fillRect(b.x+12,b.y+12,16,12);g.fillStyle='#333';g.fillRect(b.x+16,b.y+16,8,4);g.fillStyle='#777';g.fillRect(b.x+b.w-30,b.y+b.h-26,18,14);
  if(b.heli){g.strokeStyle='#ffd166';g.lineWidth=3;g.beginPath();g.arc(b.x+b.w/2,b.y+b.h/2,34,0,TAU);g.stroke();g.fillStyle='#ffd166';g.font='bold 30px system-ui';g.fillText('H',b.x+b.w/2,b.y+b.h/2+10)}}
 if(b.k=='shop')for(let q=0;q*10<b.w;q++){g.fillStyle=q%2?'#f1f1f1':'#e63946';g.fillRect(b.x+q*10,b.y+b.h,Math.min(10,b.w-q*10),8)}
 if(b.home){g.fillStyle='#ffd166';g.fillRect(DOOR.x-10,b.y-2,20,6)}
 if(b.dealer){g.fillStyle=b.broken?'#111':'#9bd7e8';g.fillRect(b.x+30,b.y+b.h-8,b.w-60,8)}}

 g.fillStyle='#fff';g.font='bold 15px system-ui';g.textAlign='center';for(const p of POIS)g.fillText(p.n,p.x,p.y-60);
 g.strokeStyle='#ff9f1c';g.lineWidth=4;g.strokeRect(PNS.x-40,PNS.y-40,80,80);g.strokeStyle='#e63946';g.strokeRect(AMMU.x-40,AMMU.y-40,80,80);g.strokeStyle='#4cc9f0';g.strokeRect(CUST.x-40,CUST.y-40,80,80);drawExtras();for(const b of bodies){g.save();g.translate(b.x,b.y);g.rotate(b.a);g.fillStyle='#7a0000';g.beginPath();g.arc(0,0,11,0,TAU);g.fill();g.drawImage(b.s[0],-14,-14,36,28);g.restore()}for(const p of peds)drawP(p,p.s,p.a,p.st==2?'Pistol':0);netDraw();for(const c of cars)drawCar(c);
 for(const e of E){drawP(e,e.cop?SP.cop:e.boss?SP.boss:SP.thugs[e.v||0],e.a,e.boss?'SMG':'Pistol');const mh=e.boss?150:e.cop?70:60;if(e.hp<mh){g.fillStyle='#000';g.fillRect(e.x-13,e.y-24,26,5);g.fillStyle=e.cop?'#4cc9f0':'#e63946';g.fillRect(e.x-12,e.y-23,24*cl(e.hp/mh,0,1),3)}}
 if(!P.car&&P.dead<=0)drawP(P,SP.dick,P.a,WP[WI].n,P.cd>WP[WI].cd-.07&&WP[WI].k>0);
 g.fillStyle='#ff0';for(const b of bul)g.fillRect(b.x-2,b.y-2,4,4);g.fillStyle='#a00';for(const p of parts)g.fillRect(p.x,p.y,4,4);
 drawLight(vx0,vx1,vy0,vy1);
 // HUD
 g.setTransform(1,0,0,1,0,0);g.textAlign='left';g.font='bold 22px system-ui';g.fillStyle='#8f8';g.fillText('$'+P.cash,20,34);
 g.fillStyle='#400';g.fillRect(20,44,160,10);g.fillStyle='#e63946';g.fillRect(20,44,160*cl(P.hp/100,0,1),10);
 if(P.car){g.fillStyle='#333';g.fillRect(20,58,160,6);g.fillStyle='#4cc9f0';g.fillRect(20,58,160*cl(P.car.hp/P.car.t.hp,0,1),6);g.fillStyle='#fff';g.font='14px system-ui';g.fillText(P.car.t.n+' · '+Math.round(spd(P.car)/4)+' km/h',20,82)}
 g.font='22px system-ui';g.fillStyle='#ffd166';g.fillText('★'.repeat(wanted)+'☆'.repeat(5-wanted),20,P.car?110:84);
 g.textAlign='center';g.font='bold 18px system-ui';if(goalTxt){g.fillStyle='#000a';g.fillRect(w/2-300,h-46,600,32);g.fillStyle='#ffd166';g.fillText(goalTxt,w/2,h-24)}
 msgs.forEach((m,i)=>{g.fillStyle=m.c;g.fillText(m.t,w/2,40+i*24)});if(P.dead>0){g.fillStyle='#f55';g.font='bold 64px system-ui';g.fillText('WASTED',w/2,h/2)}
 if(flash>0){g.fillStyle=`rgba(255,255,255,${flash})`;g.fillRect(0,0,w,h)}
 // minimap
 const S=180,ox=w-S-20,oy=20,px=t.x/8,py=t.y/8;g.save();g.beginPath();g.rect(ox,oy,S,S);g.clip();g.fillStyle='#000';g.fillRect(ox,oy,S,S);g.translate(ox+S/2,oy+S/2);g.drawImage(mm,-px,-py);
 const bl=(o,c,r)=>{let dx=(o.x-t.x)/8,dy=(o.y-t.y)/8;dx=cl(dx,-S/2+4,S/2-4);dy=cl(dy,-S/2+4,S/2-4);g.fillStyle=c;g.beginPath();g.arc(dx,dy,r,0,TAU);g.fill()};
 if(goalPt)bl(goalPt,'#ffd166',5);bl(PNS,'#ff9f1c',4);bl(AMMU,'#e63946',4);bl(CUST,'#4cc9f0',4);ATMS.forEach(a=>bl(a,'#2ecc71',2.5));cars.filter(c=>c.arm&&c.hp>0).forEach(c=>bl(c,'#ffd166',4));E.forEach(e=>bl(e,'#f33',3));cars.filter(c=>c.ai=='cop').forEach(c=>bl(c,'#39f',3));
 g.rotate(P.car?P.car.a:P.a);g.fillStyle='#fff';g.beginPath();g.moveTo(7,0);g.lineTo(-5,-5);g.lineTo(-5,5);g.fill();g.restore();g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(ox,oy,S,S);hudExtra()}
// ---------- weapons, home interior ----------
const WP=[{n:'Pistol',cd:.22,dmg:25,k:1,sp:.02,v:700,t:.8},{n:'SMG',cd:.08,dmg:12,k:1,sp:.12,v:750,t:.7},{n:'Shotgun',cd:.8,dmg:14,k:6,sp:.3,v:650,t:.35},{n:'Rifle',cd:.11,dmg:20,k:1,sp:.05,v:900,t:.9},{n:'Sniper',cd:1,dmg:100,k:1,sp:0,v:1400,t:1.2},{n:'Rockets',cd:2.5,dmg:0,k:1,sp:0,v:520,t:1.4,rk:1,cd2:1},{n:'Unarmed',cd:.4,dmg:0,k:0,sp:0,v:0,t:0}];
const OP={},OPW={Shotgun:{cd:.3,dmg:80,k:16,sp:.35,t:.55},SMG:{cd:.025,dmg:35,sp:.05,t:1,v:1000}};let cb=[];
let WI=6,wheel=false,inside=false;const IP={x:300,y:370},S={stash:0};
function punch(){if(NET)netSend({k:'p',x:P.x,y:P.y,a:P.a});const fx=Math.cos(P.a),fy=Math.sin(P.a);for(const o of peds.concat(E)){const dx=o.x-P.x,dy=o.y-P.y,d=Math.hypot(dx,dy);if(d<38&&dx*fx+dy*fy>0){o.hp-=18;parts.push({x:o.x,y:o.y,vx:R(-50,50),vy:R(-50,50),t:.3});if(o.ax!==undefined){o.by=1;o.kx+=fx*180;o.ky+=fy*180;hurt(o)}else{o.x+=fx*10;o.y+=fy*10}}}}
function fire(){let w=WP[WI];sfx(w.rk?'car':w.n=='Unarmed'?'hit':'shot');if(OP[w.n])w={...w,...OPW[w.n]};P.cd=w.cd;if(w.n!='Unarmed'&&!OP[w.n]){if(AM[w.n]<=0){say('Out of ammo - buy more at Ammu-Nation','#f88',2);P.cd=.4;return}AM[w.n]--}if(w.n=='Unarmed'){punch();return}for(const p of peds)if(p.st==0&&Math.hypot(p.x-P.x,p.y-P.y)<260)p.st=p.arm&&Math.random()<.4?2:1;for(let i=0;i<w.k;i++){const a=P.a+R(-w.sp,w.sp);bul.push({x:P.x+Math.cos(P.a)*14,y:P.y+Math.sin(P.a)*14,vx:Math.cos(a)*w.v,vy:Math.sin(a)*w.v,t:w.t,own:'p',dmg:w.dmg,rk:w.rk});if(NET)netSend({k:'b',b:bul[bul.length-1]})}}
function cheat(c){if(!c.startsWith('Arrow'))return;cb.push(c.slice(5));if(cb.length>4)cb.shift();const s=cb.join();
 if(s=='Up,Down,Up,Down'){OP.Shotgun=!OP.Shotgun;OWN.Shotgun=1;WI=2;say('CHEAT: OP SHOTGUN '+(OP.Shotgun?'ON':'OFF'),'#f0f')}
 if(s=='Left,Right,Left,Right'){OP.SMG=!OP.SMG;OWN.SMG=1;WI=1;say('CHEAT: OP SMG '+(OP.SMG?'ON':'OFF'),'#f0f')}}
function boom(x,y){sfx('boom');flash=.15;for(let i=0;i<24;i++)parts.push({x,y,vx:R(-200,200),vy:R(-200,200),t:.5});for(const e of E)if(Math.hypot(e.x-x,e.y-y)<65)e.hp-=70;
 for(const c of cars)if(Math.hypot(c.x-x,c.y-y)<80){c.hp-=40;c.vx+=(c.x-x)*2;c.vy+=(c.y-y)*2;if(c.ai=='traffic')c.ai=null}if(Math.hypot(P.x-x,P.y-y)<75)P.hp-=40;for(const p of peds)if(Math.hypot(p.x-x,p.y-y)<65){p.hp-=45;p.by=1;hurt(p)}}
function wheelSel(){const dx=mx-cv.width/2,dy=my-cv.height/2;if(Math.hypot(dx,dy)<38)return -1;const a=Math.atan2(dy,dx);let b=0,bd=9;for(let i=0;i<7;i++){const d=Math.abs(angd(-Math.PI/2+i*TAU/7,a));if(d<bd){bd=d;b=i}}return b}
function pickWheel(){const s=wheelSel();if(s>=0){if(OWN[WP[s].n])WI=s;else say('Locked - buy it at Ammu-Nation','#f88',2)}wheel=false}
function hudExtra(){const w=cv.width,h=cv.height;g.textAlign='right';g.font='bold 16px system-ui';g.fillStyle='#fff';g.fillText('['+WP[WI].n+(WP[WI].n!='Unarmed'?' '+AM[WP[WI].n]:'')+']',w-20,222);if(ms){g.textAlign='center';g.font='bold 14px system-ui';g.fillStyle='#fff';g.fillText('Mission '+(ms.i+1)+'/'+M.length+': '+M[ms.i].n,w/2,h-56)}
 if(!P.car&&D(P,DOOR)<55&&!wanted){g.textAlign='center';g.fillStyle='#ffd166';g.fillText('F: Enter home',w/2,h-70)}
 if(P.hp<lastHp-.5)hurtT=.3;lastHp=P.hp;if(hurtT>0){hurtT-=DT;g.fillStyle='rgba(200,0,0,'+hurtT*1.2+')';g.fillRect(0,0,w,h)}
 if(P.car&&wanted&&D(P.car,PNS)<220){g.textAlign='center';g.fillStyle='#ff9f1c';g.fillText("Pay 'n' Spray: drive in slowly ($100)",w/2,h-90)}
 if(wheel){const cx=w/2,cy=h/2,sel=wheelSel();g.fillStyle='#000a';g.fillRect(0,0,w,h);
  for(let i=0;i<7;i++){const c=-Math.PI/2+i*TAU/7;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,155,c-Math.PI/7+.03,c+Math.PI/7-.03);g.closePath();g.fillStyle=i==sel?'#ffd166':OWN[WP[i].n]?'#2b2d33':'#15161a';g.fill();
   g.fillStyle=i==sel?'#000':'#fff';g.textAlign='center';g.font='bold 15px system-ui';g.fillText((i+1)+'. '+WP[i].n+(OWN[WP[i].n]?'':' (locked)'),cx+Math.cos(c)*98,cy+Math.sin(c)*98+5)}
  g.fillStyle='#111';g.beginPath();g.arc(cx,cy,38,0,TAU);g.fill();g.fillStyle='#fff';g.fillText(WP[WI].n,cx,cy+5)}const ns=nearShop();if(ns&&!shop){g.textAlign='center';g.font='bold 16px system-ui';g.fillStyle='#ffd166';g.fillText('F: '+(ns=='ammu'?'Ammu-Nation':'Petty Customs'),w/2,h-110)}if(P.ar>0){g.fillStyle='#223';g.fillRect(186,44,100,10);g.fillStyle='#4cc9f0';g.fillRect(186,44,100*cl(P.ar/100,0,1),10)}if(!shop){const at=P.car?null:ATMS.find(a=>a.cd<=0&&D(a,P)<50);if(at&&!rob){g.textAlign='center';g.font='bold 16px system-ui';g.fillStyle='#2ecc71';g.fillText('F: Hack ATM',w/2,h-130)}}if(rob){g.fillStyle='#000a';g.fillRect(w/2-80,h-160,160,14);g.fillStyle='#2ecc71';g.fillRect(w/2-78,h-158,156*rob.t/2.5,10)}if(RAIN()){g.fillStyle='rgba(20,30,50,.15)';g.fillRect(0,0,w,h);g.strokeStyle='rgba(170,190,255,.45)';g.lineWidth=1;g.beginPath();for(let i=0;i<150;i++){const x=(i*173.7+T0*60)%w,y=(i*91.3+T0*600)%h;g.moveTo(x,y);g.lineTo(x-3,y+14)}g.stroke()}if(shop)drawShop(w,h);if(NET)netHud(w,h)}
const FUR=[{x:20,y:20,w:130,h:90,c:'#6d597a',n:'Bed',act(){P.hp=100;save(true);say('You slept. HP restored.','#8f8')}},
{x:200,y:20,w:150,h:40,c:'#222',n:'TV',act(){say('News: shootout in Southside. Black Sun is hiring.')}},
{x:380,y:20,w:90,h:60,c:'#ddd',n:'Fridge',act(){P.hp=Math.min(100,P.hp+25);say('Cold beer. +health')}},
{x:500,y:20,w:80,h:80,c:'#b08968',n:'Stash',act(){if(!S.stash){S.stash=1;P.cash+=800;say('Stash: +$800','#8f8')}else say('The stash is empty.')}},
{x:200,y:150,w:150,h:50,c:'#8d6e63',n:'Couch',act(){say('Dick: Long day for the cartel...')}},
{x:30,y:290,w:90,h:80,c:'#2b2d33',n:'Gun locker',act(){for(const k in AM)if(OWN[k])AM[k]=MAXA[k];say('Locker: ammo restocked.','#8f8')}},
{x:470,y:260,w:100,h:70,c:'#a98467',n:'Table',act(){say('A photo of your family back in Sinaloa.')}}];
function hitI(o){for(const b of FUR){const nx=cl(o.x,b.x,b.x+b.w),ny=cl(o.y,b.y,b.y+b.h),dx=o.x-nx,dy=o.y-ny,d=Math.hypot(dx,dy);if(d<10&&d>.01){o.x=nx+dx/d*10;o.y=ny+dy/d*10}}o.x=cl(o.x,15,585);o.y=cl(o.y,15,385)}
const nearF=()=>FUR.find(f=>Math.hypot(IP.x-cl(IP.x,f.x,f.x+f.w),IP.y-cl(IP.y,f.y,f.y+f.h))<30);
function useF(){if(IP.y>350&&Math.abs(IP.x-300)<60){inside=false;P.x=DOOR.x;P.y=DOOR.y-5;return}const f=nearF();if(f)f.act()}
function updInside(dt){const dx=(key.KeyD||key.ArrowRight||joy.x>.35?1:0)-(key.KeyA||key.ArrowLeft||joy.x<-.35?1:0),dy=(key.KeyS||key.ArrowDown||joy.y>.35?1:0)-(key.KeyW||key.ArrowUp||joy.y<-.35?1:0),n=Math.hypot(dx,dy)||1;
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
function pp(o,fr){const c=document.createElement('canvas');c.width=18;c.height=14;const x=c.getContext('2d'),p=(f,a,b,w,h)=>{x.fillStyle=f;x.fillRect(a,b,w,h)},s=[0,1,0,-1][fr],sk=o.sk,k=(col,a)=>sh(col,a);
 p('#000',2+s,0,7,4);p('#111',3+s,1,5,2);p('#000',2-s,10,7,4);p('#111',3-s,11,5,2);
 p(o.pt,3+s,2,6,3);p(o.pt,3-s,9,6,3);
 p('#000',3,2,9,10);p(o.sh,4,3,7,8);p(k(o.sh,28),4,3,7,2);p(k(o.sh,-34),4,9,7,2);p(o.bl||'#3b2a1a',4,6,1,2);
 p('#000',10,3,6,3);p(sk,11,4,4,1);p('#000',10,8,6,3);p(sk,11,9,4,1);if(o.tat){p('#2b3a67',12,4,1,1);p('#2b3a67',13,9,1,1)}
 p('#000',5,4,7,6);p(sk,6,5,5,4);p(k(sk,-30),11,6,1,2);p(o.hr,5,4,5,6);
 if(o.hat){p(o.hat,5,4,6,6);p(k(o.hat,-35),11,5,2,4)}if(o.ac)p(o.ac,5,4,2,6);if(o.gl)p('#111',11,5,1,4);return c}
const PS=o=>[0,1,2,3].map(f=>pp(o,f));
const SK=['#f1c27d','#e0ac69','#c68642','#8d5524','#5a3a1a'],HR=['#111111','#3b2a1a','#a33a1a','#c9a227','#777777'],SHC=['#d62828','#2a9d8f','#e9c46a','#8d99ae','#f4a261','#6d597a','#52b788','#e76f51','#4361ee'],PTC=['#2d4a7a','#444444','#6b4f3a','#1a1a1a','#556b2f'];
const SP={dick:PS({sh:'#f4f4f4',pt:'#2d4a7a',sk:'#b9803f',hr:'#111111',ac:'#d62828',bl:'#d4af37',tat:1}),
 thugs:[PS({sh:'#2a5db0',pt:'#222222',sk:'#e0ac69',hr:'#222222',hat:'#1b3a6b',tat:1}),PS({sh:'#3a7ca5',pt:'#3d3d3d',sk:'#8d5524',hr:'#111111',ac:'#4cc9f0'}),PS({sh:'#1f4e79',pt:'#5c5c5c',sk:'#c68642',hr:'#2b1b0e',gl:1,tat:1})],
 boss:PS({sh:'#6a1b9a',pt:'#2b1055',sk:'#e0ac69',hr:'#dddddd',hat:'#d4af37',gl:1,bl:'#d4af37'}),
 cop:PS({sh:'#1d3557',pt:'#14213d',sk:'#e0ac69',hr:'#222222',hat:'#0b132b',bl:'#d4af37'}),peds:[]};
for(let k=0;k<14;k++)SP.peds.push(PS({sh:SHC[k%9],pt:PTC[k%5],sk:SK[(k*3)%5],hr:HR[(k*2)%5],hat:k%4==0?SHC[(k+3)%9]:0,gl:k%5==1}));
const GUNS={Pistol:[[9,-2,9,4,'#2a2a2a']],SMG:[[9,-3,13,5,'#2a2a2a'],[13,2,3,6,'#111111']],Shotgun:[[3,-2,10,4,'#6b4423'],[11,-2,14,4,'#666666']],Rifle:[[4,-3,9,5,'#5a3b1e'],[11,-2,15,4,'#333333']],Sniper:[[2,-2,10,4,'#2f3e2f'],[11,-1,18,3,'#222222'],[16,-4,6,3,'#111111']],Rockets:[[2,-4,22,7,'#556b2f'],[22,-5,4,9,'#d62828']]};
function drawP(o,spr,a,gun,fl){g.save();g.translate(o.x,o.y);g.rotate(a);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(2,2,10,0,TAU);g.fill();
 const mv=o.lx!==undefined&&Math.hypot(o.x-o.lx,o.y-o.ly)>.15;o.lx=o.x;o.ly=o.y;if(o.ph===undefined)o.ph=Math.random()*4;
 g.drawImage(spr[mv?Math.floor(T0*10+o.ph)%4:0],-14,-14,36,28);
 const G=GUNS[gun];if(G){for(const q of G){g.fillStyle='#000';g.fillRect(q[0]-1,q[1]-1,q[2]+2,q[3]+2);g.fillStyle=q[4];g.fillRect(q[0],q[1],q[2],q[3])}
  if(fl){const q=G[G.length-1],ex=q[0]+q[2]+3;g.fillStyle='#ffe066';g.beginPath();g.arc(ex,0,7,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(ex,0,3,0,TAU);g.fill()}}
 g.restore()}
let lastHp=100,hurtT=0;

const carC={};
function carSpr(col){return carC[col]||(carC[col]=(()=>{const c=document.createElement('canvas');c.width=22;c.height=12;const x=c.getContext('2d'),p=(f,a,b,w,h)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};
 p('#111',1,0,20,12);p(col,2,1,18,10);p(sh(col,30),15,2,4,8);p(sh(col,-40),4,2,9,8);p('#9fd3e6',13,2,2,8);p('#7fb0c4',3,2,1,8);
 p('#ffe36e',20,2,2,2);p('#ffe36e',20,8,2,2);p('#c1121f',0,2,1,2);p('#c1121f',0,8,1,2);p('#000',4,0,4,1);p('#000',4,11,4,1);p('#000',14,0,4,1);p('#000',14,11,4,1);return c})())}
let bodies=[],peds=[];

// ---------- npcs, story ----------
Object.assign(P,{ht:0,kx:0,ky:0});let nextI=-1,nextT=0;
function spawnPed(ax){const side=Math.random()<.5?-96:96,l=1+Math.floor(R(0,ax?9:ROWS-1)),p={ax,x:ax?l*CELL+side:R(100,10*CELL-100),y:ax?R(100,H-100):l*CELL+side,v:R(25,45)*(Math.random()<.5?-1:1),s:pick(SP.peds),hp:40,st:0,kx:0,ky:0,cd:1,a:0,ht:0,arm:Math.random()<.35};if(D(p,P)>350&&!inFp(p.x,p.y))peds.push(p)}
const hurt=p=>{p.st=p.arm?2:1};
for(let k=0;k<45;k++)spawnPed(k%2);
function* wait(t){let x=0;while(x<t){x+=DT;yield}}
function* talk(L){for(const l of L){say(l,'#ffd166',7);yield*wait(3.4)}}
function autoM(dt){if(ms||nextI<0)return;nextT-=dt;if(nextT>0)return;let i=nextI;while(done.includes(i))i++;nextI=-1;if(i<M.length)startMission(i)}
const STORY=[['Petty Larceny. Richard "Dick" Gonzales is broke and owes the Black Sun cartel $20,000.','Chuy: Cousin, Don Ernesto will cut your debt if you repo some cars for him.'],
['Chuy: Los Perros are moving onto our block. Somebody told them our schedule.'],
['Don Ernesto: Colonel Ruiz has an SUV we need. He is an old friend. Be polite.'],
['Don Ernesto: Ruiz set a trap for you. He works with Los Perros.','Don Ernesto: The Federales watch him. Move this package for me.'],
['Chuy: With Ruiz exposed, the shops think we are weak. Remind them who protects Southside.'],
['Don Ernesto: Ruiz answers to El Cano, boss of Los Perros. He hides in the desert.']];
const OUT=[['Don Ernesto: Not bad, Dick. Your debt is cut in half.'],['Dick: Somebody inside is talking to Los Perros...'],['Dick: Ruiz was waiting for me. He knew I was coming.','Don Ernesto: Then Ruiz is the leak. We deal with him later.'],['Don Ernesto: Package delivered. The Federales are none the wiser.'],['Chuy: Southside pays again. Good work, cousin.'],['Don Ernesto: El Cano is finished. Welcome to the family, Dick.','TO BE CONTINUED... (Act 2 comes in the next module)']];
// ---------- wanted level / police ----------

let cc=0,heatT=0,rbT=8,copT=0;const PNS={x:5*CELL,y:4*CELL,n:"Pay 'n' Spray"};POIS.push(PNS);
function crime(n){if(ms&&ms.i==1)return;heatT=0;if(n>wanted){wanted=Math.min(5,n);say('WANTED LEVEL '+wanted,'#8af')}else if(wanted&&++cc%3==0&&wanted<5){wanted++;say('WANTED LEVEL '+wanted,'#8af')}}
function copsM(dt){const t=P.car||P;
 if(wanted<=0){for(const c of cars)if(c.ai=='cop'&&!c.m){if(D(c,P)>500)c.gone=1;else c.ai=null}E=E.filter(e=>!e.cop);return}
 if(P.car&&D(P.car,PNS)<70&&spd(P.car)<150&&P.cash>=100&&!(ms&&ms.i==1)){P.cash-=100;wanted=0;P.car.col=pick(CC);cars=cars.filter(c=>c.m||c.ai!='cop');E=E.filter(e=>!e.cop);say("Resprayed! The cops lost you. -$100",'#8f8');return}
 const cp=cars.filter(c=>c.ai=='cop'&&c.hp>0),seen=cp.some(c=>D(c,t)<450)||E.some(e=>e.cop&&D(e,t)<450);
 heatT=seen?0:heatT+dt;if(heatT>16){heatT=0;wanted--;say('Wanted level dropped','#8af')}
 if(ms&&ms.i==1)return;
 copT-=dt;if(copT<=0&&cp.length<[0,1,2,3,5,7][wanted]){copT=1.5;const h=Math.random()<.5,s=Math.random()<.5?-1:1,sw=wanted>=4&&Math.random()<.5,
  x=h?cl(t.x+s*R(550,800),150,W-150):cl(Math.round(t.x/CELL),1,COLS-1)*CELL,y=h?cl(Math.round(t.y/CELL),1,ROWS-1)*CELL:cl(t.y+s*R(550,800),150,H-150);
  mk(x+(h?0:(s<0?-40:40)),y+(h?(s<0?40:-40):0),h?(s<0?0:Math.PI):(s<0?Math.PI/2:-Math.PI/2),sw?'swat':'cop','cop',sw?'#2b2d33':undefined)}
 for(const c of cp)if(!c.out&&wanted>=2&&D(c,P)<220&&spd(c)<200){c.out=1;for(let k=0;k<(wanted>=4?3:2);k++)E.push({x:c.x+R(-30,30),y:c.y+R(-30,30),hp:70,a:0,cd:R(.5,1.2),cop:1})}
 rbT-=dt;if(wanted>=3&&rbT<=0){rbT=25;const ax=Math.abs(t.vx||0)>Math.abs(t.vy||0),sx=Math.sign(t.vx||R(-1,1)),sy=Math.sign(t.vy||R(-1,1));
  if(ax){const x=cl(t.x+sx*650,150,W-150),y=cl(Math.round(t.y/CELL),1,ROWS-1)*CELL;for(const o of[-52,0,52])mk(x,y+o,Math.PI/2,'cop',null).rb=1}
  else{const y=cl(t.y+sy*650,150,H-150),x=cl(Math.round(t.x/CELL),1,COLS-1)*CELL;for(const o of[-52,0,52])mk(x+o,y,0,'cop',null).rb=1}}
 cars=cars.filter(c=>!c.rb||D(c,P)<1500)}
// ---------- touch controls, roofs, 100 missions ----------
const TOUCH='ontouchstart' in window||(typeof navigator!='undefined'&&navigator.maxTouchPoints>0),joy={x:0,y:0,on:0},AM={Pistol:90,SMG:0,Shotgun:0,Rifle:0,Sniper:0,Rockets:0},OWN={Pistol:1,Unarmed:1},MOD={eng:0,tire:0,arm:0},MAXA={Pistol:150,SMG:300,Shotgun:60,Rifle:240,Sniper:30,Rockets:6};let fireBtn=0;
function touchAim(){if(fireBtn){let b=null,bd=520;for(const o of E){const d=D(o,P);if(d<bd){bd=d;b=o}}if(!b){bd=140;for(const o of peds){const d=D(o,P);if(d<bd){bd=d;b=o}}}if(b)return Math.atan2(b.y-P.y,b.x-P.x)}
 if(joy.on&&Math.abs(joy.x)+Math.abs(joy.y)>.3)return Math.atan2(joy.y,joy.x);return P.a}
function hip(b){const x=b.x,y=b.y,w=b.w,h=b.h,m=Math.min(w,h)/2,hz=w>=h,a=[x+m,y+m],c=hz?[x+w-m,y+m]:[x+m,y+h-m],
 f=(p,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);g.fill()};
 if(hz){f([[x,y],[x+w,y],c,a],'rgba(255,255,255,.16)');f([[x,y+h],[x+w,y+h],c,a],'rgba(0,0,0,.3)');f([[x,y],[x,y+h],a],'rgba(255,255,255,.05)');f([[x+w,y],[x+w,y+h],c],'rgba(0,0,0,.14)')}
 else{f([[x,y],[x,y+h],c,a],'rgba(255,255,255,.16)');f([[x+w,y],[x+w,y+h],c,a],'rgba(0,0,0,.3)');f([[x,y],[x+w,y],a],'rgba(255,255,255,.05)');f([[x,y+h],[x+w,y+h],c],'rgba(0,0,0,.14)')}
 g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=1.5;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1]);
 for(const q of hz?[[x,y,a],[x,y+h,a],[x+w,y,c],[x+w,y+h,c]]:[[x,y,a],[x+w,y,a],[x,y+h,c],[x+w,y+h,c]]){g.moveTo(q[0],q[1]);g.lineTo(q[2][0],q[2][1])}g.stroke();
 g.fillStyle='#3d2f2a';g.fillRect(x+w*.68,y+h*.28,9,9)}
const LOC=()=>{let p;do p={x:CELL*(1+Math.floor(R(0,13))),y:CELL*(1+Math.floor(R(0,9)))};while(inFp(p.x,p.y));return p};
function genM(k){const T=k%12,d=1+Math.floor(k/14),who=pick(['Chuy','Don Ernesto','Tito','La Doña','El Flaco']),A=LOC(),B2=LOC(),rw=300+k*45,
 fl=['Move this package before the Federales notice.','Los Perros are squatting on our corner. Clear them out.','A client wants a specific car. Deliver it clean.','This guy talked. Make sure he never does again.','A shop owner forgot who protects him.','This one will bring heat. Lose it.','Beat the clock through the checkpoints.','Hit the bank, then run.','Hunt them down across town.','Wreck the rival crews rides.','Win the arena gauntlet.','Raid the mall hideout.'][T];
 return{who,n:['Courier Job','Cleanup','Car Order','The Hit','Shakedown','Heat','Street Race','Bank Job','Drive-By Spree','Demolition','Arena Gauntlet','Mall Siege'][T]+' #'+(k+1),d:fl,fl,run:function*(){
 if(T==0){goal('Pick up the package',A);yield*until(()=>near(A,70));let t=D(A,B2)/230+25;goal('Deliver the package',B2);ms.guard=()=>{t-=DT;return t<=0&&'Too slow'};yield*until(()=>near(B2,70));ms.guard=null;return rw}
 if(T==1){goal('Clear the hangout',A);yield*until(()=>near(A,220));spawnE(3+d,A.x,A.y,160);goal('Kill them all',null);yield*until(()=>!E.some(e=>e.m));return rw}
 if(T==2){const c=mk(A.x+40,A.y,0,pick(['sport','suv','sedan']),null);c.m=1;goal('Steal the car',c);yield*until(()=>P.car==c);goal('Deliver it undamaged',B2);ms.guard=()=>c.hp<c.t.hp*.4&&'You wrecked the car';yield*until(()=>near(B2,70)&&P.car==c&&spd(c)<90);c.gone=1;P.car=null;ms.guard=null;return rw}
 if(T==3){goal('Find the target',A);yield*until(()=>near(A,260));spawnE(1,A.x,A.y,100,1);spawnE(2+d,A.x,A.y,200);goal('Take out the target and guards',null);yield*until(()=>!E.some(e=>e.m));return rw}
 if(T==4){goal('Visit the shop',A);yield*until(()=>near(A,90));for(let w=0;w<2;w++){spawnE(2+d,A.x,A.y,140);goal('Defend the shop',null);yield*until(()=>!E.some(e=>e.m))}return rw}
 if(T==5){wanted=Math.min(5,2+Math.floor(k/20));say('The cops are on you!','#8af');goal('Lose the cops',null);let z=0;yield*until(()=>{z=wanted==0?z+DT:0;return z>2});return rw}
 if(T==7){goal('Hit the bank',A);yield*until(()=>near(A,220));spawnE(4+d,A.x,A.y,170);goal('Take out the guards',null);yield*until(()=>!E.some(e=>e.m));wanted=3;say('The alarm is ringing!','#8af');goal('Escape the cops with the cash',null);let z=0;yield*until(()=>{z=wanted==0?z+DT:0;return z>2});return rw*2}
 if(T==8){for(let q=0;q<3;q++){const p=LOC();goal('Drive to hangout '+(q+1)+'/3',p);yield*until(()=>near(p,220));spawnE(2+d,p.x,p.y,150);goal('Clear it',null);yield*until(()=>!E.some(e=>e.m))}return rw}
 if(T==9){goal('Go to the wrecking ground',A);yield*until(()=>near(A,200));const rv=[0,1,2].map(q=>{const c=mk(A.x+q*60-60,A.y+(q%2?30:-30),0,'sport','cop','#7b2cbf');c.m=1;c.rv=1;return c});goal('Wreck all 3 rival cars',null);yield*until(()=>rv.every(c=>c.hp<=0));return rw}
 if(T==10){const q=fr(FE[1]),AR={x:q.x1+80,y:3*CELL};goal('Go to Solis Arena',AR);yield*until(()=>near(AR,200));for(let w=0;w<3;w++){say('Wave '+(w+1)+'!','#f88');spawnE(3+w+d,AR.x,AR.y,200);goal('Survive wave '+(w+1)+'/3',null);yield*until(()=>!E.some(e=>e.m))}return Math.round(rw*1.5)}
 if(T==11){const q=fr(FE[2]),MP={x:q.x0-80,y:8*CELL};goal('Go to Plaza Mall',MP);yield*until(()=>near(MP,220));spawnE(1,MP.x,MP.y,120,1);spawnE(5+d,MP.x,MP.y,200);goal('Clear the mall',null);yield*until(()=>!E.some(e=>e.m));wanted=2;goal('Lose the cops',null);let z=0;yield*until(()=>{z=wanted==0?z+DT:0;return z>2});return Math.round(rw*1.5)}
 goal('Get in a car',null);yield*until(()=>P.car);const pts=[];let cur={x:P.x,y:P.y},t=10;for(let q=0;q<3+Math.min(4,d);q++){const nx=LOC();t+=D(cur,nx)/200+6;cur=nx;pts.push(nx)}
 ms.guard=()=>{t-=DT;return(t<=0&&'Out of time')||(!P.car&&'You left the car')};
 for(let q=0;q<pts.length;q++){goal('Checkpoint '+(q+1)+'/'+pts.length,pts[q]);yield*until(()=>near(pts[q],90))}ms.guard=null;return rw}}}
for(let k=0;k<100;k++)M.push(genM(k));
cv.addEventListener('pointerdown',e=>{mx=e.clientX;my=e.clientY;if(TOUCH){if(wheel)pickWheel();else if(shop)shopClick()}});
if(TOUCH){const tc=document.createElement('div');tc.id='tc';document.body.appendChild(tc);
 const mkb=(t,cs,dn,up)=>{const b=document.createElement('div');b.className='tb';b.textContent=t;b.style.cssText=cs;tc.appendChild(b);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);dn()});const u=e=>{e.preventDefault();up&&up()};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u)};
 mkb('FIRE','right:30px;bottom:30px;width:100px;height:100px;background:rgba(214,40,40,.4)',()=>{fireBtn=1;mouseDown=true},()=>{fireBtn=0;mouseDown=false});
 mkb('CAR/DOOR','right:150px;bottom:40px;width:76px;height:76px',()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF'}));dispatchEvent(new KeyboardEvent('keyup',{code:'KeyF'}))});
 mkb('GUNS','right:40px;bottom:150px;width:76px;height:76px',()=>{if(started&&!inside)wheel=!wheel});
 mkb('BRAKE','right:150px;bottom:130px;width:76px;height:76px',()=>{key.Space=1},()=>{key.Space=0});
 const jb=document.createElement('div');jb.className='tb';jb.style.cssText='left:30px;bottom:30px;width:150px;height:150px';const kn=document.createElement('div');kn.style.cssText='position:absolute;left:50px;top:50px;width:50px;height:50px;border-radius:50%;background:#fff8';jb.appendChild(kn);tc.appendChild(jb);
 const mv=e=>{const r=jb.getBoundingClientRect();let dx=e.clientX-(r.left+75),dy=e.clientY-(r.top+75);const d=Math.hypot(dx,dy)||1,m=Math.min(d,60);dx=dx/d*m;dy=dy/d*m;joy.x=dx/60;joy.y=dy/60;joy.on=1;kn.style.transform='translate('+dx+'px,'+dy+'px)'};
 jb.addEventListener('pointerdown',e=>{e.preventDefault();jb.setPointerCapture(e.pointerId);mv(e)});jb.addEventListener('pointermove',e=>{if(joy.on)mv(e)});
 const ju=()=>{joy.x=joy.y=joy.on=0;kn.style.transform=''};jb.addEventListener('pointerup',ju);jb.addEventListener('pointercancel',ju)}
// ---------- shops, ammo, upgrades ----------
const AMMU={x:7*CELL,y:6*CELL,n:'Ammu-Nation'},CUST={x:CELL,y:8*CELL,n:'Petty Customs'};POIS.push(AMMU,CUST);P.ar=0;let shop=null,shopR=[];
const nearShop=()=>(P.dead>0||inside)?null:P.car?(D(P.car,CUST)<90?'cust':null):(D(P,AMMU)<90?'ammu':null);
const buy=(c,f)=>{if(P.cash<c){say('Not enough cash','#f55',2);return}P.cash-=c;f();say('Purchased','#8f8',1.5)};
function shopItems(){const L=[];
 if(shop=='ammu'){for(const w of WP){if(w.n=='Unarmed')continue;const n=w.n,pr={Pistol:0,SMG:400,Shotgun:600,Rifle:900,Sniper:1500,Rockets:2500}[n],pk={Pistol:30,SMG:60,Shotgun:12,Rifle:60,Sniper:6,Rockets:2}[n],pc={Pistol:30,SMG:60,Shotgun:50,Rifle:90,Sniper:120,Rockets:250}[n];
  if(!OWN[n])L.push([n+' (buy)',pr,()=>{OWN[n]=1;AM[n]=pk}]);else L.push([n+' +'+pk+' ammo ('+AM[n]+')',pc,()=>{AM[n]=Math.min(MAXA[n],AM[n]+pk)}])}
  L.push(['Body armor',200,()=>{P.ar=100}],['Medkit',100,()=>{P.hp=100}])}
 else{for(const a of[['Engine',500,'eng'],['Tires',400,'tire'],['Armor plating',600,'arm']]){const lv=MOD[a[2]];L.push([a[0]+' level '+(lv+1)+(lv>=3?' (MAX)':''),lv>=3?0:a[1]*(lv+1),()=>{if(lv<3)MOD[a[2]]++}])}
  L.push(['Repair car',75,()=>{P.car.hp=P.car.t.hp}],['New paint',50,()=>{P.car.col=pick(CC)}])}
 return L}
function drawShop(w,h){const L=shopItems(),pw=460,x0=w/2-pw/2,y0=h/2-(L.length+2)*18;shopR=[];g.fillStyle='#000c';g.fillRect(0,0,w,h);g.fillStyle='#15171c';g.fillRect(x0,y0,pw,(L.length+2)*36+16);
 g.textAlign='center';g.font='bold 20px system-ui';g.fillStyle='#ffd166';g.fillText(shop=='ammu'?'AMMU-NATION':'PETTY CUSTOMS',w/2,y0+30);
 L.concat([['Close (F)',0,null]]).forEach((it,i)=>{const y=y0+44+i*36,hv=mx>x0&&mx<x0+pw&&my>y&&my<y+32;shopR.push([x0,y,pw,32,it]);g.fillStyle=hv?'#ffd166':'#2b2d33';g.fillRect(x0+8,y,pw-16,32);g.fillStyle=hv?'#000':'#fff';g.font='bold 16px system-ui';g.textAlign='left';g.fillText(it[0],x0+20,y+22);g.textAlign='right';g.fillText(it[1]?'$'+it[1]:'',x0+pw-20,y+22)});
 g.textAlign='center';g.fillStyle='#8f8';g.fillText('$'+P.cash,w/2,y0+(L.length+2)*36+8)}
function shopClick(){for(const r of shopR)if(mx>r[0]&&mx<r[0]+r[2]&&my>r[1]&&my<r[1]+r[3]){const it=r[4];if(!it[2])shop=null;else buy(it[1],it[2]);return}}
// ---------- ATMs, pickups, events, day/night, rain, sound ----------
const ATMS=[],PK=[],RAIN=()=>Math.sin(T0/70)>.55;let rob=null,evT=40,AC=null;
for(let n=0,k=0;n<9&&k<300;k++){const i=Math.floor(rs(k,1,90)*10),j=Math.floor(rs(k,2,91)*ROWS);if(inF(i,j)||(i==3&&j==6)||(i==2&&j==5)||ATMS.some(a=>a.i==i&&a.j==j))continue;ATMS.push({i,j,x:i*CELL+CELL/2,y:j*CELL+RH+16,cd:0});n++}
function spawnPk(){const t=pick(['cash','cash','health','armor','ammo']),v=Math.random()<.5,l=1+Math.floor(R(0,v?10:ROWS-1)),p={t,x:v?l*CELL+R(-30,30):R(150,10*CELL-150),y:v?R(150,H-150):l*CELL+R(-30,30)};if(!inFp(p.x,p.y))PK.push(p)}
for(let k=0;k<22;k++)spawnPk();
for(let k=0;k<30;k++){const v=Math.random()<.5,l=1+Math.floor(R(0,v?10:ROWS-1)),sd=Math.random()<.5?-68:68,c=mk(v?l*CELL+sd:R(150,10*CELL-150),v?R(150,H-150):l*CELL+sd,v?Math.PI/2:0,pick(['sedan','sedan','sport','taxi','pickup','van']),null);c.d=v?1:0;const m=(v?c.y:c.x)%CELL;if(offR(c)||D(c,P)<200||m<RH+30||m>CELL-RH-30)cars.pop()}
function sfx(t){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),gn=AC.createGain(),f={shot:[180,.07,'sawtooth',.12],hit:[90,.06,'square',.1],boom:[60,.5,'sawtooth',.3],cash:[900,.12,'sine',.1],car:[120,.15,'square',.1]}[t],n=AC.currentTime;o.type=f[2];o.frequency.setValueAtTime(f[0],n);o.frequency.exponentialRampToValueAtTime(30,n+f[1]);gn.gain.setValueAtTime(f[3],n);gn.gain.exponentialRampToValueAtTime(.001,n+f[1]);o.connect(gn);gn.connect(AC.destination);o.start();o.stop(n+f[1])}catch(e){}}
function truck(){const c=mk(0,0,0,'suv','traffic','#8d99ae');c.d=Math.floor(R(0,4));const i=1+Math.floor(R(0,9)),j=1+Math.floor(R(0,ROWS-1));lane(c,i,j);if(c.d%2==0)c.x=R(150,10*CELL-150);else c.y=R(150,H-150);if(D(c,P)<500||offR(c)){cars.pop();return}c.arm=1;c.hp=240;say('An armored truck is on the road - see the yellow dot!','#ffd166',4)}
function atmM(dt){for(const q of ATMS)if(q.cd>0)q.cd-=dt;
 if(rob){if(P.car||D(rob.a,P)>60||P.dead>0)rob=null;else{rob.t+=dt;if(rob.t>=2.5){const c=Math.floor(R(250,700));P.cash+=c;rob.a.cd=90;say('ATM hacked +$'+c,'#8f8');crime(1);sfx('cash');rob=null}}}
 const o=P.car||P;for(let i=PK.length-1;i>=0;i--){const p=PK[i];if(P.dead<=0&&D(p,o)<28){PK.splice(i,1);sfx('cash');if(p.t=='cash'){const c=Math.floor(p.big?R(300,600):R(40,200));P.cash+=c;say('+$'+c,'#8f8',2)}else if(p.t=='health')P.hp=Math.min(100,P.hp+40);else if(p.t=='armor')P.ar=Math.min(100,P.ar+50);else{const n=WP[WI].n;if(AM[n]!==undefined){AM[n]=Math.min(MAXA[n],AM[n]+Math.ceil(MAXA[n]*.3));say('Ammo +','#ffd166',2)}}}}
 if(PK.length<22&&Math.random()<.01)spawnPk();
 for(const c of cars)if(c.arm&&c.hp<=0&&!c.paid){c.paid=1;for(let q=0;q<5;q++)PK.push({t:'cash',big:1,x:c.x+R(-45,45),y:c.y+R(-45,45)});say('Armored truck down! Grab the cash!','#ffd166',4)}
 evT-=dt;if(evT<=0){evT=70;if(Math.random()<.5)truck();else if(E.length<5){const a=R(0,TAU);for(let q=0;q<3;q++)E.push({x:P.x+Math.cos(a)*350+R(-30,30),y:P.y+Math.sin(a)*350+R(-30,30),hp:60,a:0,cd:R(.5,1.5),v:Math.floor(R(0,3))});say('A rival crew spotted you!','#f88',3)}}}
function drawExtras(){g.textAlign='center';for(const a of ATMS){g.fillStyle='#000';g.fillRect(a.x-9,a.y-8,18,14);g.fillStyle=a.cd>0?'#555':'#2ecc71';g.fillRect(a.x-7,a.y-6,14,6);g.fillStyle='#fff';g.font='bold 9px system-ui';g.fillText('ATM',a.x,a.y+11)}
 for(const p of PK){const by=Math.sin(T0*4+p.x)*2,col={cash:'#2ecc71',health:'#e63946',armor:'#4cc9f0',ammo:'#ff9f1c'}[p.t];g.fillStyle='#000';g.fillRect(p.x-10,p.y-10+by,20,20);g.fillStyle=col;g.fillRect(p.x-8,p.y-8+by,16,16);g.fillStyle='#fff';g.font='bold 12px system-ui';g.fillText({cash:'$',health:'+',armor:'A',ammo:'*'}[p.t],p.x,p.y+4+by)}}
function drawLight(a,b,c,d){const nt=cl(.5-.9*Math.cos(T0/240*TAU),0,1);if(nt<.02)return;g.fillStyle='rgba(8,12,45,'+nt*.7+')';g.fillRect(a,c,b-a,d-c);g.globalCompositeOperation='lighter';
 const L=(x,y,r,al,col)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba('+col+','+al*nt+')');gr.addColorStop(1,'rgba('+col+',0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)};
 for(const q of cars)if(q.hp>0&&q.x>a-100&&q.x<b+100&&q.y>c-100&&q.y<d+100)L(q.x+Math.cos(q.a)*50,q.y+Math.sin(q.a)*50,70,.55,'255,230,160');
 for(let i=1;i<COLS;i++)for(let j=1;j<ROWS;j++){const x=i*CELL+RH,y=j*CELL+RH;if(x>a&&x<b&&y>c&&y<d)L(x,y,120,.45,'255,210,120')}g.globalCompositeOperation='source-over'}
// ---------- online multiplayer (PeerJS, host relays) ----------
let NET=false,isHost=false,myId='',myName='Player',roomCode='',peer=null,hostConn=null,conns=[],RP={},lastBy=null,kills=0,deaths=0,sendT=0;
const tyKey=c=>Object.keys(TY).find(k=>TY[k]==c.t);
function netSend(m,ex){m.i=m.i||myId;if(isHost){for(const c of conns)if(c.open&&c!==ex)c.send(m)}else if(hostConn&&hostConn.open)hostConn.send(m)}
function netBegin(info){NET=true;started=true;intro.hidden=true;nextI=-1;say(info,'#ffd166',8);say('T = chat. Shoot other players!','#fff',6)}
function netDrop(id){const r=RP[id];if(r){if(r.car)r.car.gone=1;say(r.n+' left','#aaa',3);delete RP[id]}}
function netDead(){deaths++;netSend({k:'d',by:lastBy,n:myName});lastBy=null}
function netRecv(m){const id=m.i;
 if(m.k=='s'){let r=RP[id];if(!r){r=RP[id]={id,x:m.x,y:m.y,a:m.a,tx:m.x,ty:m.y,ta:m.a,sk:SP.peds[[...id].reduce((s,ch)=>s+ch.charCodeAt(0),0)%14],n:m.n};say(m.n+' joined','#8f8',3)}
  r.tx=m.x;r.ty=m.y;r.ta=m.a;r.w=m.w;r.h=m.h;r.d=m.d;r.c=m.c;r.kl=m.kl;r.dl=m.dl;r.n=m.n;r.seen=T0}
 else if(m.k=='b')bul.push({...m.b,own:'r',from:id});
 else if(m.k=='p'){if(P.dead<=0&&!P.car){const dx=P.x-m.x,dy=P.y-m.y;if(Math.hypot(dx,dy)<40&&dx*Math.cos(m.a)+dy*Math.sin(m.a)>0){P.hp-=18;lastBy=id;P.kx+=Math.cos(m.a)*180;P.ky+=Math.sin(m.a)*180}}}
 else if(m.k=='d'){const kn=m.by==myId?'You':RP[m.by]?RP[m.by].n:null;if(m.by==myId){kills++;P.cash+=200}say(kn?kn+' killed '+m.n:m.n+' died','#f88',4)}
 else if(m.k=='c')say(m.n+': '+m.t,'#9cf',7);
 else if(m.k=='x')netDrop(m.id)}
function netTick(dt){if(!NET)return;sendT-=dt;
 if(sendT<=0){sendT=.066;const c=P.car,o=c||P;netSend({k:'s',n:myName,x:o.x,y:o.y,a:c?c.a:P.a,w:WI,h:P.hp,d:P.dead>0?1:0,kl:kills,dl:deaths,c:c?{t:tyKey(c),col:c.col,hp:c.hp}:0})}
 for(const id in RP){const r=RP[id];if(T0-r.seen>8){netDrop(id);continue}const f=Math.min(1,dt*12);r.x+=(r.tx-r.x)*f;r.y+=(r.ty-r.y)*f;r.a+=angd(r.a,r.ta)*f;
  if(r.c&&!r.d&&TY[r.c.t]){if(!r.car||!cars.includes(r.car)){r.car=mk(r.x,r.y,r.a,r.c.t,null,r.c.col);r.car.rem=1;r.car.rid=id}const c=r.car,ox=c.x,oy=c.y;c.x=r.x;c.y=r.y;c.a=r.a;c.hp=r.c.hp;c.vx=(c.x-ox)/dt;c.vy=(c.y-oy)/dt}
  else if(r.car){r.car.gone=1;r.car=null}}}
function netDraw(){g.textAlign='center';g.font='bold 12px system-ui';for(const id in RP){const r=RP[id];if(r.d)continue;if(!r.c)drawP(r,r.sk,r.a,WP[r.w]&&WP[r.w].n,false);
 g.fillStyle='#000';g.fillRect(r.x-16,r.y-33,32,5);g.fillStyle='#8f8';g.fillRect(r.x-15,r.y-32,30*cl((r.h||0)/100,0,1),3);g.fillStyle='#fff';g.fillText(r.n,r.x,r.y-38)}}
function netHud(w,h){g.textAlign='left';g.font='bold 13px system-ui';g.fillStyle='#ffd166';g.fillText('Room '+roomCode+(isHost?' (host)':''),20,128);
 const L=[{n:myName+' (you)',k:kills,d:deaths}].concat(Object.values(RP).map(r=>({n:r.n,k:r.kl||0,d:r.dl||0}))).sort((a,b)=>b.k-a.k).slice(0,8);L.forEach((p,i)=>{g.fillStyle='#fff';g.fillText(p.n+'  '+p.k+'/'+p.d,20,146+i*16)})}
const ICE={config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'turn:openrelay.metered.ca:80',username:'openrelayproject',credential:'openrelayproject'},{urls:'turn:openrelay.metered.ca:443?transport=tcp',username:'openrelayproject',credential:'openrelayproject'}]}};
let tries=0,hostTries=0;
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&peer&&peer.disconnected&&!peer.destroyed){try{peer.reconnect()}catch(e){}}});
function startHost(n){if(typeof Peer=='undefined'){alert('PeerJS failed to load - check your internet connection');return}myName=n||'Host';isHost=true;roomCode=Math.random().toString(36).slice(2,6).toUpperCase();peer=new Peer('plo-'+roomCode,ICE);
 peer.on('open',id=>{myId=id;netBegin('Hosting. Room code: '+roomCode+' (keep this tab open!)')});
 peer.on('disconnected',()=>{say('Lost the server, reconnecting...','#fa0',3);try{peer.reconnect()}catch(e){}});
 peer.on('connection',c=>{conns.push(c);c.on('data',d=>{netRecv(d);netSend(d,c)});c.on('close',()=>{conns=conns.filter(x=>x!==c);netDrop(c.peer);netSend({k:'x',id:c.peer})})});
 peer.on('error',e=>{if(e.type=='unavailable-id'&&!NET&&hostTries++<5){startHost(n);return}alert('Network error: '+e.type)})}
function startJoin(n,code){if(typeof Peer=='undefined'){alert('PeerJS failed to load - check your internet connection');return}myName=n||'Player';roomCode=(code||'').toUpperCase().trim();tries=0;peer=new Peer(undefined,ICE);
 function tryConn(){hostConn=peer.connect('plo-'+roomCode,{reliable:true});hostConn.on('open',()=>netBegin('Joined room '+roomCode));hostConn.on('data',d=>netRecv(d));hostConn.on('close',()=>{say('Disconnected from host','#f55',8);NET=false;for(const k in RP)netDrop(k)})}
 peer.on('open',id=>{myId=id;tryConn()});
 peer.on('error',e=>{if(e.type=='peer-unavailable'&&!NET&&tries++<4){say('Looking for room '+roomCode+'... ('+tries+'/4)','#fa0',2);setTimeout(tryConn,2000);return}
  alert(e.type=='peer-unavailable'?'Room '+roomCode+' not found. The host must keep the game tab open in the foreground, and the code must match exactly.':'Network error: '+e.type)})}
function chatPrompt(){if(!NET)return;const t=prompt('Chat message:');for(const k in key)key[k]=0;if(t){say(myName+': '+t,'#9cf',7);netSend({k:'c',n:myName,t})}}
addEventListener('keydown',e=>{if(NET&&e.code=='KeyT'&&!e.repeat)chatPrompt()});
{const q=id=>document.getElementById(id);if(q('host')){q('host').onclick=()=>startHost(q('nm').value);q('join').onclick=()=>startJoin(q('nm').value,q('code').value)}}
if(TOUCH){const b=document.createElement('div');b.className='tb';b.textContent='CHAT';b.style.cssText='right:40px;bottom:250px;width:60px;height:60px';document.getElementById('tc').appendChild(b);b.addEventListener('pointerdown',e=>{e.preventDefault();chatPrompt()})}
// ---------- input & loop ----------
addEventListener('keydown',e=>{key[e.code]=1;if(['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(!started)return;if(!e.repeat)cheat(e.code);
 
 if(e.code=='KeyF'&&!inside&&!wheel){if(shop){shop=null;return}const at=P.car?null:ATMS.find(a=>a.cd<=0&&D(a,P)<50);if(at){rob={a:at,t:0};return}const ns=nearShop();if(ns){shop=ns;return}}if(e.code=='KeyB'&&!phoneOpen&&!inside&&!shop)wheel=!wheel;if(/^Digit[1-7]$/.test(e.code)){const q=+e.code[5]-1;if(OWN[WP[q].n])WI=q;else say('Locked - buy it at Ammu-Nation','#f88',2)}if(e.code=='KeyF'&&inside)useF();else if(e.code=='KeyF'&&!P.car&&D(P,DOOR)<55&&!wanted&&!phoneOpen&&!wheel&&P.dead<=0){inside=true;IP.x=300;IP.y=370}else if(e.code=='KeyF'&&!phoneOpen&&P.dead<=0){if(P.car){const c=P.car;P.car=null;P.x=c.x+Math.cos(c.a+1.57)*32;P.y=c.y+Math.sin(c.a+1.57)*32;hitB(P,10)}
  else{let b=null,bd=60;for(const c of cars){const d=D(c,P);if(d<bd&&c.hp>0&&!c.rem){b=c;bd=d}}if(b){P.car=b;if(b.ai=='traffic'||b.ai=='cop')b.ai=null;if(wanted&&b.t==TY.cop)wanted=wanted}}}});
addEventListener('keyup',e=>key[e.code]=0);addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY});
cv.addEventListener('mousedown',()=>{if(TOUCH)return;if(shop){shopClick();return}if(wheel){pickWheel();return}mouseDown=true});addEventListener('mouseup',()=>mouseDown=false);
document.getElementById('play').onclick=()=>{intro.hidden=true;started=true};
load();nextI=0;while(done.includes(nextI))nextI++;nextT=3;cam.x=P.x;cam.y=P.y;spawnTraffic(26);say('Missions start automatically. Good luck, Dick.','#ffd166');
let last=performance.now(),as=0;
(function loop(n){requestAnimationFrame(loop);const dt=Math.min(.05,(n-last)/1000);last=n;
 if(started&&!phoneOpen&&!wheel&&!shop){try{update(dt);as+=dt;if(as>15){as=0;save()}}catch(e){console.error(e)}}
 try{draw()}catch(e){console.error(e)}})(last);
