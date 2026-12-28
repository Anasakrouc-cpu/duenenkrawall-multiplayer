if(!GL3)LOAD.fail('Dein Browser kann leider kein 3D anzeigen (WebGL 2 fehlt).');
else{
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d');
let N=26,W=64*26;
const T=64,TAU=Math.PI*2,INK='#3b1330';
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const touch=matchMedia('(pointer:coarse)').matches;

/* ---------- Kämpfer ---------- */
const KIND={
  fenno:{name:'Fenno',hp:3800,speed:225,range:330,n:5,spread:.5,dmg:310,v:760,r:8,load:1.35,col:'#f58a2c',shot:'#fff1c9',
    text:'Wüstenfuchs. Schnell, streut fünf Schüsse auf einmal.',sup:'Super: Sandsprung mitten in die Gegner.'},
  tuga:{name:'Tuga',hp:5200,speed:185,range:260,n:3,spread:.38,dmg:480,v:620,r:14,load:1.55,col:'#2f9e62',shot:'#7ff0df',
    text:'Schildkröte. Hält am meisten aus, stark aus der Nähe.',sup:'Super: Panzerkreisel, der alles wegrammt.'},
  skora:{name:'Skora',hp:3000,speed:212,range:590,n:1,spread:0,dmg:1150,v:1050,r:9,load:1.6,col:'#8d3fc0',shot:'#ff7ad1',
    text:'Skorpion. Trifft von ganz weit weg, hält wenig aus.',sup:'Super: Stachelkranz in alle Richtungen.'},
  aroua:{name:'Aroua',hp:3600,speed:220,range:430,n:2,spread:.15,dmg:590,v:900,r:9,load:1.4,shot:'#ffc4ee',
    text:'Steinbock. Wendig, schießt zwei Mondpfeile auf mittlere Weite.',sup:'Super: Oasenquelle, die sie und ihr Team heilt.'},
  mg:{name:'Mr. Goon',hp:4600,speed:196,range:500,n:1,spread:0,dmg:1050,v:1500,r:12,load:1.5,shot:'#5dff6a',
    text:'Superselten. Schießt grüne Strahlen und schubst jeden weg, der ihm zu nah kommt.',sup:'Super: riesige Druckwelle.'}
};
/* Kämpfer für den Computer: alle außer Mr. Goon */
const BOTS=['fenno','tuga','skora','aroua'];
/* ---------- Skins: Farben plus Kopfschmuck ---------- */
const BASE={fenno:{name:'Klassisch',m:'#f58a2c',h:'#ffb05c',i:'#ffc9a3',b:'#fff0d6',s:'#12a59c',d:'#e2701a',f:'#7a3b18'},
  tuga:{name:'Klassisch',m:'#1f7a49',h:'#4cba6b',i:'#8fdc6a',b:'#c0f59b',s:'#ff3d6e'},
  skora:{name:'Klassisch',m:'#8d3fc0',h:'#b56be0',i:'#a555d6',d:'#6b2b98',s:'#ff7ad1',f:'#5a2480'},
  aroua:{name:'Klassisch',m:'#d9975c',h:'#7a4a30',i:'#ffc9b8',b:'#fff3df',s:'#a45be0',d:'#a06a42',f:'#5a3524'},
  mg:{name:'Mr. Goon',rar:6,m:'#6a2f6e',shot:'#5dff6a'}};
BASE.goon={name:'Mr. Goon',m:'#6a2f6e',shot:'#5dff6a'};
/* Endgegner im Helden-Event; schwebt über Mauern, seine Strahlen enden an ihnen */
const GOON={name:'Mr. Goon',hp:235000,speed:95,range:640,n:3,spread:.3,dmg:520,v:640,r:15,load:1,size:58,boss:true},BOSSTIME=150;
const MODES={br:['Battle Royale','16 Kämpfer springen über einer riesigen Karte ab. Der Letzte gewinnt.'],ffa:['Jeder gegen jeden','Sechs Kämpfer, der Letzte im Sand gewinnt.'],team:['Teamkampf','Drei gegen drei. Wer zuerst 10 K.o. schafft, gewinnt.'],hill:['König der Düne','Drei gegen drei. Haltet den Kreis in der Mitte, bis ihr 100 Punkte habt.'],duel:['Duell','Eins gegen eins, keiner hilft dir.'],boss:['Event: Mr. Goon','Besiegt ihn als Team und hol dir Helden-Skins.']};
/* Modi, in denen man wiederkommt */
const back=m=>m=='boss'||m=='team'||m=='hill',ZONE=175,GOAL={team:10,hill:100};
const kindOf=k=>k==='goon'?GOON:KIND[k];
const RAR=['','Selten','Episch','Legendär','Galaktisch','Event','Mythisch'],RCOL=['#fff','#43b7ff','#ff5fa8','#ffd23e','#c07bff','#7dff8a','#5dff6a'],
  BONUS=[0,.03,.06,.1,.15,.1,.2],pct=z=>Math.round(BONUS[z.rar||0]*100);
const PUP=[['Turbo',7],['Kraft',7],['Schild',6],['Schnellfeuer',7],['Herz',0]];
const SKINS=[
  {id:'f1',k:'fenno',rar:1,name:'Polarfuchs',hat:'beanie',m:'#eaf6ff',h:'#ffffff',i:'#a9d8f5',b:'#ffffff',s:'#e8364f',d:'#c3def0',f:'#7fa9c4',shot:'#c9f1ff'},
  {id:'f2',k:'fenno',rar:1,name:'Nachtfuchs',hat:'shades',m:'#4a4585',h:'#6d67b5',i:'#8f86dd',b:'#c9c4f2',s:'#ffd23e',d:'#352f68',f:'#241f4d',shot:'#b9b2ff'},
  {id:'f3',k:'fenno',rar:1,name:'Erdbeerfuchs',hat:'flower',m:'#ff6f91',h:'#ff9db4',i:'#ffd3dd',b:'#fff1f3',s:'#4caf50',d:'#e24d73',f:'#a92c50',shot:'#ff9db4'},
  {id:'f4',k:'fenno',rar:2,name:'Piratenfuchs',hat:'pirate',m:'#c96a2b',h:'#e58b45',i:'#f3bd92',b:'#ffe6c7',s:'#d42a3c',d:'#9c4a18',f:'#3a2418',shot:'#d5dbe3'},
  {id:'f5',k:'fenno',rar:2,name:'Kochfuchs',hat:'chef',m:'#f0a04a',h:'#ffc27a',i:'#ffdcb8',b:'#fff6e6',s:'#ffffff',d:'#ffffff',f:'#5b4a42',shot:'#ff6242'},
  {id:'f6',k:'fenno',rar:2,name:'Disco-Fuchs',hat:'phones',m:'#7b4dff',h:'#a98bff',i:'#36e0e0',b:'#e6dcff',s:'#ff4fc3',d:'#5a2fd6',f:'#36e0e0',shot:'#36e0e0'},
  {id:'f7',k:'fenno',rar:3,name:'Goldfuchs',hat:'crown',m:'#ffc21a',h:'#ffe579',i:'#fff3b8',b:'#fffbe0',s:'#c4183c',d:'#dc9500',f:'#9b6200',shot:'#ffe14d'},
  {id:'t1',k:'tuga',rar:1,name:'Taucher-Tuga',hat:'goggles',m:'#1668b0',h:'#4aa8ec',i:'#7fe0dc',b:'#c4fbf4',s:'#ffb52e',shot:'#a6ecff'},
  {id:'t2',k:'tuga',rar:1,name:'Kaktus-Tuga',hat:'flower',m:'#5b8f1f',h:'#d9f07a',i:'#a4d13f',b:'#d6f28a',s:'#ff7ad1',shot:'#d6f28a'},
  {id:'t3',k:'tuga',rar:1,name:'Party-Tuga',hat:'party',m:'#ff5fa8',h:'#ffd23e',i:'#8fdc6a',b:'#c0f59b',s:'#43b7ff',shot:'#ffd23e'},
  {id:'t4',k:'tuga',rar:2,name:'Lava-Tuga',hat:'horns',m:'#33202a',h:'#ff6a1f',i:'#e04a2a',b:'#ff9a5c',s:'#ffd23e',shot:'#ff8a2b'},
  {id:'t5',k:'tuga',rar:2,name:'Ritter-Tuga',hat:'knight',m:'#76839a',h:'#c5d0e0',i:'#8fdc6a',b:'#c0f59b',s:'#c4183c',shot:'#dfe7f2'},
  {id:'t6',k:'tuga',rar:2,name:'Zauber-Tuga',hat:'wizard',m:'#4b2fa0',h:'#ffd23e',i:'#9fd8c0',b:'#d5f7e8',s:'#b56be0',shot:'#d7a6ff'},
  {id:'t7',k:'tuga',rar:3,name:'Astro-Tuga',hat:'astro',m:'#dfe6f0',h:'#ff7a2f',i:'#8fdc6a',b:'#c0f59b',s:'#2b66d9',shot:'#8af5ff'},
  {id:'s1',k:'skora',rar:1,name:'Eis-Skora',hat:'beanie',m:'#4fb6e8',h:'#a4e4ff',i:'#7fd2f7',d:'#2b86bd',s:'#ffffff',f:'#1f6794',shot:'#d6f6ff'},
  {id:'s2',k:'skora',rar:1,name:'Dschungel-Skora',hat:'cap',m:'#3f8f3f',h:'#79c25a',i:'#5bab4a',d:'#28662f',s:'#ffb52e',f:'#1d4a26',shot:'#ffcf5c'},
  {id:'s3',k:'skora',rar:1,name:'Honig-Skora',hat:'feelers',m:'#ffbf1f',h:'#ffe07a',i:'#3f2c22',d:'#3f2c22',s:'#ffbf1f',f:'#3f2c22',shot:'#ffbf1f'},
  {id:'s4',k:'skora',rar:2,name:'Ninja-Skora',hat:'ninja',m:'#3b3f55',h:'#5c6280',i:'#4b506b',d:'#272a3b',s:'#e8364f',f:'#1b1d2a',shot:'#d5dbe3'},
  {id:'s5',k:'skora',rar:2,name:'DJ-Skora',hat:'phones',m:'#ff3d8b',h:'#ff86b8',i:'#ffd23e',d:'#c21d62',s:'#36e0e0',f:'#7a1040',shot:'#36e0e0'},
  {id:'s6',k:'skora',rar:3,name:'Kristall-Skora',hat:'halo',m:'#35d6c4',h:'#c8fff6',i:'#7af0e2',d:'#ff8fe0',s:'#ff8fe0',f:'#1c9d90',shot:'#c8fff6'},
  {id:'h1',k:'fenno',rar:5,name:'Solarfuchs',hat:'hero',c:'#e8343f',c2:'#ff8a2b',m:'#ffb13b',h:'#ffd37a',i:'#fff0b8',b:'#fff8e2',s:'#e8343f',d:'#2d59c9',f:'#e8343f',shot:'#ffb52e'},
  {id:'h2',k:'tuga',rar:5,name:'Kometen-Tuga',hat:'hero',c:'#2440a8',c2:'#36c8f0',m:'#36508f',h:'#9deaff',i:'#8fdc9a',b:'#d5f7e8',s:'#36c8f0',shot:'#9deaff'},
  {id:'h3',k:'skora',rar:5,name:'Nebel-Skora',hat:'hero',c:'#167d6e',c2:'#54e0b0',m:'#8a7ad8',h:'#b9adf5',i:'#a99bea',d:'#5a4bab',s:'#54e0b0',f:'#3c3180',shot:'#8affd8'},
  {id:'h4',k:'aroua',rar:5,name:'Stern-Aroua',hat:'hero',c:'#c2187a',c2:'#ff8fd0',m:'#f0c9a0',h:'#ffd23e',i:'#ffc9b8',b:'#ffffff',s:'#ff8fd0',d:'#d99a1c',f:'#c2187a',shot:'#ff8fd0'},
  {id:'a1',k:'aroua',rar:1,name:'Rosen-Aroua',hat:'flower',m:'#ff9db8',h:'#a83a62',i:'#ffe0e8',b:'#fff5f7',s:'#3aa655',d:'#d4648a',f:'#a83a62',shot:'#ffb0c8'},
  {id:'a2',k:'aroua',rar:2,name:'Melodie-Aroua',hat:'phones',m:'#5fc8d8',h:'#ffffff',i:'#ffd0e8',b:'#eafcff',s:'#ff5fa8',d:'#bfe9f0',f:'#2b7f92',shot:'#8af5ff'},
  {id:'g2',k:'aroua',rar:4,odds:1e-6,name:'Galaxie-Aroua',hat:'galaxy',gal:1,m:'#5b2bd1',h:'#ff8bf5',i:'#7df9ff',b:'#e9dcff',s:'#ffd23e',d:'#7df9ff',f:'#2a1170',shot:'#ff8bf5'},
  {id:'m1',k:'mg',rar:6,odds:5e-7,name:'Mr. Goon',m:'#6a2f6e',shot:'#5dff6a'},
  {id:'c1',k:'tuga',rar:3,road:1,name:'Champion-Tuga',hat:'crown',m:'#c4183c',h:'#ffd23e',i:'#8fdc6a',b:'#ffe9a8',s:'#ffd23e',shot:'#ffe14d'},
  {id:'k1',k:'skora',rar:2,pass:1,name:'Karawanen-Skora',hat:'goggles',m:'#c8874a',h:'#f0c48a',i:'#e3a765',d:'#7a4a2b',s:'#36c8f0',f:'#5a3524',shot:'#ffd98a'},
  {id:'k2',k:'fenno',rar:3,pass:1,name:'Sternenwind-Fuchs',hat:'halo',m:'#dfe9ff',h:'#ffffff',i:'#8fb4ff',b:'#ffffff',s:'#ffd23e',d:'#7f9bea',f:'#5570c8',shot:'#fff0a0'},
  {id:'g1',k:'fenno',rar:4,odds:1e-6,name:'Galaxiefuchs',hat:'galaxy',gal:1,m:'#5b2bd1',h:'#8f6bff',i:'#ff6bd6',b:'#c9f6ff',s:'#7df9ff',d:'#3a1a9c',f:'#2a1170',shot:'#7df9ff'}];
const PRICE=100,skinOf=(k,id)=>SKINS.find(z=>z.id==id&&z.k==k)||BASE[k];
const NAMES=['Kaktus-Karl','Dattel-Dilara','Wirbel-Willi','Sultan Sand','Oasen-Olga','Turbo-Toni','Mini-Mina','Düne-Danny','Kamel-Kai','Basar-Bilal','Minztee-Mira','Sturm-Samir','Kiesel-Kim','Palmen-Pia','Safran-Said','Fata-Morgana'];

/* ---------- Karte: ein Viertel, zweimal gespiegelt ---------- */
const Q=['.............','.S...bb...#..','...#.bb...#..','..##......x..','......#....bb','.bb...#....bb','.bb..x....#..',
 '......ww..#..','......www....','.##x......b..','S.......#.b..','....bb..#....','....bb......x'];
/* Große Karte: vier Viertel, jedes zweite gedreht */
const cell=(x,y)=>{let a=x%26,b=y%26;if(N>26&&((x/26|0)+(y/26|0))%2)[a,b]=[b,a];return Q[b<13?b:25-b][a<13?a:25-a]};
let bigReady=false;
function setMap(big){N=big?52:26;W=T*N;if(big&&!bigReady){bigReady=true;E.build('big',()=>MODEL.arena(cell,N))}}
let S,cam={x:W/2,y:W/2},shake=0,sel='fenno',cups=0,mute=false,own=[],wear={},best=0,got=[],free=0,km=0,pgot=[],day={},gm='ffa',dat=2*PRICE;
try{sel=localStorage.dk_sel in KIND?localStorage.dk_sel:sel;cups=+localStorage.dk_cups||0;mute=localStorage.dk_mute==='1';if(localStorage.dk_dat!=null)dat=Math.max(0,+localStorage.dk_dat||0);own=JSON.parse(localStorage.dk_own||'[]').filter(i=>SKINS.some(z=>z.id==i));wear=JSON.parse(localStorage.dk_wear||'{}')||{};best=Math.max(cups,+localStorage.dk_best||0);got=JSON.parse(localStorage.dk_got||'[]');free=+localStorage.dk_free||0;km=+localStorage.dk_km||0;pgot=JSON.parse(localStorage.dk_pgot||'[]');day=JSON.parse(localStorage.dk_day||'{}')||{};gm=MODES[localStorage.dk_mode]?localStorage.dk_mode:'ffa'}catch(e){}
const save=()=>{best=Math.max(best,cups);try{localStorage.dk_best=best;localStorage.dk_got=JSON.stringify(got);localStorage.dk_free=free;localStorage.dk_km=km;localStorage.dk_pgot=JSON.stringify(pgot);localStorage.dk_day=JSON.stringify(day);localStorage.dk_mode=gm;localStorage.dk_sel=sel;localStorage.dk_cups=cups;localStorage.dk_mute=mute?1:0;localStorage.dk_dat=dat;localStorage.dk_own=JSON.stringify(own);localStorage.dk_wear=JSON.stringify(wear)}catch(e){}};

function unit(kind,x,y,name,sid){const k=kindOf(kind);return{bs:0,bt:0,ba:0,bcd:4,pcd:1.5,ps:0,vcd:1.5,re:0,kx:0,ky:0,kind,k,sid,skin:skinOf(kind,sid),x,y,name,me:false,human:false,peer:null,own:false,team:0,place:0,hp:k.hp,max:k.hp,pow:0,ammo:3,sup:0,cd:0,aim:rnd(0,TAU),va:0,vx:0,vy:0,hurt:9,seen:0,spin:0,dash:0,dx:0,dy:0,hit:0,kills:0,think:rnd(0,.4),mx:0,my:0,walk:0,strafe:1,seed:rnd(0,9),fs:0,fa:0,ss:0,sa:0,ids:new Set(),pu:[0,0,0,0]}}

/* o: {demo} | {} allein | {net:'host'|'guest',mode,roster} */
function start(o={}){
  setMap(o.mode=='br');
  const sp=[],m=[];S={demo:!!o.demo,net:o.net||null,mode:o.mode||'ffa',t:o.demo?0:-3,units:[],shots:[],crates:[],drops:[],fx:[],over:0,m,R:W*.74,tick:0,msgT:0,waves:[],win:false,items:[],nextItem:4,score:[0,0]};$('msg').classList.toggle('low',back(o.mode));
  const boss=S.mode=='boss';
  for(let y=0;y<N;y++){m.push([]);for(let x=0;x<N;x++){const c=cell(x,y);m[y].push(c=='S'||c=='.'?0:c);if(c=='S')sp.push([x,y]);if((boss||S.mode=='hill')&&x>11&&x<14&&y>11&&y<14)m[y][x]=0;else if(c=='x')S.crates.push({i:S.crates.length,cx:x,cy:y,x:x*T+32,y:y*T+32,hp:2600,hit:0})}}
  sp.sort(()=>Math.random()-.5);const nm=[...NAMES].sort(()=>Math.random()-.5),ks=BOTS,mine=o.net?myPeer():null;
  if(S.mode=='team'||S.mode=='hill'){const l=sp.filter(q=>q[0]<13),r=sp.filter(q=>q[0]>12);S.home=[l,r];sp.length=0;for(let i=0;i<4;i++)sp.push(l[i],r[i])}
  for(let i=0;i<(o.roster?o.roster.length:S.mode=='duel'?2:S.mode=='br'?16:6);i++){const[x,y]=sp[i],X=x*T+32,Y=y*T+32;let u;
    if(o.roster){const r=o.roster[i]||[],k=KIND[r[2]]||boss&&r[2]==='goon'?r[2]:'fenno';u=unit(k,X,Y,str(r[1],12)||'Spieler',str(r[3],4));u.human=!!r[0];u.own=r[4]===1;if(r[0]===mine){u.me=true;u.name='Du'}else if(r[0])u.peer=r[0];if(o.net=='guest'){u.fs=u.ss=null;u.tx=X;u.ty=Y}}
    else{const me=!i&&!o.demo,k=me?sel:boss&&i==5?'goon':ks[(i+(boss?0:Math.random()*4|0))%4],of=SKINS.filter(z=>z.k==k&&z.rar<4);u=unit(k,X,Y,me?'Du':k=='goon'?'Mr. Goon':nm[i],me?wr(k):k=='goon'?'':boss?'h'+(1+ks.indexOf(k)):Math.random()<.55?of[Math.random()*of.length|0].id:'');u.me=u.human=me;u.own=me&&OWNER}
    if(u.k.boss){u.x=u.tx=W/2;u.y=u.ty=W/2;S.boss=u}
    u.team=u.k.boss?'goon':S.home?(i%2?'B':'A'):boss||S.mode=='coop'&&u.human?'wir':i;u.va=u.aim;S.units.push(u)}
  S.me=S.units.find(u=>u.me)||null;if(S.me){cam.x=S.me.x;cam.y=S.me.y}
  if(NET){NET.rx=performance.now();NET.last=null;NET.ev=0;li=''}
  $('msg').textContent='';$('big').textContent='';
}

/* ---------- Regeln ---------- */
const tile=(x,y)=>{const a=Math.floor(x/T),b=Math.floor(y/T);return a<0||b<0||a>=N||b>=N?'#':S.m[b][a]};
const solid=t=>t=='#'||t=='x'||t=='w',stops=t=>t=='#'||t=='x';
const bush=u=>tile(u.x,u.y)=='b';
const sees=(a,b)=>a.team===b.team||!bush(b)||b.seen>0||dist(a,b)<135;
function clearLine(a,b){const d=dist(a,b),n=Math.ceil(d/20);for(let i=1;i<n;i++)if(stops(tile(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n)))return false;return true}
function push(u){
  const r=23;let hit=false;
  for(let y=Math.floor((u.y-r)/T);y<=Math.floor((u.y+r)/T);y++)for(let x=Math.floor((u.x-r)/T);x<=Math.floor((u.x+r)/T);x++){
    if(!solid(tile(x*T+1,y*T+1)))continue;
    const px=clamp(u.x,x*T,x*T+T),py=clamp(u.y,y*T,y*T+T),dx=u.x-px,dy=u.y-py,d=Math.hypot(dx,dy);
    if(d>=r)continue;hit=true;
    if(d>.01){u.x=px+dx/d*r;u.y=py+dy/d*r}else{const cx=x*T+32,cy=y*T+32;if(Math.abs(u.x-cx)>Math.abs(u.y-cy))u.x=cx+Math.sign(u.x-cx||1)*(32+r);else u.y=cy+Math.sign(u.y-cy||1)*(32+r)}
  }
  u.x=clamp(u.x,r,W-r);u.y=clamp(u.y,r,W-r);return hit}
const alive=()=>S.units.filter(u=>u.hp>0);
const say=t=>{if(!S.demo){$('msg').textContent=t;S.msgT=2.6}};
const pop=(x,y,c,n)=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(60,260);S.fx.push({x,y,h:.5,vh:rnd(.5,3.4),vx:Math.cos(a)*v,vy:Math.sin(a)*v,c,r:rnd(4,10),l:rnd(.25,.6)})}};

