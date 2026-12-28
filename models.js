/* Figuren, Kopfschmuck, Kiste und Landschaft – alles aus Grundformen gebaut */
const MODEL=(()=>{if(!GL3)return null;const{at,put,I}=GL3,INK='#2a1226',PI=Math.PI;
const eyes=(H,w,y,z,s,shut)=>{GL3.setBase(0);for(const e of[-1,1]){put('sph',at(H,e*w,y,z,.25*s,(shut?.05:.31)*s,.14*s,e*.28),'#ffffff',0,.8);if(shut)continue;put('sph',at(H,e*w*.95,y-.01,z+.1*s,.145*s,.2*s,.08*s,e*.2),INK,0,.9);put('sph',at(H,e*w*.95+.05*s,y+.08*s,z+.165*s,.05*s),'#ffffff',4);put('box',at(H,e*w,y+.36*s,z+.04*s,.36*s,.09*s,.12*s,e*.25,0,-e*-.28),INK)}GL3.setBase(gal?6:0)};let gal=0;

/* H = Kopf-Matrix, Kopfradius 1 */
const HATS={
  beanie(H){put('hemi',at(H,0,.28,-.04,1.03,.86,1.03),'#e8364f');put('tor',at(H,0,.34,-.04,.98,.98,1.3,0,PI/2),'#ffffff');put('sph',at(H,0,1.2,-.04,.26),'#ffffff')},
  cap(H){put('hemi',at(H,0,.34,-.03,1,.75,1),'#ffb52e');put('sph',at(H,0,.38,.95,.72,.09,.62),'#d97e12');put('sph',at(H,0,1.08,-.03,.12),'#d97e12')},
  crown(H){put('cyl',at(H,0,.93,0,1.36,.36,1.36),'#ffc21a',0,1);for(let i=0;i<6;i++){const a=i*PI/3+PI/6;put('cone',at(H,Math.cos(a)*.56,1.05,Math.sin(a)*.56,.42,.52,.3,-a+PI/2),'#ffd84a',0,1);put('sph',at(H,Math.cos(a)*.56,1.58,Math.sin(a)*.56,.09),'#ffffff',0,1)}for(const x of[-.45,0,.45])put('sph',at(H,x,.93,Math.sqrt(.47-x*x),.12,.13,.08),x?'#2fd3ff':'#ff2f5f',0,1)},
  party(H){put('cone',at(H,0,.75,0,1.05,1.35,1.05,0,-.08,.1),'#43b7ff');for(const[y,r]of[[.92,.47],[1.25,.33],[1.6,.19]])put('tor',at(H,-(y-.75)*.1,y,-.02,r,r,r*.8,0,PI/2-.08,.1),'#ffd23e');put('sph',at(H,-.13,2.12,-.1,.2),'#ff3d6e')},
  pirate(H){put('hemi',at(H,0,.55,-.05,.86,.72,.86),'#2d2438');put('sph',at(H,0,.78,.5,1.15,.5,.14,0,-.3),'#3a2f49');put('sph',at(H,0,.78,-.55,1.1,.45,.14,0,.3),'#3a2f49');put('tor',at(H,0,.78,.62,1.02,.4,.3,0,-.3),'#ffd23e',0,.8);put('sph',at(H,0,.88,.66,.17,.17,.07,0,-.3),'#ffd23e',0,1);put('sph',at(H,.37,.17,.9,.3,.31,.13,.3),'#1b1224');put('tor',at(H,0,.2,0,1,1,.35,0,PI/2-.15,.42),'#1b1224')},
  chef(H){put('cyl',at(H,0,.98,0,1.18,.55,1.18),'#ffffff');for(let i=0;i<5;i++){const a=i*PI*.4;put('sph',at(H,Math.cos(a)*.42,1.42,Math.sin(a)*.42,.42),'#ffffff')}put('sph',at(H,0,1.6,0,.48),'#ffffff')},
  phones(H,z){put('arc',at(H,0,.05,0,1.12),z.s);for(const s of[-1,1]){put('cyl',at(H,s*1.05,.02,0,.72,.32,.72,0,0,PI/2),z.s);put('cyl',at(H,s*1.22,.02,0,.44,.1,.44,0,0,PI/2),'#ffffff',4)}},
  flower(H){const F=at(H,.5,.78,.45,1,1,1,.5,-.75);for(let i=0;i<6;i++){const a=i*PI/3;put('sph',at(F,Math.cos(a)*.25,Math.sin(a)*.25,.04,.19,.19,.09),'#ffffff')}put('sph',at(F,0,0,.1,.17),'#ffc21a')},
  shades(H){for(const s of[-1,1])put('box',at(H,s*.38,.14,.94,.62,.44,.16,s*.25),'#17102a',0,1);put('box',at(H,0,.2,1,.3,.1,.1),'#17102a',0,1);for(const s of[-1,1])put('box',at(H,s*.86,.2,.5,.08,.1,.9,-s*.35),'#17102a')},
  goggles(H){put('box',at(H,0,.16,.86,1.45,.68,.36),'#ffb52e');put('box',at(H,0,.16,.94,1.2,.46,.3),'#9deaff',0,1);for(const s of[-1,1])put('sph',at(H,s*.33,.15,1.09,.12,.15,.04),INK);put('tor',at(H,0,.2,0,1.02,1.02,.6,0,PI/2),'#d9861a');put('cyl',at(H,1.12,.55,.15,.2,1.7,.2),'#ff3d6e');put('cyl',at(H,1.12,1.35,.15,.23,.25,.23),'#ffffff')},
  horns(H){for(const s of[-1,1]){put('drop',at(H,s*.5,.6,.1,.55,.95,.55,0,.1,-s*.65),'#ffe3ae',0,.6);put('tor',at(H,s*.62,.76,.11,.24,.24,.3,0,PI/2+.1,0),'#ffd23e',0,.8)}},
  knight(H){put('hemi',at(H,0,.12,-.03,1.12,1.02,1.12),'#c9d4e4',0,1);put('tor',at(H,0,.13,-.03,1.1,1.1,.7,0,PI/2),'#8492aa',0,1);put('box',at(H,0,.55,.98,.16,.75,.22,0,-.4),'#8492aa',0,1);for(let i=0;i<6;i++){const a=.55-i*.42;put('sph',at(H,0,.2+Math.cos(a)*1.12,Math.sin(a)*1.12,.13,.26,.26),'#e0213f')}},
  wizard(H){put('cyl',at(H,0,.62,0,2.5,.12,2.5,0,.05),'#4b2fa0');put('cone',at(H,0,.66,0,1.45,1.25,1.45,0,-.08,.08),'#5936bd');put('cone',at(H,-.1,1.45,-.1,.72,1,.72,0,-.35,.55),'#5936bd');put('tor',at(H,0,.76,0,.68,.68,.8,0,PI/2),'#ffd23e',0,.9);for(const[x,y,q]of[[.3,1.08,.5],[-.28,1.25,.42],[-.35,1.72,.25]])put('sph',at(H,x,y,q,.1),'#ffd23e',4)},
  astro(H){put('sph',at(H,0,.05,-.2,1.28,1.24,1.18),'#f4f8ff',0,1);put('tor',at(H,0,.05,.55,1.04,1,1.1),'#ffb52e',0,1);for(const s of[-1,1])put('cyl',at(H,s*1.25,.05,-.1,.6,.22,.6,0,0,PI/2),'#2b66d9');put('cyl',at(H,.6,1.4,-.2,.08,.6,.08,0,0,-.3),'#8492aa');put('sph',at(H,.7,1.75,-.2,.15),'#ff3d6e',4)},
  feelers(H){for(const s of[-1,1]){put('cyl',at(H,s*.36,1.15,.15,.09,.75,.09,0,.25,-s*.35),'#3f2c22');put('sph',at(H,s*.52,1.55,.25,.17),'#ffbf1f')}},
  ninja(H){put('sph',at(H,0,-.2,.03,1.04,.72,1.04),'#1b1d2a');put('tor',at(H,0,.46,0,.93,.93,1.1,0,PI/2),'#e8364f');for(const s of[-1,1])put('box',at(H,s*.2,.3,-1.2,.2,.75,.07,s*.2,.6,s*.35),'#e8364f')},
  galaxy(H,z,t){GL3.setBase(0);put('cyl',at(H,0,.95,0,1.3,.2,1.3),'#fff6d8',4);for(let i=0;i<5;i++){const a=i*PI*.4+.31;put('cone',at(H,Math.cos(a)*.55,1,Math.sin(a)*.55,.3,.75+(i==1?.35:0),.3),i%2?'#7df9ff':'#ff8bf5',4)}
    for(let i=0;i<3;i++){const a=t*1.3+i*2.094,q=at(H,Math.cos(a)*2,.25+Math.sin(a*1.5)*.3,Math.sin(a)*2);put('sph',at(q,0,0,0,.17+.05*i),['#7df9ff','#ffd23e','#ff6bd6'][i],i==1?0:4,.9);if(i==1)put('tor',at(q,0,0,0,.33,.33,.3,0,1.2,.3),'#ffb0f0',4)}},
  hero(H,z,t){for(const e of[-1,1]){put('sph',at(H,e*.38,.17,.64,.46,.4,.2,e*.3),z.c);put('drop',at(H,e*.62,.2,.6,.3,.75,.2,0,0,-e*1.1),z.c)}
    for(let i=-2;i<3;i++){const w=Math.sin(t*4+i*.9)*.09;put('box',at(H,i*.36,-1.45,-1.05-Math.abs(i)*-.08-w,.42,1.75,.09,-i*.1,.3+w,i*.09),i%2?z.c:z.c2)}
    put('tor',at(H,0,-.92,-.05,.72,.72,.7,0,PI/2),z.c);put('cyl',at(H,0,-1.45,.78,.5,.1,.5,0,PI/2-.1),'#ffd23e',0,1);put('drop',at(H,0,-1.63,.86,.24,.4,.1),z.c2,4)},
  halo(H,z,t){put('tor',at(H,0,1.4+Math.sin(t*2.5)*.06,0,.66,.66,.8,0,PI/2),'#ffe14d',4)}};

/* M = Fußpunkt, schaut nach +z. o: walk, t, spin, kick(0..1), flash */
function hero(k,z,M,o={}){
  if(k=='mg'){gal=0;GL3.setBase(0);const G=at(M,0,0,0,.62);return goon(G,{t:o.t||0,flash:o.flash,charge:o.kick||0})}
  const t=o.t||0,w=o.walk||0,mv=o.move?1:0,sw=Math.sin(w)*mv,bob=mv?Math.abs(Math.sin(w))*.06:Math.sin(t*2.2)*.012,blink=(t+(o.seed||0))%3.4<.11;
  GL3.setFlash(o.flash?1:0);
  if(o.spin){const R=at(M,0,.36,0,1,1,1,t*17);put('sph',at(R,0,0,0,.52,.34,.52),z.m,0,.6);for(let i=0;i<6;i++){const a=i*PI/3;put('sph',at(R,Math.cos(a)*.36,.17,Math.sin(a)*.36,.13,.06,.13),z.h)}put('sph',at(R,0,.31,0,.15,.05,.15),z.h);put('tor',at(R,0,-.04,0,.52,.52,.7,0,PI/2),z.b);put('tor',at(M,0,.12,0,.66,.66,.35,0,PI/2),'#ffffff',4);GL3.setFlash(0);return}
  const B=at(M,0,bob,0,1,1,1,0,mv*.1,sw*.05),foot=z.f||z.i,kick=(o.kick||0)*.12;
  if(k!='skora')for(const s of[-1,1])put('sph',at(M,s*.14,.09+Math.max(0,s*sw)*.07,.03+s*sw*.15,.115,.09,.16),foot);
  let H,G;
  gal=z.gal||0;GL3.setBase(gal?6:0);
  if(k=='fenno'){
    put('sph',at(B,0,.36,0,.235,.27,.2),z.d);put('sph',at(B,0,.34,.085,.165,.2,.135),z.b);
    const q=Math.sin(t*3)*.25+sw*.3;put('sph',at(B,Math.sin(q)*.12,.32,-.3,.14,.14,.25,q,-.5),z.m);put('sph',at(B,Math.sin(q)*.24,.47,-.48,.115,.115,.16,q,-.8),z.b);
    put('tor',at(B,0,.545,.01,.185,.2,.42,0,PI/2),z.s);put('box',at(B,-.16,.47,-.17,.11,.24,.05,-.4,.3+sw*.2,-.2),z.s);
    H=at(B,0,.8,.02,.31,.28,.29);
    for(const s of[-1,1]){const E=at(H,s*.58,.55,-.12,1,1,1,-s*.12,-.06,-s*(.36+Math.sin(t*1.7+s)*.03+mv*.08));put('drop',at(E,0,-.25,0,.78,2.15,.38),z.m);put('drop',at(E,0,-.1,.1,.5,1.65,.24),z.i)}
    put('sph',H,z.m,0,.25);for(const s of[-1,1])put('sph',at(H,s*.42,-.33,.52,.46,.42,.42),z.b);put('sph',at(H,0,-.28,.8,.4,.3,.42),z.b);put('sph',at(H,0,-.1,1.17,.15,.12,.1),INK,0,1);
    eyes(H,.37,.17,.78,1,blink);put('box',at(H,.05,-.44,1.13,.26,.05,.06,0,0,.15),INK)}
  if(k=='tuga'){
    put('sph',at(B,0,.41,-.09,.4,.37,.33),z.m,0,.6);put('tor',at(B,0,.41,-.02,.37,.345,.38),z.b);
    for(const[x,y]of[[0,.12],[-.62,.3],[.62,.3],[0,.72],[-.55,-.35],[.55,-.35],[0,-.55]]){const d=-Math.sqrt(Math.max(.05,1-x*x-y*y));put('sph',at(B,x*.4,.41+y*.37,-.09+d*.33,.115,.115,.05,Math.atan2(x,d)*1,-y*.9),z.h,0,.5)}
    for(const[x,q]of[[-.2,.12],[.2,.12]])put('sph',at(B,x*1,.7,-.13,.1,.05,.09,0,0,-x*2),z.h,0,.5);
    put('sph',at(B,0,.36,.12,.28,.27,.17),z.b);
    H=at(B,0,.8,.13,.27,.25,.26);put('sph',H,z.i,0,.35);put('sph',at(H,0,-.36,.5,.68,.45,.58),z.b);
    if(!['knight','astro','goggles','party'].includes(z.hat)){put('tor',at(H,0,.55,0,.87,.87,1.15,0,PI/2),z.s);for(const s of[-1,1])put('box',at(H,s*.2,.4,-1.05,.2,.6,.08,s*.2,.5,s*.35),z.s)}
    eyes(H,.4,.2,.76,1.05,blink);put('box',at(H,0,-.35,1.08,.42,.06,.06),INK);
    for(const s of[-1,1])put('sph',at(B,s*.36,.42,.13,.1,.14,.12),z.i)}
  if(k=='aroua'){
    put('sph',at(B,0,.36,0,.225,.27,.2),z.m);put('sph',at(B,0,.34,.08,.16,.21,.14),z.b);put('drop',at(B,0,.42,-.17,.13,.24,.1,0,-2.2+Math.sin(t*5)*.15),z.b);
    put('tor',at(B,0,.55,.01,.18,.195,.45,0,PI/2),z.s);for(const e of[0,1])put('box',at(B,-.1-e*.09,.5-e*.03,-.22-e*.05,.09,.34,.04,-.2,.7+sw*.2+Math.sin(t*3+e)*.12,-.25*e),z.s);
    H=at(B,0,.8,.03,.285,.28,.28);put('sph',H,z.m,0,.25);put('sph',at(H,0,-.3,.72,.44,.36,.56),z.b);put('sph',at(H,0,-.16,1.2,.17,.12,.1),INK,0,1);
    put('drop',at(H,0,.45,.93,.32,.5,.1,0,-.45),z.b);
    for(const e of[-1,1]){put('drop',at(H,e*.72,.35,-.05,.55,1,.3,0,0,-e*(1.25+Math.sin(t*1.9+e)*.05)),z.m);put('drop',at(H,e*.78,.35,.04,.34,.78,.22,0,0,-e*1.25),z.i);
      for(let i=0;i<8;i++){const u=i/7,a=u*2.1;put('sph',at(H,e*(.34+u*.3),.85+Math.sin(a)*.95,-.1-(1-Math.cos(a))*.62,.17-u*.09,.17-u*.08,.17-u*.09),i%2?z.d:z.h,0,.5)}
      for(let i=0;i<2;i++)put('box',at(H,e*(.6+i*.05),.32-i*.14,.8,.24,.05,.05,0,0,e*(.6-i*.35)),INK)}
    eyes(H,.37,.16,.76,1.02,blink);for(const e of[-1,1])put('sph',at(H,e*.62,-.16,.72,.15,.09,.08,e*.6),'#ff9aa8');put('box',at(H,0,-.46,1.17,.22,.05,.05),INK)}
  if(k=='skora'){
    for(const s of[-1,1])for(let i=0;i<3;i++){const p=Math.sin(w+i*2.1+(s>0?PI:0))*mv;put('sph',at(M,s*(.29+(i==1?.05:0)),.12+Math.max(0,p)*.06,.17-i*.19+p*.07,.17,.06,.06,s*(i-1)*.45,0,-s*.55),z.f)}
    put('sph',at(B,0,.32,-.1,.27,.2,.31),z.d,0,.5);put('sph',at(B,0,.4,-.08,.24,.17,.26),z.m,0,.5);
    for(let i=0;i<7;i++){const u=i/6,a=-.35+u*2.75+Math.sin(t*2+u*2)*.06,r=.52,y=.8-Math.cos(a)*r*.98,q=-.33-Math.sin(a)*r*.72;put('sph',at(B,0,y,q,.125-u*.035,.125-u*.035,.12-u*.03),i%2?z.m:z.i,0,.5);if(i==6){put('sph',at(B,0,y+.04,q+.1,.11),z.s,0,.7);put('drop',at(B,0,y+.05,q+.13,.14,.27,.14,0,2.1),z.s,0,.9)}}
    H=at(B,0,.65,.07,.31,.28,.28);put('sph',H,z.m,0,.5);put('sph',at(H,0,-.42,.12,.86,.55,.86),z.d);put('sph',at(H,-.3,.62,.3,.4,.22,.35,0,.5),z.h);
    eyes(H,.4,.2,.8,1.08,blink);put('box',at(H,0,-.33,.97,.46,.09,.08),'#ffffff');
    const c=.25+Math.sin(t*3)*.12;const P=at(B,-.42,.42,.2,1,1,1,-.35);put('sph',at(P,.05,-.03,-.13,.07,.07,.13),z.i);put('sph',at(P,0,0,.03,.13,.11,.14),z.i,0,.6);for(const s of[-1,1])put('drop',at(P,s*.06,0,.08,.13,.27,.13,s*c,PI/2),z.m,0,.6)}
  GL3.setBase(0);if(z.hat)HATS[z.hat](H,z,t);
  /* Waffe rechts */
  const hx=k=='tuga'?.36:.29;G=at(B,hx,.42,.24-kick,1,1,1,-.06);
  put('sph',at(G,0,-.01,-.04,.085),k=='fenno'?z.m:z.i);
  if(k=='fenno'){put('sph',at(B,-.24,.42,.12,.08,.1,.1),z.m);put('cyl',at(G,0,.03,.06,.12,.32,.12,0,PI/2),'#7a4a2b');put('cone',at(G,0,.03,.42,.3,.3,.3,0,-PI/2),'#ffc21a',0,1);put('tor',at(G,0,.03,.42,.13,.13,.22),'#c98a10',0,1)}
  if(k=='tuga'){put('cyl',at(G,0,.05,.12,.24,.38,.24,0,PI/2),'#efe6cd',0,.6);put('cyl',at(G,0,.05,.34,.31,.14,.31,0,PI/2),'#12a59c',0,.7);put('sph',at(G,0,.05,.4,.1,.1,.04),'#0a3b45');put('sph',at(G,0,.21,.08,.09),z.shot||'#7ff0df',4)}
  if(k=='aroua'){put('sph',at(B,-.24,.42,.12,.08,.1,.1),z.m);put('arc',at(G,0,.06,.02,.3,.3,.55,PI/2,PI/2),z.s,0,.9);put('sph',at(G,0,.06,.33,.07),'#ffffff',4);for(const e of[-1,1])put('sph',at(G,0,.06+e*.3,.03,.06),'#ffd23e',0,1)}
  if(k=='skora'){put('box',at(G,0,.05,.05,.11,.14,.28),z.f);put('cyl',at(G,0,.07,.36,.075,.55,.075,0,PI/2),z.s,0,.9);put('cyl',at(G,0,.07,.62,.12,.07,.12,0,PI/2),'#ffffff',0,.9);put('cyl',at(G,0,.17,.06,.07,.2,.07,0,PI/2),INK)}
  if(z.rar>2)for(let i=0;i<5;i++){const u=t*.9+i*.62,f=u%1,a=Math.floor(u)*2.4+i*1.3,s=.05*Math.sin(f*PI);put('cub',at(M,Math.cos(a)*.52,.25+(i*.37%1)*.95+f*.15,Math.sin(a)*.5,s,s*1.7,s,t*3,.6,.6),'#fff4a8',4)}
  GL3.setFlash(0)}

function owner(M,t){put('tor',at(M,0,.05,0,.62,.62,.4,0,PI/2),'#ffd23e',4);for(let i=0;i<8;i++){const a=i*PI/4+t*.9;put('cone',at(M,Math.cos(a)*.76,.05,Math.sin(a)*.76,.16,.24,.06,PI/2-a,PI/2),'#fff0a0',4)}
  const y=1.95+Math.sin(t*2.4)*.05,C=at(M,0,y,0,.27,.27,.27,t*1.4);put('cyl',at(C,0,0,0,1.4,.4,1.4),'#ffc21a',0,1);for(let i=0;i<6;i++){const a=i*PI/3;put('cone',at(C,Math.cos(a)*.57,.12,Math.sin(a)*.57,.5,.8,.4,PI/2-a),'#ffd84a',0,1);put('sph',at(C,Math.cos(a)*.57,.95,Math.sin(a)*.57,.13),'#ff2f5f',4)}}
/* Mr. Goon: runder Ganove auf einer Windhose, mit Melone, Monokel und Zwirbelbart */
const ICOL=['#36c8ff','#ff4a3d','#8f7bff','#ffd23e','#ff6fa8'];
function item(M,k,t){const c=ICOL[k]||'#fff',B=at(M,0,.55+Math.sin(t*3)*.08,0,1,1,1,t*1.8);put('tor',at(M,0,.05,0,.46,.46,.4,0,PI/2),c,4);put('tor',at(M,0,.05,0,.3,.3,.3,0,PI/2),'#ffffff',4);
  if(k==0){put('box',at(B,.05,.14,0,.13,.4,.13,0,0,-.45),c,4);put('box',at(B,-.05,-.14,0,.13,.4,.13,0,0,-.45),c,4);put('box',at(B,0,0,0,.34,.1,.13),c,4)}
  if(k==1){put('sph',at(B,0,-.02,0,.25),c,0,1);for(let i=0;i<8;i++){const a=i*PI/4;put('cone',at(B,Math.cos(a)*.2,-.02+Math.sin(a)*.2,0,.15,.2,.15,0,0,a-PI/2),'#ffb0a0',0,1)}}
  if(k==2){put('sph',at(B,0,.06,0,.27,.22,.1),c,0,1);put('drop',at(B,0,.12,0,.53,.5,.19,0,PI),c,0,1);put('box',at(B,0,.05,.09,.09,.3,.06),'#ffffff',4);put('box',at(B,0,.08,.09,.26,.09,.06),'#ffffff',4)}
  if(k==3)for(const e of[-1,0,1]){put('cyl',at(B,e*.16,-.06,0,.13,.26,.13),'#c98a10',0,1);put('cone',at(B,e*.16,.07,0,.13,.2,.13),c,4)}
  if(k==4){for(const e of[-1,1])put('sph',at(B,e*.11,.08,0,.15,.15,.11),c,0,1);put('drop',at(B,0,.13,0,.47,.46,.24,0,PI),c,0,1)}}
/* Fallschirm für die Landung */
function chute(M,c){put('hemi',at(M,0,2,0,.95,.6,.95),c);for(let i=0;i<6;i++){const a=i*PI/3;put('sph',at(M,Math.cos(a)*.86,2.02,Math.sin(a)*.86,.2,.12,.2),'#ffffff');if(i%2)put('cyl',at(M,Math.cos(a)*.42,1.52,Math.sin(a)*.42,.03,1.15,.03,-a+PI/2,.72),'#fff2d6')}}
function aura(M,k,t,i){const y=.2+i*.17;put('tor',at(M,0,y,0,.52,.52,.32,0,PI/2+Math.sin(t*4+i)*.12,Math.cos(t*4+i)*.12),ICOL[k],4);const a=t*5+i*2;put('sph',at(M,Math.cos(a)*.52,y,Math.sin(a)*.52,.075),'#ffffff',4)}
function goon(M,o){const t=o.t,c=o.charge||0,rage=o.rage;GL3.setFlash(o.flash?1:0);
  for(let i=0;i<6;i++){const u=i/5;put('tor',at(M,Math.sin(t*5+i)*.05,.04+u*.42,Math.cos(t*5+i)*.05,.12+u*.3,.12+u*.3,.45,t*6+i,PI/2+Math.sin(t*4+i)*.1),i%2?'#e9b266':'#fff0c4')}
  const B=at(M,0,.12+Math.sin(t*2)*.05,0,1,1,1,0,.04+c*.12,Math.sin(t*1.4)*.05);
  put('sph',at(B,0,.72,0,.52,.46,.46),'#6a2f6e',0,.4);put('sph',at(B,0,.75,.16,.34,.36,.34),'#fff2d6');for(const e of[-1,1])put('sph',at(B,e*.25,.86,.22,.2,.3,.25,e*.5,0,e*.35),'#4d1f52');
  for(let i=0;i<3;i++)put('sph',at(B,0,.88-i*.16,.505-i*i*.012,.035),'#ffc21a',0,1);
  for(const e of[-1,1])put('cone',at(B,0,1.03,.43,.2,.24,.12,0,.1,e*PI/2),'#43d65a');put('sph',at(B,0,1.03,.46,.06),'#2c9c42');
  const H=at(B,0,1.32,.04,.36,.33,.34);put('sph',H,'#f0a35c',0,.3);put('sph',at(H,0,-.12,1.04,.24,.22,.24),'#e07f45');for(const e of[-1,1])put('sph',at(H,e*1,-.02,0,.16,.25,.14),'#e58e4c');
  eyes(H,.4,.18,.78,1.05,false);
  for(const e of[-1,1]){put('drop',at(H,e*.05,-.4,1,.3,.85,.26,0,0,-e*1.75),'#2a1226');put('tor',at(H,e*.92,-.38,.86,.17,.17,.55,e*.5),'#2a1226')}
  put('tor',at(H,.4,.18,.98,.36,.36,.42,.2),'#ffc21a',0,1);if(c||rage)put('sph',at(H,.4,.18,.98,.3,.3,.08,.2),'#5dff6a',4);
  put('hemi',at(H,0,.5,-.05,.92,.98,.92),'#2f2338',0,.5);put('cyl',at(H,0,.52,-.05,2.7,.13,2.5),'#2f2338',0,.5);put('tor',at(H,0,.66,-.05,.88,.88,.7,0,PI/2),rage?'#ff4a3d':'#43d65a',4);
  put('sph',at(B,-.72,.66+Math.sin(t*3)*.05,.2,.17,.16,.17),'#ffffff');put('sph',at(B,-.6,.76,.28,.07,.1,.07),'#ffffff');
  const C=at(B,.72,.62-Math.sin(t*3)*.05,.3+c*.12,1,1,1,0,c*.9);put('sph',at(C,0,0,0,.17),'#ffffff');put('cyl',at(C,0,.05,0,.07,1.15,.07),'#7a3f1c',0,.6);put('sph',at(C,0,.68,0,.13+c*.07),'#5dff6a',4);put('tor',at(C,0,.58,0,.08,.08,.5,0,PI/2),'#ffc21a',0,1);GL3.setFlash(0)}
function chest(M,open){
  put('box',at(M,0,.42,0,1.6,.84,1.05),'#12a59c',0,.4);put('box',at(M,0,.12,0,1.68,.26,1.13),'#0a7770');
  for(const x of[-.5,.5])put('box',at(M,x,.43,0,.2,.9,1.12),'#ffc21a',0,1);
  const L=at(M,0,.84,-.5,1,1,1,0,-open*1.9);
  put('cyl',at(L,0,.02,.5,1.06,1.62,.96,0,0,PI/2),'#ff3d6e',0,.5);for(const x of[-.5,.5])put('cyl',at(L,x,.02,.5,1.14,.2,1.04,0,0,PI/2),'#ffc21a',0,1);
  put('box',at(L,0,-.02,1.04,.36,.4,.14),'#ffd84a',0,1);put('sph',at(L,0,-.03,1.11,.07),INK);
  if(open>.05)put('box',at(M,0,.8,0,1.4,.12,.86),'#fff2a8',4)}
function crate(M,f){GL3.setFlash(f);put('box',at(M,0,.34,0,.82,.68,.82),'#c47a38');for(const y of[.1,.58])put('box',at(M,0,y,0,.88,.13,.88),'#8a4b20');for(const x of[-.36,.36])for(const z of[-.36,.36])put('box',at(M,x,.34,z,.15,.7,.15),'#8a4b20');put('box',at(M,0,.36,.41,.24,.26,.1),'#ffd23e',0,1);put('sph',at(M,0,.7,0,.2,.07,.2),'#ffd23e',0,.9);GL3.setFlash(0)}
function date(M,t){const y=.36+Math.sin(t*3)*.07,R=at(M,0,y,0,1,1,1,t*2);put('sph',at(R,0,0,0,.17,.23,.17),'#ffc21a',0,1);for(let i=0;i<3;i++)put('sph',at(R,Math.cos(i*2.1)*.09,.25,Math.sin(i*2.1)*.09,.1,.03,.05,-i*2.1,0,.4),'#2f9e52');put('tor',at(M,0,.04,0,.3,.3,.2,0,PI/2),'#fff0a0',4)}

function palm(x,z,h,seed){const M=at(I,x,0,z,1,1,1,seed);let px=0,py=0;for(let i=0;i<7;i++){const u=i/6;px=u*u*.55*h*.3;py=u*h;put('cyl',at(M,px,py,0,.34-.13*u,h/5.4,.34-.13*u,0,0,-u*.28),i%2?'#9b6236':'#85502a')}
  for(let i=0;i<9;i++){const a=i*PI*2/9,L=at(M,px,py+.1,0,1,1,1,a);put('sph',at(L,0,.12,.45,.17,.05,.52,0,-.12),i%2?'#3aa655':'#2b8a47',3);put('sph',at(L,0,-.04,1.15,.14,.045,.5,0,.52),i%2?'#4cba62':'#339a50',3)}
  for(let i=0;i<3;i++)put('sph',at(M,px+Math.cos(i*2.1)*.2,py-.08,Math.sin(i*2.1)*.2,.13),'#a14a1c')}
function cactus(x,z,s){const M=at(I,x,0,z,s);put('sph',at(M,0,.7,0,.24,.8,.24),'#3f9b4f');for(const e of[-1,1]){put('sph',at(M,e*.32,.68+e*.12,0,.24,.11,.11),'#3f9b4f');put('sph',at(M,e*.48,.92+e*.12,0,.12,.33,.12),'#48ab59')}put('sph',at(M,0,1.5,0,.13,.08,.13),'#ff5f95')}
function house(x,z,s,c){const M=at(I,x,0,z,s);put('box',at(M,0,1,0,2.6,2,2.4),c);put('hemi',at(M,0,2,0,1.05,1.1,1.05),'#1fb9ae',0,.8);put('cone',at(M,0,3.05,0,.18,.5,.18),'#ffc21a',0,1);put('box',at(M,0,.65,1.2,.7,1.3,.1),'#5a2030');for(const e of[-1,1]){put('box',at(M,e*.85,1.35,1.2,.4,.55,.08),'#5a2030');put('box',at(M,e*1.1,2.1,1,.35,.4,.35),c)}}

/* Ganze Arena; cell(x,y) liefert das Kartenzeichen */
function arena(cell,N){
  const r=(x,y,k=1)=>{const v=Math.sin(x*127.1+y*311.7+k*74.7)*43758.5;return v-Math.floor(v)};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=cell(x,y),X=x+.5,Z=y+.5;
    if(c!='w')put('cub',at(I,X,-.4,Z,1,.8,1),'#f6bf70',1,0);else put('cub',at(I,X,-.42,Z,1,.3,1),'#0f9c9c',2,1);
    if(c=='w'){for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(cell(x+a,y+b)!='w'&&x+a>=0&&x+a<N)for(let i=0;i<3;i++){const s=.11+.07*r(x,y,i+a*3+b*7);put('sph',at(I,X+a*.52+(b?(i-1)*.33:0),0,Z+b*.52+(a?(i-1)*.33:0),s*1.25,s*.8,s),i%2?'#c9b196':'#a98c74')}if(r(x,y)>.45)put('sph',at(I,X+.2,-.25,Z,.22,.02,.2),'#3aa655')}
    if(c=='#'){const same=(a,b)=>x+a>=0&&y+b>=0&&x+a<N&&y+b<N&&cell(x+a,y+b)=='#';
      put('box',at(I,X,.38,Z,1.02,.86,1.02),r(x,y)>.5?'#d9693c':'#cf5f35');put('box',at(I,X,.84,Z,1.1,.16,1.1),'#f09a62');put('box',at(I,X,.08,Z,1.08,.18,1.08),'#9c3b22');
      for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])put('box',at(I,X+a*.38,.98,Z+b*.38,.26,.2,.26),'#ffb47c');
      if(!same(0,1)){const v=r(x,y,3);if(v<.4){put('box',at(I,X,.3,Z+.5,.34,.5,.08),'#4d1730');put('cyl',at(I,X,.55,Z+.5,.34,.08,.34,0,PI/2),'#4d1730')}
        else if(v<.7){for(let i=0;i<4;i++)put('box',at(I,X-.36+i*.24,.6,Z+.68,.25,.06,.5,0,.45),i%2?'#ffffff':'#12a59c');put('box',at(I,X,.25,Z+.52,.5,.36,.06),'#4d1730')}
        else for(const e of[-.22,.22])put('box',at(I,X+e,.48,Z+.5,.17,.28,.07),'#4d1730')}}
    if(c=='b'){for(let i=0;i<11;i++){const a=i*2.4+r(x,y)*6,d=.1+.36*Math.sqrt(i/11),h=.75+.4*r(x,y,i);put('drop',at(I,X+Math.cos(a)*d,-.06,Z+Math.sin(a)*d,.36,h,.36,a,.12,Math.cos(a)*-.28),['#2f8f4e','#3fa65a','#58bb5c','#277a48'][i%4],3)}
      put('sph',at(I,X,.12,Z,.5,.2,.5),'#23693f',3);if(r(x,y,5)>.62)for(let i=0;i<2;i++)put('sph',at(I,X+.3-i*.5,.72,Z+.2,.08),'#ff5f95',3)}
    if(c=='.'&&r(x,y,8)>.93)put('sph',at(I,X+.3,.02,Z-.2,.12,.07,.1),'#c9a07a')}
  /* Rand und Umland */
  for(const[x,z,w,d]of[[N/2,-20.02,N+80,40],[N/2,N+20.02,N+80,40],[-20.02,N/2,40,N],[N+20.02,N/2,40,N]])put('cub',at(I,x,-.44,z,w,.8,d),'#eeb062',1,0);
  for(let i=0;i<=N;i++)for(const[x,z]of[[i,-.3],[i,N+.3],[-.3,i],[N+.3,i]]){const h=z<0||z>N;put('box',at(I,x,.16,z,h?1.02:.62,.42,h?.62:1.02),i%2?'#b84d2b':'#c65a34');if(i%3==0){put('box',at(I,x,.42,z,.5,.5,.5),'#e68453');put('sph',at(I,x,.74,z,.16),'#ffd23e',0,.9)}}
  for(let i=0;i<N*1.3;i++){const a=i*2.399,q=N*.79+r(i,1)*N*.35,x=N/2+Math.cos(a)*q,z=N/2+Math.sin(a)*q;if(x>-1.6&&x<N+1.6&&z>-1.6&&z<N+1.6)continue;const v=r(i,2);
    if(v<.45)palm(x,z,2.2+r(i,3)*1.2,a);else if(v<.7)cactus(x,z,1+r(i,4)*.5);else put('sph',at(I,x,-.4,z,3+v*2,1.5,2.4),'#f0b466',5)}
  for(let i=0;i<=N/3.25;i++){const a=i*3.25;palm(a,-1.9-r(i,6)*1.5,2+r(i,7),i);if(i%2)palm(-1.9-r(i,8),a,2.2+r(i,9),i*2);else palm(N+1.9+r(i,8),a,2.2+r(i,9),i*3)}
  house(4,-4.6,1.15,'#f2a566');house(11,-5.4,1.4,'#e88a52');house(19,-4.8,1.2,'#f4b27a');if(N>30){house(30,-5,1.3,'#e88a52');house(39,-4.7,1.1,'#f2a566');house(46,-5.2,1.35,'#f4b27a')}}