function hurtFx(u,d,me){S.fx.push({x:u.x+rnd(-14,14),y:u.y,h:0,vh:0,txt:Math.round(d),vx:0,vy:0,l:.7,c:me?'#ff3d6e':'#fff'});if(me){sfx('ouch');if(!calm)shake=Math.max(shake,7)}}
function koMsg(by,u){if(S.mode!='br'||u.me||by&&by.me)say(by&&by!=u?(by.me?`Du hast ${u.name} besiegt!`:u.me?`${by.name} hat dich erwischt`:`${by.name} besiegt ${u.name}`):`Der Sandsturm holt ${u.me?'dich':u.name}`);if(u.me){S.spy=by;sfx('ko')}else if(by&&by.me)sfx('ko')}
const teams=()=>new Set(alive().map(u=>u.team)).size;
function hurt(u,d,by){
  if(u.hp<=0||S.over||by&&by!=u&&by.team===u.team||can(u,'god'))return;
  if(u.spin>0)d*=.35;if(u.pu[2]>0)d*=.35;
  u.hp-=d;u.hurt=0;u.hit=.12;
  if(by&&by!=u){by.sup=Math.min(1,by.sup+d/3800);by.hurt=0}
  if(u.me||by&&by.me){hurtFx(u,d,u.me);if(!u.me)sfx('hit')}
  if(u.hp>0)return;
  if(back(S.mode)&&!u.k.boss){u.hp=0;u.re=4;if(S.mode=='team'&&by){S.score[by.team=='A'?0:1]++;}u.kx=u.ky=0;pop(u.x,u.y,u.skin.m,20);if(by)by.kills++;koMsg(by,u);if(S.net=='host')NET.evs.push([NET.evs.length+1,S.units.indexOf(by),S.units.indexOf(u)]);if(S.mode=='team'&&Math.max(...S.score)>=GOAL.team)teamEnd();return}
  if(u.k.boss){u.hp=0;for(let i=0;i<4;i++)pop(u.x+rnd(-60,60),u.y+rnd(-60,60),['#5dff6a','#ffd23e','#6a2f6e','#fff'][i],18);if(by)by.kills++;bossEnd(true);return}
  u.hp=0;pop(u.x,u.y,u.skin.m,20);pop(u.x,u.y,'#ffffff',8);
  S.drops.push({x:u.x,y:u.y,n:1+Math.ceil(u.pow/2),t:0});
  if(by&&by!=u)by.kills++;
  koMsg(by,u);if(S.net=='host')NET.evs.push([NET.evs.length+1,by?S.units.indexOf(by):-1,S.units.indexOf(u)]);
  const n=teams();u.place=n+1;
  if(S.demo){if(n<2)S.over=2;return}
  const hum=S.units.some(o=>o.human&&o.hp>0);
  if(n<2||(S.net?!hum:u.me)){
    for(const o of S.units)if(o.hp>0)o.place=1;
    for(const o of S.units)if(o.human&&S.mode=='coop')o.place=hum?1:n+1;
    S.over=S.net?1.6:1.3;if(S.net=='host')sendState(true)}
  else if(u.me&&S.net)setTimeout(()=>{if(S.net)say('Du bist raus und schaust zu')},2200)}
function hurtCrate(c,d){c.hp-=d;c.hit=.12;if(c.hp<=0){S.m[c.cy][c.cx]=0;S.crates.splice(S.crates.indexOf(c),1);S.drops.push({x:c.x,y:c.y,n:1,t:0});pop(c.x,c.y,'#b56a2b',14);near(c)&&sfx('crate')}}
const near=o=>S.me&&dist(o,S.me)<650;
const pw=u=>(1+u.pow*.1)*(can(u,'dmg')?2:1)*(1+BONUS[u.skin.rar||0])*(u.pu[1]>0?1.6:1);
function bolt(u,a,range,dmg,o={}){S.shots.push({x:u.x+Math.cos(a)*26,y:u.y+Math.sin(a)*26,a,vx:Math.cos(a)*u.k.v,vy:Math.sin(a)*u.k.v,left:range,dmg:dmg*pw(u)*(u.human||S.demo?1:.68),by:u,gal:u.skin.gal,ray:u.kind=='mg',r:u.k.r,c:u.skin.shot||u.k.shot,done:new Set(),...o})}
function volley(u,a){const k=u.k;for(let i=0;i<k.n;i++)bolt(u,a+(k.n>1?(i/(k.n-1)-.5)*k.spread:0),k.range,k.dmg)}
function fire(u,a){
  if(u.ammo<1||u.cd>0||u.dash>0||u.hp<=0)return false;
  u.ammo--;u.cd=.32;u.aim=u.va=a;u.seen=1;u.hurt=0;u.shotAt=S.t;volley(u,a);
  if(S.net=='guest'){NET.seq[2]++;NET.seq[3]=a}else{u.fs++;u.fa=a}
  if(u.me)sfx('shot');else if(u.peer&&near(u))sfx('shot2');return true}
function superFx(u,a){
  u.aim=u.va=a;u.seen=1.5;u.ids.clear();
  if(u.me){sfx('super');if(!calm)shake=9}else if(near(u))sfx('super');
  if(u.kind=='fenno'){u.dash=.34;u.dx=Math.cos(a)*1050;u.dy=Math.sin(a)*1050}
  if(u.kind=='tuga')u.spin=3;
  if(u.kind=='mg')shove(u,900,230);
  if(u.kind=='aroua'){S.waves.push({x:u.x,y:u.y,t:0,c:1});for(const o of S.units)if(o.team===u.team&&o.hp>0&&dist(o,u)<260){pop(o.x,o.y,'#ffb0e6',10);if(S.net!='guest'){o.hp=Math.min(o.max,o.hp+2000);o.pu[0]=Math.max(o.pu[0],3)}}}
  if(u.kind=='skora')for(let i=0;i<16;i++)bolt(u,a+i*TAU/16,430,850,{pierce:1,r:12})}
function superMove(u,a){
  if(u.sup<1||u.hp<=0)return;u.sup=0;u.supAt=S.t;superFx(u,a);
  if(S.net=='guest'){NET.seq[4]++;NET.seq[5]=a}else{u.ss++;u.sa=a}}

/* ---------- Mr. Goon ---------- */
const enraged=u=>u.hp<u.max*.5,beams=u=>enraged(u)?[-.42,0,.42]:[0];
function bossEnd(win){if(S.over)return;S.win=win;S.over=2;for(const u of S.units)u.place=win?1:6;say(win?'Mr. Goon ist besiegt!':'Die Zeit ist um, Mr. Goon entkommt');sfx(win?'win':'ko');if(S.net=='host')sendState(true)}
function teamEnd(){if(S.over)return;const w=S.score[0]>S.score[1]?'A':'B';S.over=2;for(const u of S.units)u.place=u.team==w?1:6;const won=S.me&&S.me.team==w;say(won?'Gewonnen!':'Verloren!');sfx(won?'win':'ko');if(S.net=='host')sendState(true)}
/* Wer hält den Kreis? 0 = Team A, 1 = Team B, -1 = keiner oder umkämpft */
function holder(){let a=0,b=0;for(const u of S.units)if(u.hp>0&&Math.hypot(u.x-W/2,u.y-W/2)<ZONE)u.team=='A'?a++:b++;return a&&!b?0:b&&!a?1:-1}
function teamRules(dt){if(S.over||S.t<0)return;if(S.mode=='hill'){const h=holder();if(h>=0)S.score[h]=Math.min(100,S.score[h]+dt*3);if(Math.max(...S.score)>=GOAL.hill)return teamEnd()}
  if(S.t>=BOSSTIME&&Math.floor(S.score[0])!=Math.floor(S.score[1]))teamEnd()}
function beamLen(u,a){for(let l=50;l<u.k.range;l+=14)if(l>95&&stops(tile(u.x+Math.cos(a)*l,u.y+Math.sin(a)*l)))return l;return u.k.range}
function shove(u,dmg=420,rad=215){S.waves.push({x:u.x,y:u.y,t:0});if(near(u)){sfx('super');if(!calm)shake=Math.max(shake,9)}
  for(const o of S.units)if(o.team!==u.team&&o.hp>0){const d=dist(o,u);if(d<rad+(o.k.size||0)&&!can(o,'god')){const a=Math.atan2(o.y-u.y,o.x-u.x),f=1500-d*2;if(!o.k.boss){o.kx=Math.cos(a)*f;o.ky=Math.sin(a)*f}if(S.net!='guest')hurt(o,dmg*(u.k.boss?(o.human?.8:1):pw(u)*(u.human||S.demo?1:.68)),u)}}}
function bossBrain(u,dt){
  u.mx=u.my=0;if(S.t<.5||S.over)return;const mad=enraged(u);
  let foe=null,fd=1e9;for(const o of S.units)if(o.team!==u.team&&o.hp>0){const d=dist(u,o)*(clearLine(u,o)?1:1.6);if(d<fd){fd=d;foe=o}}
  if(mad&&!u.wasMad){u.wasMad=true;say('Mr. Goon ist sauer: jetzt drei Strahlen!');u.pcd=0}
  if(!foe){u.bs=0;return}
  const to=Math.atan2(foe.y-u.y,foe.x-u.x);let df=(to-u.aim)%TAU;if(df>Math.PI)df-=TAU;if(df<-Math.PI)df+=TAU;
  u.seen=1;u.pcd-=dt;u.bcd-=dt;u.vcd-=dt;
  if(u.pcd<=0&&S.units.some(o=>o.team!==u.team&&o.hp>0&&dist(o,u)<150)){u.pcd=mad?2.4:3.4;u.ps++;shove(u)}
  if(u.bs==1){u.aim+=clamp(df,-1.6*dt,1.6*dt);u.ba=u.aim;if((u.bt-=dt)<=0){u.bs=2;u.bt=1.3;if(near(u))sfx('beam')}return}
  if(u.bs==2){u.aim+=clamp(df,-.42*dt,.42*dt);u.ba=u.aim;
    for(const b of beams(u)){const a=u.ba+b,L=beamLen(u,a),c=Math.cos(a),s=Math.sin(a);for(const o of S.units)if(o.team!==u.team&&o.hp>0){const x=o.x-u.x,y=o.y-u.y,l=x*c+y*s;if(l>0&&l<L+15&&Math.abs(x*s-y*c)<36){o.zap=(o.zap||0)+dt;if(o.zap>.16){o.zap=0;hurt(o,300*(o.human?.8:1),u)}}}}
    if((u.bt-=dt)<=0){u.bs=0;u.bcd=mad?2.6:4}return}
  u.aim+=clamp(df,-4*dt,4*dt);
  if(u.bcd<=0&&fd<700){u.bs=1;u.bt=.85;return}
  if(u.vcd<=0&&fd<620){u.vcd=mad?.95:1.35;volley(u,to);u.fs++;u.fa=to;if(near(u))sfx('shot2')}
  const mid=Math.hypot(u.x-W/2,u.y-W/2);if(mid>470){u.mx=(W/2-u.x)/mid;u.my=(W/2-u.y)/mid}else if(fd>170){u.mx=Math.cos(to);u.my=Math.sin(to)}}
function revive(u){
  if(S.home){const q=S.home[u.team=='A'?0:1],[x,y]=q[Math.random()*q.length|0];u.x=x*T+32;u.y=y*T+32;u.hp=u.max;u.ammo=3;u.hurt=9;u.pu[2]=2;pop(u.x,u.y,'#fff6c4',12);return}let b=null,bd=0;for(let i=0;i<30;i++){const x=1+Math.random()*(N-2)|0,y=1+Math.random()*(N-2)|0;if(S.m[y][x])continue;const p={x:x*T+32,y:y*T+32},d=dist(p,S.boss);if(d>420&&(!b||Math.abs(d-560)<bd)){b=p;bd=Math.abs(d-560)}}
  if(b){u.x=b.x;u.y=b.y}u.hp=u.max;u.ammo=3;u.hurt=9;pop(u.x,u.y,'#fff6c4',12)}

/* ---------- Gegner denken ---------- */
function route(u,gx,gy){
  const D=new Int16Array(N*N).fill(-1),sx=u.x/T|0,sy=u.y/T|0;gx=clamp(gx/T|0,0,N-1);gy=clamp(gy/T|0,0,N-1);
  const q=[gy*N+gx];D[q[0]]=0;
  for(let i=0;i<q.length;i++){const c=q[i],x=c%N,y=c/N|0;if(x==sx&&y==sy)break;
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=N||Y>=N||D[Y*N+X]>=0||solid(S.m[Y][X]))continue;D[Y*N+X]=D[c]+1;q.push(Y*N+X)}}
  let best=1e9,to=null;
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=sx+a,Y=sy+b;if(X<0||Y<0||X>=N||Y>=N)continue;const d=D[Y*N+X];if(d>=0&&d<best){best=d;to=[X*T+32,Y*T+32]}}
  return to}
function brain(u,dt){
  u.think-=dt;
  if(u.think<=0){
    u.think=rnd(.22,.42);if(Math.random()<.2)u.strafe*=-1;
    let foe=null,fd=600;for(const o of S.units)if(o.team!==u.team&&o.hp>0&&sees(u,o)){const d=dist(u,o);if(d<fd){fd=d;foe=o}}
    const c={x:W/2,y:W/2};let goal=null,free=null;
    const drop=[...S.drops,...S.items].filter(d=>dist(d,u)<380).sort((a,b)=>dist(a,u)-dist(b,u))[0];
    const crate=[...S.crates].sort((a,b)=>dist(a,u)-dist(b,u))[0];
    if(dist(u,c)>(S.mode=='hill'?120+u.seed*5:S.R-70))goal=c;
    else if(foe&&u.hp<u.max*.32){const a=Math.atan2(u.y-foe.y,u.x-foe.x);free=[Math.cos(a+.4*u.strafe),Math.sin(a+.4*u.strafe)]}
    else if(drop)goal=drop;
    else if(foe){const a=Math.atan2(foe.y-u.y,foe.x-u.x),R=u.k.range*.75;
      if(fd>R||!clearLine(u,foe))goal=foe;else{const b=a+(fd<R*.55&&u.kind=='skora'?2.4:1.45)*u.strafe;free=[Math.cos(b),Math.sin(b)]}}
    else if(crate&&dist(crate,c)<S.R)goal=dist(crate,u)<u.k.range*.7&&clearLine(u,{x:crate.x+(u.x-crate.x)*.3,y:crate.y+(u.y-crate.y)*.3})?null:crate;
    else goal={x:W/2+Math.cos(u.strafe+S.t/7)*130,y:W/2+Math.sin(u.strafe+S.t/7)*130};
    u.mx=u.my=0;
    if(free)[u.mx,u.my]=free;
    else if(goal){const w=route(u,goal.x,goal.y);if(w){const d=Math.hypot(w[0]-u.x,w[1]-u.y)||1;u.mx=(w[0]-u.x)/d;u.my=(w[1]-u.y)/d}}
    if(S.t>1.2){
      if(foe&&fd<u.k.range*.95&&clearLine(u,foe)){
        const l=fd/u.k.v*.7,a=Math.atan2(foe.y+foe.vy*l-u.y,foe.x+foe.vx*l-u.x)+rnd(-.17,.17);
        if(u.sup>=1&&u.kind!='aroua'&&fd<(u.kind=='skora'?380:300))superMove(u,a);else if(Math.random()<.62)fire(u,a)}
      if(u.kind=='aroua'&&u.sup>=1&&u.hp<u.max*.55)superMove(u,u.aim);
      else if(!foe&&crate&&dist(crate,u)<u.k.range*.75)fire(u,Math.atan2(crate.y-u.y,crate.x-u.x))}
  }}

/* ---------- Ablauf ---------- */
function step(dt){
  const was=S.t;S.t+=dt;
  if(!S.demo&&was<0){const n=Math.ceil(-S.t);$('big').textContent=S.t<0?n:'Los!';if(Math.ceil(-was)!=n)sfx('beep');if(S.t<0)return}
  if(!S.demo&&S.t>.7&&$('big').textContent)$('big').textContent='';
  if(S.msgT>0&&(S.msgT-=dt)<=0)$('msg').textContent='';
  if(S.mode=='boss'){S.R=W*2;if(was<0&&S.t>=0)say('Besiegt Mr. Goon, bevor die Zeit um ist!');if(S.net!='guest'&&!S.demo&&S.t>=BOSSTIME)bossEnd(false)}
  else if(S.home){if(was<0&&S.t>=0)say(MODES[S.mode][1].split('. ')[1])}
  else if(was<18&&S.t>=18)say('Der Sandsturm kommt! Ab in die Mitte');
  if(S.home)S.R=W*2;else if(S.mode=='br')S.R=S.t<15?W*.76:Math.max(0,W*.7-(W*.7-150)*clamp((S.t-15)/125,0,1)-Math.max(0,S.t-155)*8);
  else if(S.mode!='boss')S.R=S.t<18?W*.76:W*.7-(W*.7-150)*clamp((S.t-18)/(S.mode=='duel'?55:85),0,1);
  if(S.t>120&&S.mode!='br'&&!back(S.mode))S.R=Math.max(0,150-(S.t-120)*8);
  if(S.net=='guest')guestStep(dt);else simulate(dt);
  flight(dt);netTick(dt);
  if(S.over&&(S.over-=dt)<=0){if(S.demo)start({demo:true});else finish()}
}
function timers(u,dt){for(let i=0;i<4;i++)if(u.pu[i]>0)u.pu[i]-=dt;u.cd-=dt;u.seen-=dt;u.hit-=dt;u.hurt+=dt;u.spin-=dt;if(S.net=='guest'&&u.dash>0)u.dash-=dt}
function gait(u,ox,oy,dt){u.vx=(u.x-ox)/dt;u.vy=(u.y-oy)/dt;const mv=Math.hypot(u.vx,u.vy);if(mv<14){if((u.still=(u.still||0)+dt)>.08)u.walk=0}else{u.still=0;u.walk+=mv*dt/20}
  if(mv>20&&u.seen<=0&&(u.me||S.net!='guest'))u.aim=Math.atan2(u.vy,u.vx);let d=(u.aim-u.va)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;u.va+=d*(1-Math.exp(-dt*16))}
function grab(u,k){const[n,s]=PUP[k];if(s)u.pu[k]=s;else u.hp=Math.min(u.max,u.hp+u.max*.6);if(u.me){sfx('win');say(`Power-Up: ${n}!`)}pop(u.x,u.y,['#36c8ff','#ff4a3d','#8f7bff','#ffd23e','#ff6fa8'][k],14)}
function items(){
  if(S.t>S.nextItem&&!S.over){S.nextItem=S.t+(S.mode=='br'?2.5:7);if(S.items.length<(S.mode=='br'?14:5))for(let i=0;i<30;i++){const x=1+Math.random()*(N-2)|0,y=1+Math.random()*(N-2)|0,p={k:Math.random()*5|0,x:x*T+32,y:y*T+32};if(S.m[y][x]||Math.hypot(p.x-W/2,p.y-W/2)>S.R-60)continue;S.items.push(p);break}}
  for(let i=S.items.length;i--;)for(const u of S.units)if(u.hp>0&&!u.k.boss&&dist(u,S.items[i])<50){const k=S.items[i].k;S.items.splice(i,1);grab(u,k);break}}
function simulate(dt){
  items();if(S.home)teamRules(dt);
  S.tick+=dt;const burn=S.tick>.5;if(burn)S.tick=0;
  for(const u of S.units){
    if(u.hp<=0){if(back(S.mode)&&!u.k.boss&&!S.over&&(u.re-=dt)<=0)revive(u);continue}
    const ox=u.x,oy=u.y;
    if(u.me)control(u);else if(u.peer)remote(u);else if(u.k.boss)bossBrain(u,dt);else brain(u,dt);
    timers(u,dt);if(can(u,'ammo'))u.ammo=3;if(can(u,'sup'))u.sup=1;
    u.ammo=Math.min(3,u.ammo+dt/u.k.load*(u.pu[3]>0?3:1));
    if(u.kind=='mg'&&(u.pcd-=dt)<=0&&S.t>0&&S.units.some(o=>o.team!==u.team&&o.hp>0&&dist(o,u)<100+(o.k.size||0))){u.pcd=4;u.ps++;shove(u,150,150)}
    if(u.hurt>3&&!u.k.boss)u.hp=Math.min(u.max,u.hp+u.max*.16*dt);
    if(u.dash>0){
      u.dash-=dt;const n=3;for(let i=0;i<n;i++){u.x+=u.dx*dt/n;u.y+=u.dy*dt/n;push(u)}
      S.fx.push({x:u.x,y:u.y,h:.15,vh:.6,vx:0,vy:0,c:'#ffe7b5',r:15,l:.3})
    }else{const v=u.k.speed*(u.spin>0?1.35:1)*(can(u,'run')?1.4:1)*(u.pu[0]>0?1.45:1);u.x+=(u.mx*v+u.kx)*dt;u.y+=(u.my*v+u.ky)*dt;const q=Math.exp(-dt*5.5);u.kx*=q;u.ky*=q;if(!u.k.boss)push(u)}
    if(u.dash>0||u.spin>0)for(const o of S.units)if(o.team!==u.team&&o.hp>0&&!u.ids.has(o)&&dist(u,o)<38+(o.k.size||24)){
      u.ids.add(o);const a=Math.atan2(o.y-u.y,o.x-u.x);hurt(o,1250*pw(u)*(u.human||S.demo?1:.68),u);if(!o.k.boss)for(let i=0;i<6;i++){o.x+=Math.cos(a)*12;o.y+=Math.sin(a)*12;push(o)}
      if(u.spin>0)setTimeout(()=>u.ids.delete(o),600)}
    gait(u,ox,oy,dt);
    if(!u.k.boss)for(const o of S.units)if(o!=u&&!o.k.boss&&o.hp>0){const d=dist(u,o);if(d<42&&d>.1){const p=(42-d)/2;u.x+=(u.x-o.x)/d*p;u.y+=(u.y-o.y)/d*p;push(u)}}
    if(burn&&dist(u,{x:W/2,y:W/2})>S.R)hurt(u,430+S.t*3,null);
    for(let i=S.drops.length;i--;){const d=S.drops[i];if(d.t>.25&&dist(d,u)<46&&u.hp>0&&!u.k.boss){S.drops.splice(i,1);u.pow+=d.n;u.max+=350*d.n;u.hp=Math.min(u.max,u.hp+800*d.n);pop(d.x,d.y,'#ffd23e',8);if(u.me)sfx('get')}}
  }
}
function flight(dt){
  const fake=S.net=='guest';
  for(const d of S.drops)d.t+=dt;
  S.waves=S.waves.filter(w=>(w.t+=dt)<.55);
  for(const c of S.crates)c.hit-=dt;
  S.shots=S.shots.filter(b=>{
    const n=Math.ceil(b.by.k.v*dt/14);
    for(let i=0;i<n;i++){
      b.x+=b.vx*dt/n;b.y+=b.vy*dt/n;
      const t=tile(b.x,b.y);
      if(stops(t)){if(t=='x'){const c=S.crates.find(c=>c.cx==(b.x/T|0)&&c.cy==(b.y/T|0));if(c){if(fake)c.hit=.12;else hurtCrate(c,b.dmg)}}pop(b.x,b.y,b.c,3);return false}
      for(const o of S.units)if(o.team!==b.by.team&&o.hp>0&&!b.done.has(o)&&Math.hypot(o.x-b.x,o.y-b.y)<(o.k.size||24)+b.r){b.done.add(o);if(!fake)hurt(o,b.dmg,b.by);else if(b.by.me)sfx('hit');pop(b.x,b.y,b.c,4);if(!b.pierce)return false}
    }
    b.left-=b.by.k.v*dt;return b.left>0});
  S.fx=S.fx.filter(f=>{f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.94;f.vy*=.94;f.h+=f.vh*dt;if(f.txt)f.h+=dt*1.1;else f.vh-=9*dt;return(f.l-=dt)>0});
}

/* ---------- Eingabe ---------- */
let VW=0,VH=0,_z=0;const keys={},P=new Map(),mouse={x:0,y:0,on:false};
const supBtn=()=>({x:VW-70,y:VH-215,r:40}),atkBtn=()=>({x:VW-95,y:VH-105,r:58}),movBtn=()=>({x:95,y:VH-105,r:58});
const playing=()=>S.me&&!S.demo&&S.me.hp>0&&!S.over;
function autoAim(u){let b=null,bd=u.k.range+90;for(const o of S.units)if(o.team!==u.team&&o.hp>0&&sees(u,o)){const d=dist(u,o);if(d<bd){bd=d;b=o}}
  if(!b)for(const c of S.crates){const d=dist(u,c);if(d<bd){bd=d;b=c}}
  return b?Math.atan2(b.y-u.y,b.x-u.x):u.aim}
function control(u){
  let x=0,y=0;
  if(keys.KeyW||keys.ArrowUp)y--;if(keys.KeyS||keys.ArrowDown)y++;if(keys.KeyA||keys.ArrowLeft)x--;if(keys.KeyD||keys.ArrowRight)x++;
  for(const p of P.values())if(p.role=='move'){x=(p.x-p.ox)/50;y=(p.y-p.oy)/50}
  const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}if(d<.15)x=y=0;u.mx=x;u.my=y}
cv.addEventListener('pointerdown',e=>{
  e.preventDefault();audio();if(!$('box').hidden){tapBox();return}if(!$('menu').hidden){spinFrom=e.clientX;return}if(!S.me||S.demo)return;
  if(e.pointerType=='mouse'){mouse.x=e.clientX;mouse.y=e.clientY;mouse.on=true;if(playing()&&S.t>0)(e.button==2?superMove:fire)(S.me,mouseAngle());return}
  mouse.on=false;try{cv.setPointerCapture(e.pointerId)}catch(_){}
  const x=e.clientX,y=e.clientY,b=supBtn();
  const role=x<VW*.45?'move':Math.hypot(x-b.x,y-b.y)<b.r+12&&S.me.sup>=1?'super':'fire';
  P.set(e.pointerId,{role,ox:x,oy:y,x,y})});
let spinFrom=null;addEventListener('pointerup',()=>spinFrom=null);
cv.addEventListener('pointermove',e=>{if(spinFrom!=null){turn+=(e.clientX-spinFrom)*.012;spinFrom=e.clientX}if(e.pointerType=='mouse'){mouse.x=e.clientX;mouse.y=e.clientY;if(!touch)mouse.on=true}
  const p=P.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;
  if(p.role=='move'){const d=Math.hypot(p.x-p.ox,p.y-p.oy);if(d>60){p.ox=p.x-(p.x-p.ox)/d*60;p.oy=p.y-(p.y-p.oy)/d*60}}});
const up=ok=>e=>{const p=P.get(e.pointerId);if(!p)return;P.delete(e.pointerId);if(!ok||p.role=='move'||!playing()||S.t<0)return;
  const d=Math.hypot(p.x-p.ox,p.y-p.oy),a=d>16?Math.atan2(p.y-p.oy,p.x-p.ox):autoAim(S.me);(p.role=='super'?superMove:fire)(S.me,a)};
cv.addEventListener('pointerup',up(true));cv.addEventListener('pointercancel',up(false));
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(!playing())return;if(/^(Arrow|Space)/.test(e.code))e.preventDefault();keys[e.code]=true;
  if(e.repeat||S.t<0)return;const a=mouse.on?mouseAngle():autoAim(S.me);if(e.code=='Space')fire(S.me,a);if(e.code=='KeyE'||e.code=='KeyQ')superMove(S.me,a)});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;P.clear()});