function stage(){
  put('cub',at(I,0,-.62,-8,60,.5,40),'#f2b765',5,0);
  for(const[x,z,a,b,c]of[[-10,-16,9,2.3,'#eda557'],[9,-18,11,2.7,'#e8994b'],[0,-24,16,2.4,'#de8640'],[13,-9,6,1.2,'#f2b260'],[-12,-7,6,1,'#f4b966']])put('sph',at(I,x,-.6,z,a,b,a*.5),c,5,0);
  palm(-2.6,-2.6,2.9,3.1);palm(3.1,-3.4,3.4,.4);palm(-5.4,-6,3.2,2.6);cactus(2,-1.7,.62);cactus(-1.9,-1.1,.42);house(-6.4,-11,1.2,'#f2a566');house(5.6,-10,1.35,'#e88a52');
  put('cyl',at(I,0,-.3,0,2.3,.34,2.3),'#b84d2b');put('cyl',at(I,0,-.1,0,2,.2,2),'#ee8a55');put('tor',at(I,0,-.02,0,.93,.93,.35,0,PI/2),'#ffd23e',0,.9);
  for(let i=0;i<9;i++)put('sph',at(I,Math.cos(i*2.4)*(1.6+i*.2),-.36,Math.sin(i*2.4)*(1.3+i*.1),.12+.05*(i%3),.09,.1),'#c9a07a')}
return{chute,item,aura,goon,owner,hero,chest,crate,date,arena,stage}})();