/* ---------- Ton ---------- */
let AC;
function audio(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}if(AC&&AC.state=='suspended')AC.resume().catch(()=>{})}
const SND={beam:['sawtooth',900,240,1.1,.05],shot2:['square',300,120,.07,.018],shot:['square',420,150,.09,.05],hit:['triangle',700,420,.07,.09],ouch:['sawtooth',190,90,.12,.08],ko:['square',500,60,.4,.08],crate:['triangle',240,70,.2,.12],get:['sine',520,1040,.18,.12],super:['sawtooth',160,900,.4,.08],beep:['sine',600,600,.12,.12],win:['triangle',440,1320,.7,.14],lose:['triangle',330,110,.7,.12]};
function sfx(n){if(mute||!AC||S.demo)return;const[t,a,b,l,v]=SND[n],o=AC.createOscillator(),q=AC.createGain(),c=AC.currentTime;o.type=t;o.frequency.setValueAtTime(a,c);o.frequency.exponentialRampToValueAtTime(b,c+l);q.gain.setValueAtTime(v,c);q.gain.exponentialRampToValueAtTime(.001,c+l);o.connect(q).connect(AC.destination);o.start();o.stop(c+l)}

/* ---------- Zeichnen (3D-Welt darunter, Schrift und Knöpfe darüber) ---------- */
let VP3=null,view=[0,0,1,1],EYE=[0,0,0],FWD,RGT,UPV,FOV=.78,Qs=2,slow=0;
const E=GL3,A3=E&&E.at,I3=E&&E.I,put=E&&E.put;
/* Weltpunkt (Pixel-Logik) → Bildschirm */
function scr(x,y,h=0){const m=VP3,X=x/T,Z=y/T,w=m[3]*X+m[7]*h+m[11]*Z+m[15];return[view[0]+((m[0]*X+m[4]*h+m[8]*Z+m[12])/w*.5+.5)*view[2],view[1]+(.5-(m[1]*X+m[5]*h+m[9]*Z+m[13])/w*.5)*view[3]]}
function mouseAngle(){const nx=((mouse.x-view[0])/view[2]*2-1)*Math.tan(FOV/2)*view[2]/view[3],ny=(1-(mouse.y-view[1])/view[3]*2)*Math.tan(FOV/2),d=[0,1,2].map(i=>FWD[i]+RGT[i]*nx+UPV[i]*ny),k=(.4-EYE[1])/d[1];return Math.atan2((EYE[2]+d[2]*k)*T-S.me.y,(EYE[0]+d[0]*k)*T-S.me.x)}
function setCam(eye,to){EYE=eye;FWD=E.nrm([to[0]-eye[0],to[1]-eye[1],to[2]-eye[2]]);RGT=E.nrm(E.cross(FWD,[0,1,0]));UPV=E.cross(RGT,FWD)}
const txt=(t,x,y,size,col,w=900,edge=size*.32)=>{g.font=`${w} ${size}px system-ui,sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=edge;g.strokeStyle=INK;g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y)};
const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const pose=(u,t)=>({t,walk:u.walk,move:u.walk>0&&u.dash<=0,spin:u.spin>0,flash:u.hit>0,kick:clamp(u.cd/.32,0,1),seed:u.seed});
const yaw=a=>Math.PI/2-a;
const shotCol=(b,t)=>b.gal?['#7df9ff','#ff6bd6','#ffd23e','#a98bff'][Math.floor(t*14+b.x/40)&3]:b.c;

function drawWorld(menu){
  const t=performance.now()/1000,u=S.me,side=VH<=520;
  let f=u;if(u&&u.hp<=0&&!back(S.mode))f=S.units.find(o=>o.hp>0&&o.human&&o.team==u.team)||(S.spy&&S.spy.hp>0?S.spy:S.units.find(o=>o.hp>0))||u;
  const tx=f&&!menu?f.x:W/2+Math.cos(t/9)*260,ty=f&&!menu?f.y:W/2+Math.sin(t/9)*260,ease=1-Math.pow(.0008,FD);
  cam.x+=(tx-cam.x)*ease;cam.y+=(ty-cam.y)*ease;
  view=menu?(side?[0,0,VW*.5,VH]:[0,0,VW,Math.max(120,$('end').getBoundingClientRect().top+28)]):[0,0,VW,VH];
  const asp=view[2]/view[3],D=clamp(Math.max(12.5,7.5/(2*Math.tan(FOV/2)*asp)),12.5,21);
  let jx=0,jz=0;if(shake>.3){jx=rnd(-shake,shake)/90;jz=rnd(-shake,shake)/90;shake*=Math.pow(.02,FD)}
  const X=clamp(cam.x/T,3,N-3)+jx,Z=clamp(cam.y/T,3,N-2)+jz,pit=1.0;
  setCam([X,Math.sin(pit)*D,Z+Math.cos(pit)*D],[X,0,Z]);
  /* Dinge in der Arena */
  const inB=u&&u.hp>0&&bush(u),seen=o=>N<30||Math.abs(o.x/T-X)<D*.44*asp*1.45+3&&Math.abs(o.y/T-Z)<D*.8+3,air=S.mode=='br'&&S.t<0?(-S.t/3)**1.4*7:0;
  for(const c of S.crates)if(seen(c))MODEL.crate(A3(I3,c.x/T,0,c.y/T),c.hit>0);
  for(const d of S.drops)MODEL.date(A3(I3,d.x/T,0,d.y/T),t+d.x);
  const vis=S.units.filter(o=>o.hp>0&&seen(o)&&(!u||o==u||u.hp<=0||sees(u,o)));
  for(const o of vis)if(o.k.boss){const s=1.85,M=A3(I3,o.x/T,.12,o.y/T,s,s,s,yaw(o.va));MODEL.goon(M,{t,charge:o.bs?1:0,flash:o.hit>.05,rage:enraged(o)});put('tor',A3(I3,o.x/T,.04,o.y/T,.95,.95,.3,0,Math.PI/2),'#5dff6a',4);
    if(o.bs==2)for(const q of beams(o)){const a=o.ba+q,L=beamLen(o,a)/T,w=.2+Math.sin(t*40)*.03,x=o.x/T+Math.cos(a)*L/2,y=o.y/T+Math.sin(a)*L/2;for(const[r,c]of[[w*1.7,'#25c93d'],[w,'#c9ffce']])put('cyl',A3(I3,x,.62+(r==w?.12:0),y,r,L,r,yaw(a),Math.PI/2),c,4);put('sph',A3(I3,o.x/T+Math.cos(a)*L,.6,o.y/T+Math.sin(a)*L,.3+Math.sin(t*33)*.07),'#7dff8a',4)}}
  for(const o of S.items)MODEL.item(A3(I3,o.x/T,0,o.y/T),o.k,t+o.x);
  for(const w of S.waves){const r=.5+w.t/.55*3.1;for(const h of[.1,.35])put('tor',A3(I3,w.x/T,h,w.y/T,r-h,r-h,.5*(1-w.t/.6),0,Math.PI/2),w.c?(h>.2?'#ffe0f6':'#ff8fd8'):h>.2?'#c9ffce':'#43d65a',4)}
  for(const o of vis){if(o.k.boss)continue;const s=1.22*(1+Math.min(o.pow,6)*.025),M=A3(I3,o.x/T,o.dash>0?.18:air,o.y/T,s,s,s,yaw(o.va));
    MODEL.hero(o.kind,o.skin,M,pose(o,t));if(o.own)MODEL.owner(A3(I3,o.x/T,0,o.y/T),t);
    if(air>.05)MODEL.chute(M,o==u?'#4fd07a':['#ff3d6e','#43b7ff','#ffb52e','#a45be0'][Math.floor(o.seed)&3]);
    o.pu.forEach((s,i)=>{if(s>0)MODEL.aura(M,i,t,i)});
    if(u&&!o.own)put('tor',A3(I3,o.x/T,.04,o.y/T,.5,.5,.3,0,Math.PI/2),o==u?'#4fe07a':o.team==u.team?'#43b7ff':'#ff3d6e',4)}
  for(const b of S.shots){if(!seen(b))continue;if(b.ray){for(const[r,c,h]of[[.24,'#25c93d',.5],[.13,'#d6ffda',.58]])put('cyl',A3(I3,b.x/T-Math.cos(b.a)*.7,h,b.y/T-Math.sin(b.a)*.7,r,1.7,r,yaw(b.a),Math.PI/2),c,4);continue}
    const r=b.r/T*1.15,c=shotCol(b,t),dx=Math.cos(b.a),dz=Math.sin(b.a);put('sph',A3(I3,b.x/T,.5,b.y/T,r,r,r*1.5,yaw(b.a)),c,4);put('sph',A3(I3,b.x/T-dx*r*1.5,.5,b.y/T-dz*r*1.5,r*.7,r*.7,r*1.6,yaw(b.a)),c,4);put('sph',A3(I3,b.x/T-dx*r*3,.5,b.y/T-dz*r*3,r*.4,r*.4,r*1.5,yaw(b.a)),'#ffffff',4)}
  for(const p of S.fx)if(!p.txt){const r=p.r/T*clamp(p.l*4,0,1);put('sph',A3(I3,p.x/T,Math.max(.05,p.h),p.y/T,r),p.c,p.glow?4:0,.2)}
  /* Staub im Sturm */
  if(S.mode=='hill'){const h=holder(),m=u?u.team=='A'?0:1:0,c=h<0?'#ffffff':h==m?'#43b7ff':'#ff3d6e',r=ZONE/T;put('tor',A3(I3,13,.05,13,r,r,.5,0,Math.PI/2),c,4);put('tor',A3(I3,13,.05,13,r-.35,r-.35,.2,0,Math.PI/2),c,4);for(let i=0;i<8;i++){const a=i*Math.PI/4+t*.4;put('cone',A3(I3,13+Math.cos(a)*r,.1,13+Math.sin(a)*r,.24,.6+Math.sin(t*3+i)*.12,.24),c,4)}}
  if(!calm&&S.t>18&&!back(S.mode))for(let i=0;i<40;i++){const a=i*2.4+t*(.35+i%5*.05),q=S.R/T+.2+(i*.618%1)*3;put('sph',A3(I3,N/2+Math.cos(a)*q,.3+(i*.37%1)*1.5,N/2+Math.sin(a)*q,.07+.05*(i%3)),'#ffc98a',4)}
  const h=D*(asp<1?.62:.82);
  VP3=E.render({size:N,set:N>26?'big':'map',view:px(view),cam:{eye:EYE,to:[X,0,Z],fov:FOV},mid:[X,Z-1],cull:[X,Z-1.5,D*.44*asp*1.45+4.5,D*.8+5],half:h,R:S.R/T,pl:u?[u.x/T,u.y/T,inB?1:0,0]:[0,0,0,0],sh:1,t});
  /* Ziele, Zahlen, Balken */
  if(u&&playing()&&!menu){for(const p of P.values())if(p.role!='move'&&Math.hypot(p.x-p.ox,p.y-p.oy)>16)aimShow(u,Math.atan2(p.y-p.oy,p.x-p.ox),p.role=='super');
    if(mouse.on&&!P.size&&!touch)aimShow(u,mouseAngle(),false)}
  for(const o of vis)if(!o.k.boss)bar(o,u);else if(o.bs==1)for(const q of beams(o)){const a=o.ba+q,L=beamLen(o,a),c=Math.cos(a),s=Math.sin(a);g.beginPath();for(const[l,n]of[[40,-20],[L,-20],[L,20],[40,20]])g.lineTo(...scr(o.x+c*l-s*n,o.y+s*l+c*n,.05));g.closePath();g.fillStyle=`rgba(93,255,106,${.28+.18*Math.sin(t*22)})`;g.fill()}
  if(S.boss&&!menu)bossBar(S.boss);if(S.home&&u&&!menu)scoreBar(u);if(S.mode=='br'&&u&&!menu)miniMap(u);
  for(const p of S.fx)if(p.txt){const q=scr(p.x,p.y,1.5+p.h);g.globalAlpha=clamp(p.l*4,0,1);txt(p.txt,q[0],q[1],20,p.c);g.globalAlpha=1}
  if(u&&!menu)hud(u)}
const px=v=>{const d=E.cv.width/VW;return[v[0]*d,(VH-v[1]-v[3])*d,v[2]*d,v[3]*d].map(Math.round)};
function aimShow(u,a,sup){const k=u.k;let R=k.range,w=k.n>1?k.spread/2+.05:0;if(sup){if(u.kind=='fenno'){R=360;w=0}else{R=u.kind=='tuga'?80:430;w=Math.PI}}
  const p=[];if(w){if(w<3)p.push([u.x,u.y]);for(let i=0;i<=28;i++){const b=a-w+i/28*2*w;p.push([u.x+Math.cos(b)*R,u.y+Math.sin(b)*R])}}
  else{const c=Math.cos(a),s=Math.sin(a);for(const[l,o]of[[24,-13],[R,-13],[R+16,0],[R,13],[24,13]])p.push([u.x+c*l-s*o,u.y+s*l+c*o])}
  g.beginPath();for(const[x,y]of p)g.lineTo(...scr(x,y,.04));g.closePath();g.fillStyle=sup?'#ffd23e55':'#ffffff4d';g.fill();g.lineWidth=2.5;g.strokeStyle=sup?'#ffe98a':'#ffffffb0';g.stroke()}
function bar(o,u){const mine=o==u,w=62,h=o.own?2.55:1.75,q=scr(o.x,o.y,h),x=q[0]-w/2,y=q[1];
  g.fillStyle=INK;g.beginPath();g.roundRect(x-3,y-3,w+6,mine?21:14,6);g.fill();
  g.fillStyle=mine?'#4fe07a':u&&o.team==u.team?'#43b7ff':'#ff3d6e';g.beginPath();g.roundRect(x,y,Math.max(2,w*o.hp/o.max),8,3);g.fill();
  if(mine)for(let i=0;i<3;i++){g.fillStyle='#7a4a6a';g.fillRect(x+i*21,y+11,20,5);g.fillStyle='#ffb52e';g.fillRect(x+i*21,y+11,20*clamp(o.ammo-i,0,1),5)}
  txt(o.name+(o.pow?'  +'+o.pow:''),q[0],y-8,14,'#fff',700,4);
  if(o.own)txt('BESITZER',q[0],y-26,17,'#ffd23e',900,6)}
function miniMap(u){const s=VH<=520?84:104,x=VW-s-10,y=VH<=520?10:62,k=s/W;g.save();g.beginPath();g.roundRect(x,y,s,s,12);g.fillStyle='#8a3f2fcc';g.fill();g.clip();
  g.fillStyle='#f4bd6c';g.beginPath();g.arc(x+s/2,y+s/2,S.R*k,0,TAU);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();
  for(const i of S.items){g.fillStyle='#fff';g.fillRect(x+i.x*k-2,y+i.y*k-2,4,4)}
  disc(x+u.x*k,y+u.y*k,5.5,INK);disc(x+u.x*k,y+u.y*k,3.8,'#4fe07a');g.restore();g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.roundRect(x,y,s,s,12);g.stroke()}
function scoreBar(u){const m=u.team=='A'?0:1,w=Math.min(VW-28,460),x=(VW-w)/2,y=VH<=520?34:92,G=GOAL[S.mode],s=Math.max(0,Math.ceil(BOSSTIME-Math.max(0,S.t))),h=w/2-3;
  g.fillStyle=INK;g.beginPath();g.roundRect(x-4,y-4,w+8,30,10);g.fill();
  for(const[i,c]of[[0,'#43b7ff'],[1,'#ff3d6e']]){const v=Math.floor(S.score[i?1-m:m]),l=Math.max(0,h*clamp(v/G,0,1));g.fillStyle=c;g.beginPath();if(l)g.roundRect(i?x+w-l:x,y,l,22,6);g.fill();txt(i?`${v} Gegner`:`Ihr ${v}`,i?x+w*.75:x+w*.25,y+17,15,'#fff',900,4)}
  txt(s?`${s/60|0}:${String(s%60).padStart(2,'0')}`:'Nächster Punkt siegt',VW/2,y-10,16,'#fff',900,5)}
function bossBar(b){const w=Math.min(VW-28,460),x=(VW-w)/2,y=VH<=520?34:92,s=Math.max(0,Math.ceil(BOSSTIME-Math.max(0,S.t)));
  g.fillStyle=INK;g.beginPath();g.roundRect(x-4,y-4,w+8,24,9);g.fill();g.fillStyle=enraged(b)?'#ff4a3d':'#43d65a';g.beginPath();g.roundRect(x,y,Math.max(3,w*b.hp/b.max),16,5);g.fill();
  txt(`Mr. Goon · noch ${s/60|0}:${String(s%60).padStart(2,'0')}`,VW/2,y-10,16,'#fff',900,5)}
function hud(u){
  let py=VH<=520?92:150;u.pu.forEach((s,i)=>{if(s>0&&u.hp>0){g.font='900 15px system-ui,sans-serif';g.textAlign='left';const w=130;g.fillStyle=INK;g.beginPath();g.roundRect(10,py,w,28,10);g.fill();g.fillStyle=['#36c8ff','#ff4a3d','#8f7bff','#ffd23e'][i]+'99';g.beginPath();g.roundRect(13,py+3,(w-6)*clamp(s/PUP[i][1],0,1),22,8);g.fill();g.fillStyle='#fff';g.fillText(PUP[i][0],20,py+19);py+=33}});
  if(u.hp<=0&&back(S.mode)){txt('Gleich bist du wieder da',VW/2,VH*.45,22,'#fff');return}
  if(u.hp<=0){$('stat').textContent=`Noch ${alive().length}`;return}
  if(!mouse.on){for(const[b,r,c]of[[movBtn(),'move','#ffffff'],[atkBtn(),'fire','#ff3d6e']]){
    const p=[...P.values()].find(p=>p.role==r),x=p?p.ox:b.x,y=p?p.oy:b.y;g.globalAlpha=.4;disc(x,y,b.r,INK);g.globalAlpha=.92;
    let dx=p?p.x-x:0,dy=p?p.y-y:0;const l=Math.hypot(dx,dy);if(l>46){dx*=46/l;dy*=46/l}disc(x+dx,y+dy,27,c)}g.globalAlpha=1}
  const b=supBtn(),p=[...P.values()].find(p=>p.role=='super'),on=u.sup>=1;
  let dx=p?p.x-p.ox:0,dy=p?p.y-p.oy:0;const l=Math.hypot(dx,dy);if(l>40){dx*=40/l;dy*=40/l}
  disc(b.x+dx,b.y+dy,b.r,on?'#ffd23e':'#3b1330cc');g.lineWidth=7;g.strokeStyle='#ffd23e';g.beginPath();g.arc(b.x+dx,b.y+dy,b.r-3,-Math.PI/2,-Math.PI/2+TAU*u.sup);g.stroke();
  if(on){g.lineWidth=4;g.strokeStyle=INK;g.beginPath();g.arc(b.x+dx,b.y+dy,b.r,0,TAU);g.stroke()}
  g.textAlign='center';g.font='900 15px system-ui,sans-serif';g.fillStyle=on?INK:'#fff';g.fillText(on?(mouse.on?'Taste E':'Super'):Math.floor(u.sup*100)+' %',b.x+dx,b.y+dy+5);
  const s=S.mode=='boss'?`Team ${alive().length-(S.boss.hp>0?1:0)}`:S.home?`K.o. ${u.kills}`:`Noch ${alive().length} · K.o. ${u.kills}`;if($('stat').textContent!=s)$('stat').textContent=s}
let FD=.016;
function draw(){g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,VW,VH);E.clear();if(!$('skins').hidden||!$('road').hidden||!$('pass').hidden||!$('friends').hidden||!$('shop').hidden)return;if(inLobby())drawLobby();else drawWorld(!$('end').hidden)}

/* ---------- Lobby und Box ---------- */
let B=null,turn=0,stageLoad=false;const inLobby=()=>['menu','skins','box','room','admin','road','mode','pass','friends','gift','hello','shop'].some(i=>!$(i).hidden);
const locked=()=>SKINS.filter(z=>z.rar!=5&&!z.road&&!z.pass&&!z.odds&&!own.includes(z.id));
function drawLobby(){
  const id=['menu','box','room','admin','mode','gift','hello'].find(i=>!$(i).hidden),el=$(id).getBoundingClientRect(),side=VH<=520,t=performance.now()/1000;
  view=side?[0,0,el.left+28,VH]:[0,0,VW,Math.max(90,el.top+28)];
  const box=id=='box'&&B,open=box&&B.open,k=open?clamp((t-B.at)/.6,0,1):0,e=1-(1-k)**3;
  $('sky').classList.toggle('ray',!!open);if(open)$('sky').style.setProperty('--rc',RCOL[B.z.rar]);
  let list=[{k:sel,z:skinOf(sel,wr(sel)),n:''}];
  if(id=='room'&&NET)list=players().slice(0,6);
  const n=box?1:list.length,asp=view[2]/view[3],F=.5,D=Math.max(box?8.2:5.3,(n>1?n*.98+.5:box?3:1.9)/(2*Math.tan(F/2)*asp)),cy=box?(open?1.15:.75):.86;
  setCam([0,cy+D*.17,D],[0,cy,0]);
  if(box){if(B.shake>0)B.shake-=FD;const j=!calm&&B.shake>0?Math.sin(t*70)*.09*B.shake*3:0;
    MODEL.chest(A3(I3,j,0,open?-.75:0,1.15,1.15+(calm?0:Math.sin(t*3)*.012),1.15,-.25+j,0,j*.5),open?e:B.taps*.06);
    if(open){MODEL.hero(B.z.k,B.z,A3(I3,0,.1+e*.62,.35,.4+e*.75,.4+e*.75,.4+e*.75,(1-e)*9+Math.sin(t)*.5),{t});
      const q=t-B.at;if(q<2.5)for(const f of B.fx)put('box',A3(I3,f.x*q*3,1+f.y*q*4-q*q*2.2,.5+f.z*q,f.r,f.r*.6,f.r*.3,q*6+f.x*9,q*5),f.c)}
    else for(let i=0;i<B.taps*5;i++){const a=i*2.4+t;put('sph',A3(I3,Math.cos(a)*1.1,.9+(t*.8+i*.23)%1,Math.sin(a)*.7,.04),'#fff2a8',4)}}
  else list.forEach((p,i)=>{const x=(i-(n-1)/2)*.98;MODEL.hero(p.k,p.z,A3(I3,x,0,0,1,1,1,n>1?-x*.12:turn+Math.sin(t*.7)*.45),{t:t+i*.7});if(p.own)MODEL.owner(A3(I3,x,0,0),t)});
  VP3=E.render({set:open?null:'stage',view:px(view),cam:{eye:EYE,to:[0,cy,0],fov:F},mid:[0,-1],half:5,sh:1,t});
  if(box)return;
  if(n==1&&(id=='menu'||id=='admin'||id=='mode'||id=='gift'||id=='hello')){const z=list[0].z,q=Math.max(68,view[3]*.15);txt(z.rar?z.name:KIND[sel].name,view[2]/2,q,17,RCOL[z.rar||0],900,6);if(z.rar)txt(`${RAR[z.rar]} · +${pct(z)} %`,view[2]/2,q+17,13,'#fff',700,4)}
  else if(NET)list.forEach((p,i)=>{const q=scr((i-(n-1)/2)*.98*T,0,p.own?2.45:1.6);txt(p.n,q[0],q[1],n>3?12:14,p.own?'#ffd23e':'#fff',900,5);if(p.own)txt('BESITZER',q[0],q[1]-17,n>3?12:15,'#ffd23e',900,5)})}
const TC={};
function thumb(c,k,z,lock){const key=k+(z.id||'')+(lock?'x':'');
  if(!TC[key]){const cv2=TC[key]=document.createElement('canvas');cv2.width=cv2.height=176;if(E.cv.width<176||E.cv.height<176)return delete TC[key];
    E.setTint(lock?'#8a4b20':null);MODEL.hero(k,z,A3(I3,0,0,0,1,1,1,.35),{t:1});E.setTint(null);E.clear();
    E.render({view:[0,0,176,176],cam:{eye:[0,1.15,4.2],to:[0,.82,0],fov:.4},mid:[0,0],half:4,sh:0,t:1});
    cv2.getContext('2d').drawImage(E.cv,0,E.cv.height-176,176,176,0,0,176,176);E.clear()}
  const q=c.getContext('2d');q.clearRect(0,0,176,176);q.drawImage(TC[key],0,0)}
function skinList(){
  $('slist').innerHTML=Object.keys(KIND).map(k=>`<h3>${KIND[k].name}</h3><div class="grid">`+[...(k=='mg'?[]:[{...BASE[k],id:'',k}]),...SKINS.filter(z=>z.k==k)].map(z=>{const has=!z.id||own.includes(z.id)||evOn();return`<button data-k="${k}" data-z="${z.id}" ${has?'':'disabled'} aria-pressed="${(wr(k)||(k=='mg'?'m1':''))==z.id}"><canvas width="176" height="176"></canvas>${z.name}<small>${!has?(z.rar==5?'Besiege Mr. Goon':z.road?'Trophäenweg':z.pass?'Karawane':z.odds?`1 zu ${Math.round(1e-6/z.odds)} Mio.`:'Aus einer Box'):z.rar?`${RAR[z.rar]} +${pct(z)}\u00a0%`:'Von Anfang an'}</small></button>`}).join('')+'</div>').join('');
  for(const b of $('slist').querySelectorAll('button')){const{k,z}=b.dataset;thumb(b.querySelector('canvas'),k,skinOf(k,z),b.disabled);
    b.onclick=()=>{wear[k]=z;sel=k;save();hall();audio();sfx('get');for(const o of $('slist').querySelectorAll(`[data-k=${k}]`))o.setAttribute('aria-pressed',o==b)}}}
function boxUI(){
  const L=locked().length;$('bnext').hidden=true;$('bback').hidden=!B.open;$('bgo').disabled=false;
  if(!B.open){$('bt').textContent='Deine Box';$('bs').textContent=['Drei Mal antippen, dann springt sie auf.','Noch zwei Mal!','Noch ein Mal!'][B.taps];$('bgo').textContent='Antippen'}
  else{$('bt').textContent=B.z.name+'!';$('bs').textContent=`${RAR[B.z.rar]} · ${B.z.k=='mg'?'neuer Kämpfer':'neuer Skin für '+KIND[B.z.k].name} · +${pct(B.z)} % Schaden`;$('bgo').textContent='Anziehen';
    if(L&&(free||dat>=PRICE)){$('bnext').hidden=false;$('bnext').textContent=free?'Nächste Box (gratis)':`Nächste Box (${PRICE} Münzen)`}}
  menuDraw()}
function buyBox(){const L=locked();if(!L.length||!free&&dat<PRICE)return;audio();if(free)free--;else dat-=PRICE;const ul=SKINS.filter(z=>z.odds&&!own.includes(z.id));let q=Math.random(),z=null;for(const u of ul)if(!z&&(q-=u.odds)<0)z=u;z??=L[Math.random()*L.length|0];own.push(z.id);save();B={z,taps:0,shake:0,open:false,fx:[]};show('box');boxUI();sfx('beep')}
function tapBox(){if(!B||B.open)return;audio();B.taps++;B.shake=.35;
  if(B.taps>2){B.open=true;B.at=performance.now()/1000;if(!calm)B.fx=Array.from({length:70},()=>({x:rnd(-.6,.6),y:rnd(.2,1),z:rnd(-.5,1),r:rnd(.05,.12),c:['#ff3d6e','#ffd23e','#fff','#43b7ff'][Math.random()*4|0]}));sfx('win')}else sfx('crate');boxUI()}

/* ---------- Online: Räume. Wer den Raum erstellt, rechnet das Spiel; die anderen schicken nur ihre Eingaben. ---------- */
let RM=null,RMdone=false,NET=null,OWNER=false,nick='',hello=0,ownersSeen=new Set();
try{nick=localStorage.dk_nick||''}catch(e){}
if(!nick)nick='Spieler'+(10+Math.random()*90|0);
const str=(v,n)=>typeof v=='string'?v.replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,n):'',num=(v,a,b)=>typeof v=='number'&&isFinite(v)?clamp(v,a,b):0;
const seat=p=>{const q=p.presence||{},k=KIND[q.k]?q.k:'fenno';return{peer:p.peer,me:p.sameTab,n:str(q.n,12)||'Spieler',k,sid:str(q.z,4),z:skinOf(k,str(q.z,4)),own:q.o===1,w:num(q.w,0,99999)|0,j:num(q.j,0,9e15),h:q.h===1,q}};
const inRoom=()=>NET?NET.r.peers().filter(p=>p.kind=='viewer').map(seat):[];
const host=()=>inRoom().filter(p=>p.h).sort((a,b)=>a.j-b.j)[0];
function players(){const h=host();return inRoom().filter(p=>p.j).sort((a,b)=>(b.peer==h?.peer)-(a.peer==h?.peer)||a.j-b.j)}
function toast(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').hidden=true,4200)}
const face=()=>({w:cups,n:nick,k:sel,z:wr(sel),o:OWNER?1:null});
/* Vorraum: alle, die das Spiel gerade offen haben */
let hw='';function hall(){if(!RM)return;const full=NET&&NET.host,a={n:nick,u:MYID,w:cups,o:OWNER?1:null,c:full?NET.code:null,p:full?players().length:null,b:full&&NET.busy?1:null},f=face(),w=JSON.stringify([a,f,NET?.at]);
  if(w==hw)return;hw=w;RM.presence(a).catch(()=>{});if(NET)NET.r.presence(f).catch(()=>{})}
/* Listen nur neu bauen, wenn sich etwas geändert hat – sonst geht ein Tipper ins Leere */
function fill(id,data,make){const w=JSON.stringify(data);if($(id).dataset.w!==w){$(id).dataset.w=w;$(id).replaceChildren(...data.map(make))}}
function hallSeen(){for(const p of RM.peers())if(p.presence.o===1&&!ownersSeen.has(p.peer)){ownersSeen.add(p.peer);if(!p.sameTab){toast(`Der Besitzer ${str(p.presence.n,12)} ist jetzt online!`);sfx('get')}}inbox();if(!$('room').hidden&&!NET)roomUI()}
(async()=>{
  const c=window.claude;if(!c?.use){RMdone=true;return}
  c.use('user').then(async u=>{OWNER=u?!!await u.isOwner():false;hall();menuDraw()}).catch(()=>{});
  try{RM=await c.use('room')}catch(e){}
  RMdone=true;if(RM){hall();RM.onPeers(hallSeen,()=>{RM=null;if(!$('room').hidden)roomUI()})}if(!$('room').hidden)roomUI()})();
async function enter(code,mk){
  if(!RM||NET||enter.on)return;enter.on=true;$('rmsg').textContent='Verbinde …';
  try{const r=await RM.join('dk-'+code.toLowerCase());
    NET={r,code,host:mk,mode:'ffa',seq:[0,0,0,0,0,0],at:Date.now(),mid:0,ev:0,busy:false,known:new Set()};
    await r.presence({...face(),j:NET.at,h:mk?1:null,md:mk?'ffa':null});
    const N0=NET;r.onPeers(c=>{if(NET==N0)netPeers(c)},()=>{if(NET==N0){leave();toast('Verbindung zum Raum verloren')}});
    if(!mk)setTimeout(()=>{if(NET==N0&&!host()){leave();$('rmsg').textContent='Diesen Raum gibt es gerade nicht. Stimmt der Code?'}},3500);
    hall()
  }catch(e){NET=null;$('rmsg').textContent=e?.code=='not_permitted'||e?.code=='not_granted'?'Du kommst gerade nicht in den Raum. Versuch es gleich nochmal.':'Das hat nicht geklappt. Versuch es gleich nochmal.';enter.on=false;return}
  enter.on=false;roomUI()}
function leave(){const n=NET;NET=null;if(n){n.r.leave().catch(()=>{});hall()}if(S.net){S.net=null;start({demo:true});show('room')}if(!$('room').hidden)roomUI()}
function netPeers(c){
  for(const p of c.joined)if(!p.sameTab&&NET.live){const s=seat(p);if(!s.own)toast(`${s.n} ist dabei`)}
  for(const p of inRoom())if(p.own&&p.j&&!NET.known.has(p.peer)){NET.known.add(p.peer);if(!p.me){toast(`Der Besitzer ${p.n} ist im Raum!`);sfx('win')}}
  NET.live=true;
  if(!NET.host){const h=host();
    if(!h){if(NET.had){leave();toast('Der Gastgeber hat den Raum verlassen')}}
    else{NET.had=true;const m=h.q.m;if(m&&typeof m=='object'&&m.id!==NET.mid&&Array.isArray(m.r)&&m.r.length<=16&&m.r.some(x=>x&&x[0]===myPeer())&&!h.q.g?.o){NET.mid=m.id;fight({net:'guest',mode:okMode(m.md),roster:m.r})}
      if(S.net=='guest'&&h.q.g)takeState(h.q.g)}}
  else if(S.net=='host')for(const u of S.units)if(u.peer&&u!=S.me&&!NET.r.peers().some(p=>p.peer==u.peer)){u.peer=null;say(`${u.name} ist raus, der Computer übernimmt`)}
  if(!NET)return;if(!$('room').hidden)roomUI();if(NET.host)hallSoon()}
const newCode=()=>{const L='BDFGHKLMNPRSTVWZ';return Array.from({length:4},()=>L[Math.random()*L.length|0]).join('')};
let hs=0;const hallSoon=()=>{clearTimeout(hs);hs=setTimeout(hall,300)};
const myPeer=()=>NET?.r.peers().find(p=>p.sameTab)?.peer;
const okMode=m=>['coop','boss','team','hill','br'].includes(m)?m:'ffa';
function hostStart(){
  const id=Date.now(),hum=players().slice(0,6),nm=[...NAMES].sort(()=>Math.random()-.5),ks=BOTS;
  const r=hum.map(p=>[p.peer,p.n,p.k,p.sid,p.own?1:0]);
  while(r.length<(NET.mode=='br'?16:6)){const k=ks[Math.random()*4|0],of=SKINS.filter(z=>z.k==k&&z.rar<4);r.push([0,nm[r.length],k,Math.random()<.55?of[Math.random()*of.length|0].id:'',0])}
  if(NET.mode=='boss'){for(const x of r)if(!x[0])x[3]='h'+(1+ks.indexOf(x[2]));r.push([0,'Mr. Goon','goon','',0])}
  NET.busy=true;NET.ev=0;NET.evs=[];fight({net:'host',mode:NET.mode,roster:r});NET.r.presence({m:{id,md:NET.mode,r},g:null}).catch(()=>{});hall()}
const R1=x=>Math.round(x);
function sendState(end){
  const al=[0,0,0,0];for(const c of S.crates)al[c.i>>4]|=1<<(c.i&15);
  const gs={t:Math.round(S.t*100)/100,c:al,d:S.drops.slice(0,14).map(d=>[R1(d.x),R1(d.y)]),e:NET.evs.slice(-4),
    u:S.units.map(u=>[R1(u.x),R1(u.y),R1(u.aim*100),R1(u.hp),u.max,u.pow,R1(u.ammo*10),R1(u.sup*100),u.fs,R1(u.fa*100),u.ss,R1(u.sa*100),u.spin>0?1:0,u.kills,u.seen>0?1:0].concat([u.bs,R1(u.ba*100),u.ps,u.pu.reduce((a,s,i)=>a|(s>0?1<<i:0),0)])),s:S.score.map(R1),i:S.items.map(o=>[o.k,R1(o.x),R1(o.y)])};
  if(end){gs.o=1;gs.w=S.win?1:0;gs.p=S.units.map(u=>u.place)}
  NET.r.presence({g:gs}).catch(()=>{})}
function takeState(q){
  if(q===NET.last||!Array.isArray(q.u)||q.u.length!=S.units.length)return;NET.last=q;NET.rx=performance.now();
  const t=num(q.t,-5,900);if(Math.abs(t-S.t)>.35)S.t=t;else S.t+=(t-S.t)*.1;
  q.u.forEach((a,i)=>{const u=S.units[i];if(!Array.isArray(a))return;const v=a.map(x=>num(x,-1e7,1e7)),old=u.hp;
    u.tx=clamp(v[0],0,W);u.ty=clamp(v[1],0,W);if(!u.synced){u.x=u.tx;u.y=u.ty;u.synced=true;if(u.me){cam.x=u.x;cam.y=u.y}}
    if(u.k.boss){if(v[15]==2&&u.bs!=2&&near(u))sfx('beam');u.bs=v[15]|0;u.ba=v[16]/100||0;}
    if(v[17]>u.ps&&u.known)u.k.boss?shove(u):shove(u,150,150);u.ps=v[17]|0;u.known=true;
    for(let b=0;b<4;b++){const on=v[18]>>b&1;if(on&&u.pu[b]<=0){u.pu[b]=PUP[b][1];if(u.me){sfx('win');say(`Power-Up: ${PUP[b][0]}!`)}}else if(on)u.pu[b]=Math.max(u.pu[b],.2);else u.pu[b]=0}
    u.max=Math.max(1,v[4]);u.hp=clamp(v[3],0,u.max);
    if(old-u.hp>40&&u.hp>=0){u.hit=.12;hurtFx(u,old-u.hp,u.me)}
    if(old>0&&u.hp<=0){pop(u.x,u.y,u.skin.m,20);pop(u.x,u.y,'#ffffff',8)}
    if(u.me&&v[5]>u.pow)sfx('get');u.pow=v[5];u.kills=v[13];u.seen=v[14]?.3:Math.min(u.seen,0);
    if(!u.me)u.aim=v[2]/100;
    if(!u.me||S.t-(u.shotAt||-9)>.4)u.ammo=v[6]/10;if(!u.me||S.t-(u.supAt||-9)>.5)u.sup=v[7]/100;
    if(u.spin<=0&&v[12])u.spin=.25;else if(v[12])u.spin=Math.max(u.spin,.25);
    if(!u.me&&u.fs!=null&&v[8]!=u.fs&&u.hp>0){u.cd=.32;volley(u,v[9]/100);if(near(u))sfx('shot2')}
    if(!u.me&&u.ss!=null&&v[10]!=u.ss&&u.hp>0)superFx(u,v[11]/100);
    if(!u.me){u.fs=v[8];u.ss=v[10]}});
  const al=Array.isArray(q.c)?q.c:[65535,65535,65535,65535];for(const c of[...S.crates])if(!(num(al[c.i>>4],0,65535)>>(c.i&15)&1)){S.m[c.cy][c.cx]=0;S.crates.splice(S.crates.indexOf(c),1);pop(c.x,c.y,'#b56a2b',14)}
  if(Array.isArray(q.d))S.drops=q.d.slice(0,20).map(d=>({x:num(d?.[0],0,W),y:num(d?.[1],0,W),n:1,t:1}));
  if(Array.isArray(q.s))S.score=[num(q.s[0],0,999),num(q.s[1],0,999)];
  if(Array.isArray(q.i))S.items=q.i.slice(0,8).map(d=>({k:num(d?.[0],0,4)|0,x:num(d?.[1],0,W),y:num(d?.[2],0,W)}));
  if(Array.isArray(q.e))for(const e of q.e)if(Array.isArray(e)&&num(e[0],0,1e6)>NET.ev){NET.ev=e[0];const u=S.units[e[2]];if(u)koMsg(S.units[e[1]]||null,u)}
  if(q.o===1&&!S.done){S.done=true;S.win=q.w===1;S.units.forEach((u,i)=>u.place=num(q.p?.[i],1,16)||16);S.over=.8}}
/* Eingaben verschicken (Gast) bzw. Spielstand (Gastgeber), 20-mal pro Sekunde */
let nt=0,li='';
function netTick(dt){
  if(!NET||!S.net)return;nt+=dt;if(nt<.05)return;nt=0;
  if(S.net=='host'){if(!S.over)sendState(false)}
  else{const u=S.me,i=[R1(u.mx*50)/50,R1(u.my*50)/50,NET.seq[2],R1(NET.seq[3]*100)/100,NET.seq[4],R1(NET.seq[5]*100)/100],s=JSON.stringify(i);if(s!=li){li=s;NET.r.presence({i}).catch(()=>{})}}}
function remote(u){
  const i=NET?.r.peers().find(p=>p.peer==u.peer)?.presence.i;if(!Array.isArray(i)){u.mx=u.my=0;return}
  let x=num(i[0],-1,1),y=num(i[1],-1,1);const d=Math.hypot(x,y);if(d>1){x/=d;y/=d}u.mx=x;u.my=y;
  if(u.if==null){u.if=i[2];u.is=i[4]}if(S.t<0)return;
  if(i[2]!==u.if){u.wait??=S.t+.3;if(fire(u,num(i[3],-99,99))||S.t>u.wait){u.if=i[2];u.wait=null}}
  if(i[4]!==u.is){superMove(u,num(i[5],-99,99));u.is=i[4]}}
function guestStep(dt){
  if(NET&&performance.now()-NET.rx>9000){leave();toast('Der Gastgeber antwortet nicht mehr');return}
  $('msg').textContent=NET&&performance.now()-NET.rx>2500?'Warte auf den Gastgeber …':S.msgT>0?$('msg').textContent:'';
  for(const u of S.units){if(u.hp<=0||!u.synced)continue;const ox=u.x,oy=u.y;
    if(u.me){control(u);if(S.t>0&&u.dash<=0){const v=u.k.speed*(u.spin>0?1.35:1)*(u.pu[0]>0?1.45:1);u.x+=(u.mx*v+u.kx)*dt;u.y+=(u.my*v+u.ky)*dt;const w=Math.exp(-dt*5.5);u.kx*=w;u.ky*=w;push(u)}
      if(u.dash>0){u.x+=u.dx*dt;u.y+=u.dy*dt;push(u)}
      const ex=u.tx-u.x,ey=u.ty-u.y,e=Math.hypot(ex,ey);if(e>230){u.x=u.tx;u.y=u.ty}else if(e>1&&u.dash<=0){const k=(e>55?5:u.mx||u.my?.6:6)*dt;u.x+=ex*k;u.y+=ey*k;push(u)}}
    else{const k=1-Math.exp(-dt*16);if(Math.hypot(u.tx-u.x,u.ty-u.y)>400){u.x=u.tx;u.y=u.ty}u.x+=(u.tx-u.x)*k;u.y+=(u.ty-u.y)*k}
    timers(u,dt);u.ammo=Math.min(3,u.ammo+dt/u.k.load*(u.pu[3]>0?3:1));gait(u,ox,oy,dt)}}

/* Raum-Bildschirm */
function roomUI(){
  $('rjoin').hidden=!!NET||!RM;$('rin').hidden=!NET;$('rt').textContent=NET?'Dein Raum':'Online spielen';$('rback').textContent=NET?'Verlassen':'Zurück';
  if(!RM){$('rmsg').textContent=RMdone?'Du spielst als Gast. Dein Name, deine Skins und deine Münzen bleiben auf diesem Gerät gespeichert, und alle Modi gegen den Computer gehen. Gerade fehlt die Verbindung zum Server. Lade die Seite neu, dann geht auch online.':'Verbinde …';return}
  if(document.activeElement!=$('nick'))$('nick').value=nick;
  if(!NET){const L=RM.peers().map(p=>p.presence).filter(q=>/^[A-Z]{4}$/.test(q.c||'')).slice(0,8);fill('open',L.map(q=>({c:q.c,o:q.o,n:q.n,p:q.p,b:q.b})),q=>{const b=document.createElement('button'),a=document.createElement('span'),c=document.createElement('span');a.textContent=(q.o===1?'Besitzer ':'')+(str(q.n,12)||'Spieler');c.textContent=`${num(q.p,1,6)} von 6${q.b===1?' · Runde läuft':''}`;b.append(a,c);b.onclick=()=>{audio();enter(q.c,false)};return b});
    if(!enter.on&&!/Raum gibt|geklappt|einladen/.test($('rmsg').textContent))$('rmsg').textContent=L.length?'Offene Räume: einfach antippen.':'Gerade ist kein Raum offen. Mach einen auf!';return}
  $('code').textContent=NET.code;const h=host(),ps=players();
  fill('plist',ps.map(p=>({w:p.w,n:p.n,me:p.me,own:p.own,peer:p.peer,k:p.k})),p=>{const l=document.createElement('li'),a=document.createElement('span'),b=document.createElement('span');a.textContent=`${p.n}${p.me?' (du)':''} · ${rankOf(p.w)} ${p.w}`;b.textContent=p.own?'Besitzer':p.peer==h?.peer?'Gastgeber':KIND[p.k].name;if(p.own)l.className='own';l.append(a,b);return l});
  const md=NET.host?NET.mode:okMode(h?.q.md);for(const b of $('modes').children){b.setAttribute('aria-pressed',b.dataset.m==md);b.disabled=!NET.host}
  $('rgo').hidden=!NET.host;
  $('rmsg').textContent=NET.host?'Freie Plätze füllt der Computer auf. Deine Freunde brauchen den Spiel-Link und diesen Code.':h?.q.m&&!h.q.g?.o?'Gerade läuft eine Runde. Bei der nächsten bist du dabei.':'Gleich geht es los. Der Gastgeber startet die Runde.'}
$('nick').onchange=()=>{const e=setName($('nick').value);$('rmsg').textContent=e||`Du heißt jetzt ${nick}.`;if(e)$('nick').value=nick};
$('mkRoom').onclick=()=>{audio();enter(newCode(),true)};
$('goRoom').onclick=()=>{audio();const c=$('incode').value.toUpperCase().replace(/[^A-Z]/g,'');if(c.length!=4){$('rmsg').textContent='Der Code hat vier Buchstaben.';return}$('incode').blur();enter(c,false)};
$('incode').onkeydown=e=>{if(e.key=='Enter')$('goRoom').click()};
$('rback').onclick=()=>{if(NET)leave();else{show('menu');menuDraw()}};
$('rgo').onclick=()=>{if(NET?.host)hostStart()};
for(const b of $('modes').children)b.onclick=()=>{if(!NET?.host)return;NET.mode=b.dataset.m;NET.r.presence({md:NET.mode}).catch(()=>{});roomUI()};
$('bRoom').onclick=()=>{audio();show('room');roomUI()};

/* ---------- Trophäen: Ränge und Belohnungsweg ---------- */
const RANKS=[[0,'Sandkorn'],[25,'Bronze'],[75,'Silber'],[150,'Gold'],[300,'Diamant'],[500,'Wüstenkönig']],rankOf=c=>RANKS.filter(r=>c>=r[0]).pop()[1];
const ROAD=[[10,'dat',50],[25,'box',1],[45,'dat',100],[75,'box',1],[110,'dat',150],[150,'box',2],[200,'dat',250],[250,'box',2],[300,'skin','c1'],[400,'dat',500],[500,'box',5]];
const claims=()=>ROAD.filter(r=>best>=r[0]&&!got.includes(r[0]));
const prizeText=([,t,v])=>t=='dat'?`${v} Münzen`:t=='box'?(v==1?'1 Box gratis':`${v} Boxen gratis`):'Skin: Champion-Tuga';
function roadUI(){const nx=RANKS.find(r=>r[0]>cups),lo=RANKS.filter(r=>cups>=r[0]).pop()[0];
  $('rank').innerHTML=`<b>${rankOf(cups)}</b>${cups} Trophäen · Rekord ${best}<i><u style="width:${nx?(cups-lo)/(nx[0]-lo)*100:100}%"></u></i>${nx?`Noch ${nx[0]-cups} bis ${nx[1]}`:'Höher geht es nicht. Du bist der König!'}`;
  $('steps').innerHTML=ROAD.map(r=>`<li class="${best>=r[0]?'ok':''}"><b>${r[0]}</b><span>${prizeText(r)}</span>${got.includes(r[0])?'<em>Abgeholt</em>':best>=r[0]?`<button data-r="${r[0]}">Abholen</button>`:`<em>Noch ${r[0]-best}</em>`}</li>`).join('');
  for(const b of $('steps').querySelectorAll('button'))b.onclick=()=>{const r=ROAD.find(r=>r[0]==b.dataset.r);if(got.includes(r[0]))return;got.push(r[0]);if(r[1]=='dat')dat+=r[2];if(r[1]=='box')free+=r[2];if(r[1]=='skin'&&!own.includes(r[2]))own.push(r[2]);save();audio();sfx('win');toast(`${prizeText(r)} abgeholt!`);roadUI()}}
$('cups').onclick=()=>{audio();show('road');roadUI();$('road').scrollTop=0};
$('tback').onclick=()=>{show('menu');menuDraw()};

/* ---------- Shop: jeden Tag vier andere Skins zum festen Preis, bezahlt wird nur mit Spielmünzen ---------- */
const COST=[0,200,350,800];
function offers(){const d=today().d;let h=7;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;const r=()=>(h=(h*1664525+1013904223)>>>0)/4294967296,L=SKINS.filter(z=>z.rar<4&&!z.road&&!z.pass),o=[];while(o.length<4)o.push(L.splice(r()*L.length|0,1)[0]);return o}
function shopUI(){menuDraw();$('shc').textContent=`${dat} Münzen`;
  const n=new Date(),l=Math.ceil((new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)-n)/6e4);$('sht').textContent=`Neue Skins in ${l/60|0} Std. ${l%60} Min.`;
  $('shl').replaceChildren(...offers().map(z=>{const b=document.createElement('button'),c=document.createElement('canvas'),t=document.createElement('b'),i=document.createElement('small'),e=document.createElement('span'),has=own.includes(z.id),p=COST[z.rar];c.width=c.height=176;thumb(c,z.k,z,false);t.textContent=z.name;i.textContent=`${RAR[z.rar]} · ${KIND[z.k].name}`;e.textContent=has?'Gehört dir':`${p} Münzen`;b.className=has?'has':dat<p?'low':'';b.disabled=has;b.append(c,t,i,e);
    b.onclick=()=>{audio();if(dat<p){$('shm').textContent=`Dir fehlen noch ${p-dat} Münzen für ${z.name}. Die gibt es für jede Runde.`;return}
      ask(`${z.name} kaufen?`,`Kostet ${p} Münzen. Du hast ${dat}.`,'Kaufen',()=>{if(own.includes(z.id)||dat<p)return;dat-=p;own.push(z.id);sel=z.k;wear[z.k]=z.id;save();hall();sfx('win');toast(`${z.name} gehört dir und ist angezogen!`);shopUI();$('shm').textContent=''})};return b}))}

/* ---------- Karawane: mit jeder Runde Kilometer sammeln, an jeder Station gibt es etwas ---------- */
const STOPS=[['dat',50],['box',1],['dat',80],['dat',80],['box',1],['dat',120],['box',1],['dat',120],['box',2],['skin','k1'],['dat',150],['box',1],['dat',200],['box',2],['dat',200],['box',2],['dat',300],['box',3],['dat',500],['skin','k2']].map((r,i)=>[Math.round((i+1)*(30+i*2.5)),...r]);
const station=()=>STOPS.filter(r=>km>=r[0]).length,stationClaims=()=>STOPS.filter(r=>km>=r[0]&&!pgot.includes(r[0]));
const TASKS=[['m',3,'Spiele 3 Runden'],['k',6,'Schaffe 6 K.o.'],['w',1,'Gewinne eine Runde']];
function today(){const d=new Date(),t=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(day.d!==t)day={d:t,m:0,k:0,w:0,done:[]};return day}
/* nach jeder Runde; gibt die gelaufenen Kilometer zurück */
function travel(win,k,rank){let n=10+(win?20:Math.round(10*rank))+k*3;const d=today();d.m++;d.k+=k;if(win)d.w++;for(const[i,z,t]of TASKS)if(d[i]>=z&&!d.done.includes(i)){d.done.push(i);n+=30;toast(`Aufgabe geschafft: ${t}!`)}km+=n;return n}
const skinName=id=>SKINS.find(z=>z.id==id).name,stopText=([,t,v])=>t=='skin'?'Skin: '+skinName(v):prizeText([0,t,v]);
function passUI(){const d=today(),s=station(),nx=STOPS[s],lo=s?STOPS[s-1][0]:0;
  $('prank').innerHTML=`<b>Station ${s}</b>${km} km gereist<i><u style="width:${nx?(km-lo)/(nx[0]-lo)*100:100}%"></u></i>${nx?`Noch ${nx[0]-km} km bis Station ${s+1}`:'Ziel erreicht. Starke Reise!'}`;
  $('tasks').innerHTML=TASKS.map(([i,z,t])=>{const v=Math.min(z,d[i]);return`<li class="${v>=z?'ok':''}"><span>${v>=z?'Geschafft':'+30 km'}</span>${t}<i><u style="width:${v/z*100}%"></u></i></li>`}).join('');
  $('pstep').innerHTML=STOPS.map((r,i)=>`<li class="${km>=r[0]?'ok':''}"><b>${i+1}</b><span>${stopText(r)}</span>${pgot.includes(r[0])?'<em>Abgeholt</em>':km>=r[0]?`<button data-r="${r[0]}">Abholen</button>`:`<em>${r[0]} km</em>`}</li>`).join('');
  for(const b of $('pstep').querySelectorAll('button'))b.onclick=()=>{const r=STOPS.find(r=>r[0]==b.dataset.r);if(pgot.includes(r[0]))return;pgot.push(r[0]);if(r[1]=='dat')dat+=r[2];if(r[1]=='box')free+=r[2];if(r[1]=='skin'&&!own.includes(r[2]))own.push(r[2]);save();audio();sfx('win');toast(`${stopText(r)} abgeholt!`);passUI()}}
$('bPass').onclick=()=>{audio();show('pass');passUI();$('pass').scrollTop=0};
$('pback').onclick=()=>{show('menu');menuDraw()};

/* ---------- Freunde, Einladungen, Geschenke ----------
   Nachrichten laufen über die Anwesenheit im Vorraum: ein kleiner Postausgang, jede Nachricht hat einen Empfänger.
   Geschenke vom Besitzer liegen in der Datenbank und kommen auch später noch an. */
let MYID=null,FR=[],giftGot=[],named=false,post=[],seenMsg=new Set(),waits={},asks=[],gTo=null,rich={},WF=[],askedFr=new Set();
try{FR=JSON.parse(localStorage.dk_fr||'[]').filter(f=>f&&typeof f.id=='string');giftGot=JSON.parse(localStorage.dk_gifts||'[]');named=!!localStorage.dk_nick;WF=JSON.parse(localStorage.dk_wf||'[]').filter(w=>w&&typeof w.n=='string');rich=JSON.parse(localStorage.dk_rich||'{}')}catch(e){}
const keepFr=()=>{try{localStorage.dk_wf=JSON.stringify(WF.slice(0,20));localStorage.dk_fr=JSON.stringify(FR.slice(0,60));localStorage.dk_gifts=JSON.stringify(giftGot.slice(-200));localStorage.dk_rich=JSON.stringify(rich)}catch(e){}};
const uid=p=>p.by||(typeof p.presence.u=='string'?p.presence.u.slice(0,90):'');
/* Alle anderen im Spiel, jeder nur einmal */
function around(){const M=new Map();for(const p of RM?RM.peers():[]){const id=uid(p);if(p.kind!='viewer'||!id||id===MYID||M.has(id))continue;M.set(id,{id,n:str(p.presence.n,12)||'Spieler',o:p.presence.o===1,w:num(p.presence.w,0,99999)|0})}return[...M.values()]}
const friend=id=>FR.find(f=>f.id===id);
function befriend(id,n){WF=WF.filter(w=>w.id!==id);const f=friend(id);if(f)f.n=n;else FR.push({id,n});keepFr()}
function send(to,t,more={}){const m={i:Math.random().toString(36).slice(2,10),to,t,...more};post=[...post,m].slice(-6);RM?.presence({x:post}).catch(()=>{});setTimeout(()=>{post=post.filter(q=>q!==m);RM?.presence({x:post.length?post:null}).catch(()=>{})},15000);return m.i}
/* Offene Anfragen: gehen raus, sobald der andere im Spiel ist, und werden wiederholt, bis er antwortet */
const same=(a,b)=>a.toLowerCase()===b.toLowerCase();
function request(n,id){if(!WF.some(w=>id&&w.id===id||same(w.n,n)))WF.push({n,id});keepFr();chase.at=0;chase()}
function chase(){const now=Date.now();if(now-(chase.at||0)<9000)return;chase.at=now;let ch=false;for(const w of[...WF]){const p=around().find(p=>w.id?p.id===w.id:same(p.n,w.n));if(!p)continue;if(friend(p.id)){WF=WF.filter(x=>x!==w);ch=true;continue}if(!w.id){w.id=p.id;ch=true}waits['f'+p.id]=1;send(p.id,'fr')}if(ch)keepFr()}
setInterval(()=>{if(WF.length)chase()},3000);
function inbox(){if(!RM||!MYID)return;for(const p of RM.peers()){const X=p.presence.x,id=uid(p);if(!Array.isArray(X)||!id||id===MYID)continue;const n=str(p.presence.n,12)||'Spieler';
  for(const m of X.slice(0,6)){if(!m||m.to!==MYID||typeof m.i!='string'||seenMsg.has(m.i))continue;seenMsg.add(m.i);
    if(m.t=='fr'){if(friend(id)){befriend(id,n);send(id,'fa')}else if(!askedFr.has(id)){askedFr.add(id);ask(`${n} will dein Freund sein`,'Nimmst du die Anfrage an?','Annehmen',()=>{befriend(id,n);send(id,'fa');toast(`${n} ist jetzt dein Freund`)})}}
    if(m.t=='fa'&&waits['f'+id]){delete waits['f'+id];WF=WF.filter(w=>w.id!==id);befriend(id,n);toast(`${n} hat deine Anfrage angenommen!`);sfx('win')}
    if(m.t=='in'&&friend(id)&&/^[A-Z]{4}$/.test(m.c||''))ask(`${n} lädt dich ein`,'Willst du in den Raum?','Rein da',()=>{if(NET)leave();show('room');roomUI();enter(m.c,false)});
    if(m.t=='gi'&&friend(id)&&(m.v===50||m.v===100)){const d=today().d;if(rich.d!==d)rich={d,v:0};if(rich.v+m.v<=500){rich.v+=m.v;keepFr();send(id,'go',{g:m.i});unpack(n,['dat',m.v])}else send(id,'no',{g:m.i})}
    if((m.t=='go'||m.t=='no')&&waits[m.g]){const w=waits[m.g];delete waits[m.g];clearTimeout(w.c);if(m.t=='go')toast(`${n} hat dein Geschenk bekommen`);else{dat+=w.v;save();toast(`${n} hat heute schon genug Geschenke bekommen`);if(!$('menu').hidden)menuDraw()}}}}
  if(!$('friends').hidden)friendsUI();friBadge()}
/* Kleine Fragen nacheinander, nie mitten im Kampf */
function ask(t,p,y,f,no=true){asks.push({t,p,y,f,no});nextAsk()}
function nextAsk(){if(!$('ask').hidden||!asks.length||!inLobby()||!$('box').hidden||!$('hello').hidden||document.getElementById('load'))return;const a=asks[0];$('at').textContent=a.t;$('ap').textContent=a.p;$('ay').textContent=a.y;$('an').hidden=!a.no;$('ask').hidden=false;sfx('get')}
const askEnd=y=>{const a=asks.shift();$('ask').hidden=true;if(y&&a)a.f();setTimeout(nextAsk,250)};
$('ay').onclick=()=>askEnd(true);$('an').onclick=()=>askEnd(false);setInterval(nextAsk,900);
/* Geschenk: [Art, Wert] */
const giftOk=g=>Array.isArray(g)&&(g[0]=='dat'&&g[1]>0&&g[1]<=1000||g[0]=='box'&&g[1]>0&&g[1]<=5||g[0]=='skin'&&SKINS.some(z=>z.id==g[1])),giftText=g=>g[0]=='skin'?`den Skin ${skinName(g[1])}`:g[0]=='box'?(g[1]==1?'eine Box':`${g[1]} Boxen`):`${g[1]} Münzen`;
function unpack(from,g){if(!giftOk(g))return;ask('Ein Geschenk für dich!',`${from} schenkt dir etwas.`,'Auspacken',()=>{},false);asks[asks.length-1].f=()=>{toast(`Du hast ${giftText(g)} bekommen!`);sfx('win');if(!$('menu').hidden)menuDraw()};
  /* sofort gutschreiben, damit nichts verloren geht */
  if(g[0]=='dat')dat+=g[1];if(g[0]=='box')free+=g[1];if(g[0]=='skin'&&!own.includes(g[1]))own.push(g[1]);save()}
function giftsFromOwner(){if(!DB)return;for(const id of['alle',MYID]){if(!id||giftsFromOwner[id])continue;giftsFromOwner[id]=1;DB.doc('gifts/'+id).onSnapshot(s=>{const L=s.exists?s.data().list:[];if(!Array.isArray(L))return;for(const e of L)if(e&&typeof e.i=='string'&&!giftGot.includes(e.i)&&giftOk(e.g)&&!(e.at<Date.now()-6048e5)){giftGot.push(e.i);keepFr();unpack('Der Besitzer',e.g)}},()=>{})}}
async function give(g){const to=gTo;if(!to)return;
  if(OWNER){if(!DB){$('gm').textContent='Das geht gerade nicht. Lade das Spiel neu.';return}$('gm').textContent='Wird verschickt …';
    try{const d=DB.doc('gifts/'+to.id),s=await d.get(),L=s.exists&&Array.isArray(s.data().list)?s.data().list.slice(-24):[];await d.set({list:[...L,{i:Math.random().toString(36).slice(2,12),g,at:Date.now()}]});$('gm').textContent=to.id=='alle'?`Alle bekommen ${giftText(g)}, auch wer erst in den nächsten sieben Tagen reinkommt.`:`${to.n} bekommt ${giftText(g)}. Kommt auch an, wenn ${to.n} gerade nicht spielt.`;sfx('win')}
    catch(e){$('gm').textContent='Das hat nicht geklappt. Versuch es gleich nochmal.'}return}
  if(!around().some(p=>p.id===to.id)){$('gm').textContent=`${to.n} ist gerade nicht im Spiel.`;return}
  if(dat<g[1]){$('gm').textContent='Dafür hast du nicht genug Münzen.';return}
  dat-=g[1];save();const i=send(to.id,'gi',{v:g[1]});waits[i]={v:g[1],c:setTimeout(()=>{if(waits[i]){delete waits[i];dat+=g[1];save();toast('Geschenk kam nicht an. Du hast deine Münzen zurück.');if(!$('menu').hidden)menuDraw()}},14000)};$('gm').textContent=`Unterwegs zu ${to.n} …`}
function giftUI(p){gTo=p;show('gift');$('gt').textContent=`Geschenk für ${p.n}`;$('gm').textContent=OWNER?'Als Besitzer verschenkst du alles kostenlos.':`Das geht von deinen ${dat} Münzen ab.`;
  const L=OWNER?[['dat',100],['dat',500],['dat',1000],['box',1],['box',3],...SKINS.map(z=>['skin',z.id])]:[['dat',50],['dat',100]];
  $('gg').replaceChildren(...L.map(g=>{const b=document.createElement('button');if(g[0]=='skin'){const z=SKINS.find(z=>z.id==g[1]),c=document.createElement('canvas');c.width=c.height=176;thumb(c,z.k,z,false);b.append(c,z.name)}else b.textContent=g[0]=='dat'?`${g[1]} Münzen`:g[1]==1?'1 Box':`${g[1]} Boxen`;b.onclick=()=>{audio();give(g)};return b}))}
$('gback').onclick=()=>{if(gTo?.id=='alle'){show('admin');adminUI()}else{show('friends');friendsUI()}};
$('aAll').onclick=()=>{if(OWNER){audio();giftUI({id:'alle',n:'alle Spieler'})}};
$('aOne').onclick=()=>{if(OWNER){fw='';$('bFri').onclick()}};
async function invite(p){if(!NET){await enter(newCode(),true);if(!NET){toast('Der Raum ging nicht auf. Versuch es nochmal.');return}}send(p.id,'in',{c:NET.code});toast(`Einladung an ${p.n} ist raus`);show('room');roomUI()}
const nameFree=n=>!around().some(p=>p.n.toLowerCase()==n.toLowerCase());
function setName(v){const n=str(v,12);if(n.length<3)return'Der Name braucht mindestens drei Zeichen.';if(!nameFree(n))return`„${n}“ spielt gerade schon jemand. Nimm einen anderen.`;if(/besitzer|admin/i.test(n)&&!OWNER)return'Den Namen kannst du nicht nehmen.';nick=n;named=true;try{localStorage.dk_nick=n}catch(e){}hall();return''}
let fw='';
function friendsUI(){if(document.activeElement!=$('fname'))$('fname').value=nick;const A=around(),twin=RM&&MYID?RM.peers().some(p=>!p.sameTab&&uid(p)===MYID):false,on=!!(RM&&RM.connected()),w=JSON.stringify([A,FR,WF,Object.keys(waits),on,RMdone,MYID,twin]);if(w==fw)return;fw=w;
  for(const p of A){const f=friend(p.id);if(f&&f.n!=p.n){f.n=p.n;keepFr()}}
  $('net').textContent=!RM?(RMdone?'Nicht verbunden.':'Verbinde …'):!on?'Verbinde …':!MYID?'Verbunden, aber deine Kennung fehlt. Lade das Spiel neu.':`Verbunden. ${A.length?A.length==1?'Noch einer ist da.':`${A.length} andere sind da.`:'Du bist gerade allein hier.'}${twin?' Du hast das Spiel noch in einem zweiten Fenster offen. Dich selbst kannst du nicht hinzufügen.':''}`;
  const card=(p,on,fr)=>{const a=document.createElement('article'),h=document.createElement('div'),n=document.createElement('span'),s=document.createElement('span'),d=document.createElement('div');a.className=on?'':'off';h.className='who';d.className='do';n.textContent=(p.o?'Besitzer ':'')+p.n;s.textContent=on?`${rankOf(p.w)} · ${p.w}`:'nicht da';h.append(n,s);
    const B=(t,c,f)=>{const b=document.createElement('button');b.textContent=t;b.className=c;b.onclick=()=>{audio();f(b)};d.append(b)};
    if(!fr)B(waits['f'+p.id]?'Angefragt':'Freund hinzufügen','',b=>{b.textContent='Angefragt';request(p.n,p.id)});
    if(fr&&on)B('Einladen','',()=>invite(p));if(OWNER||fr&&on)B('Schenken','g',()=>giftUI(p));if(fr)B('Entfernen','x',()=>{FR=FR.filter(f=>f.id!==p.id);keepFr();friendsUI()});a.append(h,d);return a};
  const none=t=>{const p=document.createElement('p');p.textContent=t;return p},F=FR.map(f=>A.find(p=>p.id===f.id)||{...f,off:1}).sort((a,b)=>(a.off||0)-(b.off||0)),O=A.filter(p=>!friend(p.id));
  $('flist').replaceChildren(...(F.length?F.map(p=>card(p,!p.off,true)):WF.length?[]:[none('Noch keine.')]),...WF.map(q=>{const a=document.createElement('article'),h=document.createElement('div'),n=document.createElement('span'),s=document.createElement('span'),d=document.createElement('div'),b=document.createElement('button');a.className='off';h.className='who';d.className='do';n.textContent=q.n;s.textContent=A.some(p=>q.id?p.id===q.id:same(p.n,q.n))?'Anfrage ist da':'wartet, bis er online ist';b.className='x';b.textContent='Zurücknehmen';b.onclick=()=>{WF=WF.filter(w=>w!==q);if(q.id)delete waits['f'+q.id];keepFr();friendsUI()};h.append(n,s);d.append(b);a.append(h,d);return a}));
  $('onl').replaceChildren(...(O.length?O.map(p=>card(p,true,false)):[none(RM?'Deine Freunde tauchen hier auf, sobald sie das Spiel öffnen. Schick ihnen einfach den Link.':'Gerade fehlt die Verbindung zum Server. Lade die Seite neu.')]))}
function friBadge(){const n=around().filter(p=>friend(p.id)).length;$('bFri').textContent=n?`Freunde · ${n} da`:'Freunde'}
$('bFri').onclick=()=>{audio();fw='';show('friends');friendsUI();$('friends').scrollTop=0};
$('addgo').onclick=()=>{audio();const n=str($('addn').value,12),A=around().filter(p=>same(p.n,n));if(n.length<3){$('addm').textContent='Schreib den ganzen Spielernamen rein.';return}
  if(same(n,nick)&&!A.length){$('addm').textContent='Das bist du selbst.';return}if(FR.some(f=>same(f.n,n))){$('addm').textContent=`${n} ist schon dein Freund.`;return}
  request(A[0]?A[0].n:n,A[0]?.id);$('addm').textContent=A[0]?`Anfrage an ${A[0].n} ist raus.`:`${n} ist gerade nicht online. Deine Anfrage geht raus, sobald ihr beide im Spiel seid.`;$('addn').value='';$('addn').blur();fw='';friendsUI()};
$('addn').onkeydown=e=>{if(e.key=='Enter')$('addgo').click()};
setInterval(()=>{if(!$('friends').hidden)friendsUI()},1000);
$('fback').onclick=()=>{show('menu');menuDraw()};
$('fsave').onclick=()=>{const e=setName($('fname').value);$('uname').textContent=e||`Du heißt jetzt ${nick}.`;if(!e)$('fname').blur()};
$('hgo').onclick=()=>{const e=setName($('hname').value);$('hmsg').textContent=e;if(!e){show('menu');menuDraw();toast(`Willkommen, ${nick}!`)}};
$('hname').onkeydown=e=>{if(e.key=='Enter')$('hgo').click()};
(async()=>{try{const u=await window.claude?.use?.('user');if(!u)return;MYID=await u.id();hw='';hall();giftsFromOwner();inbox()}catch(e){}})();

/* ---------- Skin-Event: der Besitzer schaltet es an, alle angemeldeten Spieler bekommen es ---------- */
let EV=0,DB=null,evWas=false;
function evOn(){const l=EV-Date.now();return l>0&&l<4e6}
function wr(k){const z=wear[k]||'';return!z||own.includes(z)||evOn()?z:''}
function evTick(){const on=evOn();if(on!=evWas){evWas=on;toast(on?'Skin-Event! Alle Skins sind frei':'Das Skin-Event ist vorbei');if(on)sfx('win');hall();if(!$('menu').hidden)menuDraw();if(!$('skins').hidden)skinList()}
  const s=Math.ceil((EV-Date.now())/1000);$('evt').hidden=!on||$('menu').hidden;if(on)$('evt').innerHTML=`Alle Skins frei<br>noch ${s/60|0}:${String(s%60).padStart(2,'0')}`}
setInterval(evTick,500);
(async()=>{try{DB=await window.claude?.use?.('db');if(!DB)return;giftsFromOwner();DB.doc('live/event').onSnapshot(s=>{const u=s.exists?s.data().until:0;EV=typeof u=='number'&&isFinite(u)?u:0;evTick()},()=>{})}catch(e){}})();
for(const b of $('evs').children)b.onclick=async()=>{if(!OWNER)return;audio();const m=+b.dataset.e;
  if(!DB){$('evm').textContent='Das geht gerade nicht. Lade das Spiel neu und versuch es nochmal.';return}
  $('evm').textContent='Moment …';try{const until=m?Date.now()+m*6e4:0;await DB.doc('live/event').set({until});EV=until;evTick();$('evm').textContent=m?`Läuft! Alle Skins sind ${m==60?'eine Stunde':m+' Minuten'} frei.`:'Das Event ist aus.'}
  catch(e){$('evm').textContent='Das hat nicht geklappt. Versuch es gleich nochmal.'}};

/* ---------- Besitzer-Menü: nur sichtbar und wirksam, wenn dieses Spiel dir gehört ---------- */
let ADM={};try{ADM=JSON.parse(localStorage.dk_adm||'{}')||{}}catch(e){}
function can(u,p){return OWNER&&u.me&&S.net!='guest'&&!!ADM[p]}
const POWS={god:['Unbesiegbar','Kein Schaden'],sup:['Super immer voll','Ohne Aufladen'],ammo:['Endlos Schüsse','Nie nachladen'],dmg:['Doppelter Schaden','Alles trifft härter'],run:['Turbo','Schneller laufen']};
function adminUI(){$('pows').innerHTML=Object.entries(POWS).map(([k,[a,b]])=>`<button data-p="${k}" aria-pressed="${!!ADM[k]}">${a}<small>${b}</small></button>`).join('')+'<button data-p="">Alles aus<small>Fair spielen</small></button>';
  for(const b of $('pows').children)b.onclick=()=>{const p=b.dataset.p;if(p)ADM[p]=!ADM[p];else ADM={};try{localStorage.dk_adm=JSON.stringify(ADM)}catch(e){}audio();sfx('beep');adminUI()}}
$('bAdm').onclick=()=>{if(!OWNER)return;show('admin');adminUI()};
$('aback').onclick=()=>{show('menu');menuDraw()};
for(const b of $('gifts').children)b.onclick=()=>{if(!OWNER)return;const t=b.dataset.g;audio();
  if(t=='dat')dat+=1000;if(t=='cups')cups+=100;if(t=='all')own=SKINS.map(z=>z.id);if(t=='gal'){if(!own.includes('g1'))own.push('g1');sel='fenno';wear.fenno='g1'}if(t=='aro'){if(!own.includes('g2'))own.push('g2');sel='aroua';wear.aroua='g2'}if(t=='goo'){if(!own.includes('m1'))own.push('m1');sel='mg'}
  save();hall();menuDraw();sfx('get');$('amsg').textContent={dat:`Du hast jetzt ${dat} Münzen.`,cups:`Du hast jetzt ${cups} Trophäen.`,all:'Alle Skins gehören dir. Zieh sie unter „Skins“ an.',gal:'Der Galaxiefuchs gehört dir und ist schon angezogen.',aro:'Galaxie-Aroua gehört dir und ist schon angezogen.',goo:'Mr. Goon gehört dir und ist schon ausgewählt.'}[t]};

/* ---------- Menü ---------- */
let DPR=1;
function size(){VW=innerWidth;VH=innerHeight;DPR=Math.min(devicePixelRatio||1,2);cv.width=VW*DPR;cv.height=VH*DPR;const d=Math.min(DPR,Qs);E.cv.width=VW*d;E.cv.height=VH*d}
function menuDraw(){
  friBadge();
  if(sel=='mg'&&!own.includes('m1')&&!evOn())sel='fenno';{const n=stationClaims().length;$('bPass').innerHTML=n?`Karawane<small>${n==1?'1 Belohnung':n+' Belohnungen'}</small>`:`Karawane<small>Station ${station()}/${STOPS.length}</small>`;$('bPass').classList.toggle('new',n>0)}
  $('bEv').firstChild.textContent='Modus: '+MODES[gm][0];$('bEv').lastChild.textContent='Zum Wechseln antippen';
  let pl=0;try{pl=+localStorage.dk_pl||0}catch(e){}$('how').hidden=pl>0;
  $('bAdm').hidden=!OWNER||$('menu').hidden;
  {const n=claims().length;$('cups').textContent=n?'Belohnung holen!':cups+(cups==1?' Trophäe':' Trophäen');$('cups').classList.toggle('new',n>0)}$('snd').textContent=mute?'Ton aus':'Ton an';
  for(const b of $('pick').children){b.setAttribute('aria-pressed',b.dataset.k==sel);b.disabled=b.dataset.k=='mg'&&!own.includes('m1')&&!evOn()}
  const k=KIND[sel];$('purse').textContent=dat+' Münzen';for(const b of $('pick').children)thumb(b.firstChild,b.dataset.k,skinOf(b.dataset.k,wr(b.dataset.k)),b.disabled);
  const L=locked().length;$('bSkins').innerHTML=`Skins<small>${own.length} von ${SKINS.length}</small>`;
  $('bShop').innerHTML=`Shop<small>${free?free+' Box gratis!':'Jeden Tag neu'}</small>`;$('bBox').innerHTML=!L?'Box<small>Alle normalen Skins gesammelt</small>':`Box öffnen<small>${free?free+' gratis!':dat>=PRICE?PRICE+' Münzen':`Noch ${PRICE-dat} Münzen`}</small>`;$('bBox').disabled=!L||!free&&dat<PRICE;$('bBox').style.opacity=$('bBox').disabled?.6:1;
  $('info').innerHTML=`<b>${k.text}</b>${k.sup}`}
$('pick').innerHTML=Object.entries(KIND).map(([k,v])=>`<button data-k="${k}"><canvas width="176" height="176"></canvas>${v.name}</button>`).join('');
for(const b of $('pick').children)b.onclick=()=>{sel=b.dataset.k;turn=0;save();hall();menuDraw()};
$('bSkins').onclick=()=>{show('skins');skinList();$('skins').scrollTop=0};$('sOk').onclick=()=>{show('menu');menuDraw()};
$('bBox').onclick=$('bnext').onclick=buyBox;$('bback').onclick=()=>{show('menu');menuDraw()};
$('bShop').onclick=()=>{audio();show('shop');shopUI();$('shop').scrollTop=0};$('shback').onclick=()=>{show('menu');menuDraw()};
$('bgo').onclick=()=>{if(!B.open)return tapBox();sel=B.z.k;wear[sel]=B.z.id;save();hall();show('menu');menuDraw()}
$('how').textContent=touch?'Links ziehen: laufen. Rechts tippen: automatisch zielen. Rechts ziehen und loslassen: selbst zielen. In Büschen bist du unsichtbar.':'WASD: laufen. Maus: zielen und klicken. Taste E oder Rechtsklick: Super. In Büschen bist du unsichtbar.';
const show=id=>{for(const i of['menu','end','skins','box','room','admin','road','mode','pass','friends','gift','hello','shop'])$(i).hidden=i!=id;$('bAdm').hidden=!OWNER||id!='menu';$('bFri').hidden=id!='menu';{const full=['skins','road','pass','admin','friends','gift','shop'].includes(id);$('snd').hidden=full;$('purse').hidden=!id||full}$('sky').classList.remove('ray');$('stat').hidden=!!id};
function fight(o={}){audio();$('ask').hidden=true;P.clear();for(const k in keys)keys[k]=false;document.activeElement?.blur();show('');start(o)}
function finish(){
  const net=S.net,p=S.me.place||1,md=S.mode,tm=!!S.home;if(back(md))S.win=p==1;const gain=md=='br'?(p==1?15:p<4?8:p<7?4:p<11?1:-Math.min(2,cups)):md=='boss'?(S.win?8:0):tm?(S.win?5:-Math.min(1,cups)):md=='duel'?(p==1?4:-Math.min(1,cups)):Math.max(-cups,[0,8,5,3,1,-1,-2][p]);const bossy=S.mode=='boss',dt=md=='br'?(p==1?180:p<4?110:p<7?70:p<11?45:25)+S.me.kills*10:bossy?(S.win?130:35):tm?(S.win?80:35)+S.me.kills*5:md=='duel'?(p==1?60:25):[0,90,65,50,40,30,25][p]+S.me.kills*10;let prize=null;if(bossy&&S.win){prize=SKINS.find(z=>z.rar==5&&z.k==S.me.kind&&!own.includes(z.id))||SKINS.find(z=>z.rar==5&&!own.includes(z.id));if(prize)own.push(prize.id)}const way=travel(p==1,S.me.kills,1-(p-1)/Math.max(1,S.units.length-1));cups+=gain;dat+=dt;save();try{localStorage.dk_pl=1}catch(e){};S.over=0;sfx(p==1?'win':'lose');
  $('et').textContent=p==1?(md=='br'?'Sieg! Letzter von 16':S.mode=='coop'?'Sieg! Ihr habt es geschafft':'Sieg! Du bist Letzter im Sand'):`Platz ${p} von ${S.units.length}`;
  if(tm)$('et').textContent=S.win?'Dein Team gewinnt!':'Das andere Team gewinnt';if(md=='duel')$('et').textContent=p==1?'Duell gewonnen!':'Duell verloren';
  if(bossy)$('et').textContent=S.win?'Mr. Goon ist besiegt!':'Mr. Goon ist entkommen';
  $('es').textContent=bossy?(S.win?`+${gain} Trophäen · +${dt} Münzen · +${way} km${prize?` · Neuer Helden-Skin: ${prize.name}!`:''}`:`+${dt} Münzen · +${way} km · Versteckt euch hinter Mauern, wenn er grün leuchtet.`):`${S.me.kills} K.o. · ${gain>0?'+'+gain:gain<0?'−'+-gain:'keine'} Trophäen · +${dt} Münzen · +${way} km${locked().length&&dat>=PRICE?'. Eine Box wartet im Shop!':''}`;
  $('msg').textContent='';S.lastMode=MODES[md]?md:'ffa';S.demo=true;S.net=null;S.me=null;for(const u of S.units){u.peer=null;u.human=false;u.team=S.units.indexOf(u)}show('end');menuDraw();$('again').textContent=NET?'Zurück in den Raum':'Nochmal';$('back').hidden=!!NET;if(back(md)||md=='duel'||md=='br'){const l=S.lastMode;start({demo:true});S.lastMode=l}else if(alive().length<2)S.over=3;
  if(NET?.host){NET.busy=false;NET.r.presence({m:null}).catch(()=>{});hall()}}
$('play').onclick=()=>fight({mode:gm});$('again').onclick=()=>{if(NET){show('room');roomUI()}else fight({mode:S.lastMode})};
$('bEv').onclick=()=>{audio();show('mode');$('mlist').innerHTML=Object.entries(MODES).map(([k,[a,b]])=>`<button data-m="${k}" aria-pressed="${k==gm}"><b>${a}</b>${b}</button>`).join('');for(const b of $('mlist').children)b.onclick=()=>{gm=b.dataset.m;save();sfx('beep');show('menu');menuDraw()}};
$('back').onclick=()=>{show('menu');menuDraw()};
$('snd').onclick=e=>{mute=!mute;audio();save();menuDraw();e.currentTarget.blur()};
addEventListener('resize',size);
window.claude?.hot?.snapshot?.(()=>({sel}));
size();start({demo:true});menuDraw();
let last=0;
function loop(t){requestAnimationFrame(loop);if(E.lost)return;const real=(t-last)/1000||.016;let dt=Math.min(.05,real);FD=dt;last=t;
  /* Bei zu wenig Bildern pro Sekunde feiner Schritt nach unten in der Auflösung */
  if(real<.5){slow=slow*.97+real*.03;if(slow>.028&&Qs>.8&&!inLobby()&&t-(loop.q||0)>2500){Qs=Math.max(.8,Math.min(Qs,DPR)*.8);loop.q=t;slow=.016;size()}}
  if(!inLobby())while(dt>0){const d=Math.min(dt,.02);if(d>.0005)step(d);dt-=d}draw()}
/* Laden in Schritten, damit der Balken wirklich mitläuft */
const JOBS=[[45,'Die Arena wird gebaut',()=>E.build('map',()=>MODEL.arena(cell,N))],[58,'Die Lobby wird gefegt',()=>E.build('stage',MODEL.stage)],[72,'Die große Karte wird ausgerollt',()=>{setMap(true);setMap(false)}],
  ...Object.keys(KIND).map((k,i)=>[78+i*4,'Skins werden gebügelt',()=>{const c=document.createElement('canvas');c.width=c.height=176;for(const z of[...(k=='mg'?[]:[BASE[k]]),...SKINS.filter(z=>z.k==k)])thumb(c,k,z,!!z.id&&!own.includes(z.id))}])];
(function job(){const j=JOBS.shift();if(!j){requestAnimationFrame(loop);LOAD.done(()=>{audio();show(named?'menu':'hello');menuDraw()});return}LOAD.set(j[0],j[1]);setTimeout(()=>{j[2]();job()},30)})();
/*TEST*/
}
