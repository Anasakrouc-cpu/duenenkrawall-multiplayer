/* Kleine 3D-Engine (WebGL2): wenige Grundformen, tausendfach als Instanzen gezeichnet, mit Sonne und Schatten.
   Einheit: 1 = eine Kachel. x nach rechts, z nach unten (zur Kamera), y nach oben. */
const GL3=(()=>{
const cv=document.getElementById('gl'),gl=cv.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'});
if(!gl)return null;
/* ---------- Matrizen (spaltenweise) ---------- */
const I=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
/* Verschieben, drehen (Y·X·Z), skalieren – relativ zu einem Elternteil */
function at(P,x,y,z,sx=1,sy=sx,sz=sx,ry=0,rx=0,rz=0){
  const cy=Math.cos(ry),S=Math.sin(ry),cx=Math.cos(rx),s=Math.sin(rx),cz=Math.cos(rz),q=Math.sin(rz);
  return mul(P,new Float32Array([(cy*cz+S*s*q)*sx,cx*q*sx,(-S*cz+cy*s*q)*sx,0,(-cy*q+S*s*cz)*sy,cx*cz*sy,(S*q+cy*s*cz)*sy,0,S*cx*sz,-s*sz,cy*cx*sz,0,x,y,z,1]))}
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])};
const ortho=(h,n,f)=>new Float32Array([1/h,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);
const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const look=(e,t)=>{const f=nrm([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),r=nrm(cross([0,1,0],f)),u=cross(f,r);return new Float32Array([r[0],u[0],f[0],0,r[1],u[1],f[1],0,r[2],u[2],f[2],0,-dot(r,e),-dot(u,e),-dot(f,e),1])};

/* ---------- Grundformen ---------- */
function lathe(pr,seg=20){ /* Profil [r,y] von unten nach oben; doppelter Punkt = harte Kante */
  const p=[],n=[],ix=[],L=pr.length;
  for(let i=0;i<L;i++){let a=0,b=0;
    for(const[j,k]of[[i-1,i],[i,i+1]])if(j>=0&&k<L){const dr=pr[k][0]-pr[j][0],dy=pr[k][1]-pr[j][1],l=Math.hypot(dr,dy);if(l>1e-6){a+=dy/l;b-=dr/l}}
    const l=Math.hypot(a,b)||1;for(let s=0;s<=seg;s++){const w=s/seg*Math.PI*2,c=Math.cos(w),d=Math.sin(w);p.push(pr[i][0]*c,pr[i][1],pr[i][0]*d);n.push(a/l*c,b/l,a/l*d)}}
  for(let i=0;i<L-1;i++)for(let s=0;s<seg;s++){const a=i*(seg+1)+s,b=a+seg+1;ix.push(a,b,a+1,a+1,b,b+1)}
  return[p,n,ix]}
function torus(arc,t=.16){const p=[],n=[],ix=[],A=28,B=10;for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){const u=i/A*arc,v=j/B*Math.PI*2,c=Math.cos(v);p.push((1+t*c)*Math.cos(u),(1+t*c)*Math.sin(u),t*Math.sin(v));n.push(c*Math.cos(u),c*Math.sin(u),Math.sin(v))}
  for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=i*(B+1)+j,b=a+B+1;ix.push(a,b,a+1,a+1,b,b+1)}return[p,n,ix]}
function rbox(r,N){const p=[],n=[],ix=[],k=.5-r;
  for(const[a,b,c,s]of[[0,1,2,1],[1,0,2,-1],[1,2,0,1],[2,1,0,-1],[2,0,1,1],[0,2,1,-1]]){const o=p.length/3;
    for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const v=[0,0,0];v[a]=i/N-.5;v[b]=j/N-.5;v[c]=.5*s;
      if(r){const e=x=>{const h=N/2;x=x*N;return Math.sign(x)*(Math.abs(x)>=h-1.01?k+(Math.abs(x)-(h-1))*r:Math.abs(x)/(h-1)*k)};v[a]=e(v[a]);v[b]=e(v[b]);const q=v.map(x=>Math.max(-k,Math.min(k,x))),m=nrm([v[0]-q[0],v[1]-q[1],v[2]-q[2]]);p.push(q[0]+m[0]*r,q[1]+m[1]*r,q[2]+m[2]*r);n.push(...m)}
      else{const m=[0,0,0];m[c]=s;p.push(...v);n.push(...m)}}
    for(let i=0;i<N;i++)for(let j=0;j<N;j++){const A=o+i*(N+1)+j,B=A+N+1;ix.push(A,B,A+1,A+1,B,B+1)}}
  return[p,n,ix]}
const circ=(a,b,k)=>Array.from({length:k+1},(_,i)=>{const w=a+(b-a)*i/k;return[Math.max(0,Math.cos(w)),Math.sin(w)]}),H=Math.PI/2;
const SHAPES={
  sph:lathe(circ(-H,H,12),20),slo:lathe(circ(-H,H,6),9),
  hemi:lathe([[0,0],[1,0],...circ(0,H,8)],22),
  cyl:lathe([[0,-.5],[.45,-.5],[.45,-.5],[.5,-.45],[.5,.45],[.45,.5],[.45,.5],[0,.5]],22),
  cone:lathe([[0,0],[.5,0],[.5,0],[.03,.97],[0,1]],18),
  drop:lathe(Array.from({length:9},(_,i)=>{const t=i/8;return[1.3*Math.sqrt(t)*(1-t),t]}),10),
  tor:torus(Math.PI*2),arc:torus(Math.PI),
  cub:rbox(0,1),box:rbox(.13,4)};
const F=22,G={},SETS={};
for(const k in SHAPES){const[p,n,ix]=SHAPES[k],v=new Float32Array(p.length*2);for(let i=0;i<p.length/3;i++)for(let j=0;j<3;j++){v[i*6+j]=p[i*3+j];v[i*6+3+j]=n[i*3+j]}
  const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);G[k]={vb,ib,n:ix.length}}
function vao(g,buf){const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,g.vb);
  for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(let i=0;i<6;i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,i==5?2:4,gl.FLOAT,false,F*4,i*16);gl.vertexAttribDivisor(2+i,1)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.ib);gl.bindVertexArray(null);return a}

/* ---------- Instanzen sammeln ---------- */
const mk=()=>{const s={};for(const k in G){const buf=gl.createBuffer();s[k]={d:new Float32Array(F*64),n:0,buf,vao:vao(G[k],buf)}}return s};
const dyn=mk();let cur=dyn,tint=null;
const CC={},lin=h=>CC[h]||(CC[h]=[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2)));
/* Material: 0 normal, 1 Sandboden, 2 Wasser, 3 Pflanze (wiegt sich), 4 leuchtet, 5 Sandhügel ohne Muster, 6 Galaxie */
function put(shape,m,color,mat=0,gloss=.15){if(shape=='sph'&&cur!==dyn&&mat!=5)shape='slo';const s=cur[shape];if((s.n+1)*F>s.d.length){const d=new Float32Array(s.d.length*2);d.set(s.d);s.d=d}
  const o=s.n++*F,c=lin(tint&&mat!=1?tint:color);s.d.set(m,o);s.d[o+16]=c[0];s.d[o+17]=c[1];s.d[o+18]=c[2];s.d[o+19]=flash;s.d[o+20]=tint?4:(mat||base);s.d[o+21]=gloss}
let flash=0,base=0;
function build(name,fn){const s=SETS[name]||(SETS[name]=mk());for(const k in s)s[k].n=0;cur=s;fn();cur=dyn;for(const k in s){gl.bindBuffer(gl.ARRAY_BUFFER,s[k].buf);gl.bufferData(gl.ARRAY_BUFFER,s[k].d.subarray(0,s[k].n*F),gl.STATIC_DRAW)}}

/* ---------- Shader ---------- */
const VS=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in mat4 m;layout(location=6) in vec4 c;layout(location=7) in vec2 k;
uniform mat4 VP,LP;uniform float tm;out vec3 w,N;out vec4 C,L;flat out vec2 K;
void main(){vec4 q=m*vec4(p,1.);if(k.x==3.)q.xz+=vec2(sin(tm*1.6+q.x*1.7+q.z),cos(tm*1.3+q.z*1.9))*.07*max(q.y,0.);
w=q.xyz;N=mat3(m)*(n/vec3(dot(m[0].xyz,m[0].xyz),dot(m[1].xyz,m[1].xyz),dot(m[2].xyz,m[2].xyz)));C=c;K=k;L=LP*q;gl_Position=VP*q;}`;
const DITHER=`float bay(vec2 f){ivec2 i=ivec2(f)&3;int b[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(b[i.y*4+i.x])+.5)/16.;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 w,N;in vec4 C,L;flat in vec2 K;out vec4 o;
uniform vec3 eye,sun;uniform float tm,R,sh,mp;uniform vec4 pl;uniform sampler2DShadow SM;${DITHER}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
void main(){
 vec3 n=normalize(N),v=normalize(eye-w),c=C.rgb;float g=K.y;
 if(K.x==3.&&pl.z>.5&&distance(w.xz,pl.xy)<2.1&&bay(gl_FragCoord.xy)>.34)discard;
 if(K.x==1.){bool in_=w.x>0.&&w.z>0.&&w.x<mp&&w.z<mp;
  if(n.y>.5){float a=ns(w.xz*1.3)*.5+ns(w.xz*5.)*.25;c*=.86+.26*a;if(in_&&mod(floor(w.x)+floor(w.z),2.)>.5)c*=.93;
   float r=sin(w.z*9.+sin(w.x*1.7)*1.6+ns(w.xz)*5.);n=normalize(n+vec3(0,0,r*.09*smoothstep(.35,.75,ns(w.xz*.45+7.))));}else c*=vec3(.62,.5,.42);}
 if(K.x==2.){float a=ns(w.xz*2.2+vec2(tm*.35,tm*.2)),b=ns(w.xz*3.7-vec2(tm*.3,-tm*.25));c=mix(c,vec3(.12,.85,.78),smoothstep(.45,.95,a*b*2.4)*.6);c+=vec3(.75)*smoothstep(.985,1.,1.-abs(a-b));n=normalize(vec3(a-.5,3.,b-.5));g=1.;}
 float s=1.;if(sh>.5){vec3 q=L.xyz/L.w*.5+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.){float e=1./2048.;q.z-=.0016;s=0.;for(int i=0;i<4;i++)s+=texture(SM,q+vec3(float(i&1)*1.6-.8,float(i>>1)*1.6-.8,0.)*vec3(e,e,1.));s*=.25;}}
 float d=max(dot(n,sun),0.)*s;vec3 hv=normalize(sun+v);
 vec3 amb=mix(vec3(.46,.27,.2),vec3(.45,.56,.72),n.y*.5+.5)*.78;
 vec3 r=c*(amb+vec3(1.18,1.02,.8)*d*.95);
 r+=vec3(1.,.95,.85)*pow(max(dot(n,hv),0.),mix(18.,70.,g))*g*s*.55;
 if(K.x!=1.&&K.x!=2.&&K.x!=5.&&K.x!=6.)r+=vec3(1.,.86,.66)*pow(1.-max(dot(n,v),0.),3.)*.16;
 if(K.x==6.){vec2 q=gl_FragCoord.xy*.012;float a=ns(q*2.+tm*.12),b=ns(q*4.-tm*.17);vec3 hue=.5+.5*cos(6.283*(a*1.3+tm*.09+n.y*.25+vec3(0.,.33,.67)));r=mix(vec3(.03,.01,.12),hue*vec3(.75,.35,1.),smoothstep(.3,.8,a*.6+b*.5))*(.65+.5*d)+hue*pow(1.-max(dot(n,v),0.),2.)*.9;vec2 st=floor(gl_FragCoord.xy/3.);r+=step(.985,h2(st))*(.5+.5*sin(tm*3.+h2(st+3.)*40.))*1.2;}
 if(K.x==4.)r=c*1.05+.12*pow(max(dot(n,v),0.),4.);
 r=mix(r,vec3(1.),C.a*.75);
 if(R>=0.){vec2 z=w.xz-mp*.5;float l=length(z);float a=atan(z.y,z.x);float u=smoothstep(R,R+.5,l);float q=ns(vec2(a*9.+tm*.9-l*.5,l*1.1-tm*.6))*.6+ns(vec2(a*22.+tm*1.7,l*2.7))*.4;
  r=mix(r,mix(vec3(.42,.12,.07),vec3(.92,.45,.2),q),u*.66);r+=vec3(1.,.72,.35)*smoothstep(.09,.0,abs(l-R))*step(w.y,.2)*.9;}
 o=vec4(pow(clamp(r,0.,1.),vec3(1./2.2)),1.);}`;
const DS=`#version 300 es
precision highp float;in vec3 w;flat in vec2 K;out vec4 o;void main(){if(K.x==2.||K.x==4.)discard;o=vec4(1);}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}}
const PM=prog(VS,FS),PD=prog(VS,DS);
const SZ=2048,tex=gl.createTexture(),fb=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SZ,SZ);
for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,b);
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
const SUN=nrm([-.55,1,.42]);
function all(sets){for(const s of sets)for(const k in s)if(s[k].n){gl.bindVertexArray(s[k].vao);gl.drawElementsInstanced(gl.TRIANGLES,G[k].n,gl.UNSIGNED_SHORT,0,s[k].n)}gl.bindVertexArray(null)}

/* Nur Teile in Kameranähe auf die Grafikkarte legen; neu sortiert wird erst nach etwas Weg */
let shown=0;
function cull(st,[x,z,rx,rz]){const c=st.sph.at;if(c&&Math.abs(c[0]-x)<1.5&&Math.abs(c[1]-z)<1.5&&Math.abs(c[2]-rx)<.5)return;st.sph.at=[x,z,rx];shown=0;
  for(const k in st){const s=st[k];s.all??=[s.d,s.n];const[d,n]=s.all;if(!n)continue;if(s.d===d)s.d=new Float32Array(n*F);let m=0;
    for(let i=0;i<n;i++){const o=i*F,e=Math.max(Math.abs(d[o]),Math.abs(d[o+8]))*.5;if(Math.abs(d[o+12]-x)<rx+e&&Math.abs(d[o+14]-z)<rz+Math.max(Math.abs(d[o+2]),Math.abs(d[o+10]))*.5){s.d.set(d.subarray(o,o+F),m*F);m++}}
    s.n=m;shown+=m*G[k].n/3;gl.bindBuffer(gl.ARRAY_BUFFER,s.buf);gl.bufferData(gl.ARRAY_BUFFER,s.d.subarray(0,m*F),gl.DYNAMIC_DRAW)}}
/* o: {set, view:[x,y,w,h] in Pixeln von unten links, cam:{eye,to,fov}, mid:[x,z], half, R, pl, sh, t} */
function render(o){
  for(const k in dyn){const s=dyn[k];if(!s.n)continue;gl.bindBuffer(gl.ARRAY_BUFFER,s.buf);gl.bufferData(gl.ARRAY_BUFFER,s.d.subarray(0,s.n*F),gl.DYNAMIC_DRAW)}
  if(o.cull)cull(SETS[o.set],o.cull);
  const sets=o.set?[SETS[o.set],dyn]:[dyn],[x,y,w,h]=o.view,t=(o.t||0)%1000;
  gl.enable(gl.DEPTH_TEST);
  let LP=I;
  if(o.sh){const m=o.half,q=2*m/SZ*8,a=Math.round(o.mid[0]/q)*q,b=Math.round(o.mid[1]/q)*q;LP=mul(ortho(m,1,60),look([a+SUN[0]*30,SUN[1]*30,b+SUN[2]*30],[a,0,b]));
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SZ,SZ);gl.disable(gl.SCISSOR_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(PD.p);gl.uniformMatrix4fv(PD.u.VP,false,LP);gl.uniform1f(PD.u.tm,t);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);all(sets);gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  gl.viewport(x,y,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(x,y,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const VP=mul(persp(o.cam.fov,w/h,.5,90),look(o.cam.eye,o.cam.to)),u=PM.u;gl.useProgram(PM.p);
  gl.uniformMatrix4fv(u.VP,false,VP);gl.uniformMatrix4fv(u.LP,false,LP);gl.uniform1f(u.tm,t);gl.uniform3fv(u.eye,o.cam.eye);gl.uniform3fv(u.sun,SUN);gl.uniform1f(u.R,o.R??-1);gl.uniform1f(u.mp,o.size||26);gl.uniform1f(u.sh,o.sh?1:0);gl.uniform4fv(u.pl,o.pl||[0,0,0,0]);gl.uniform1i(u.SM,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
  all(sets);for(const k in dyn)dyn[k].n=0;return VP}
const clear=()=>{gl.disable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)};
let lost=false;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});cv.addEventListener('webglcontextrestored',()=>location.reload());
return{get shown(){return shown},cv,I,at,put,build,render,clear,mul,nrm,cross,get lost(){return lost},setTint(t){tint=t},setFlash(f){flash=f},setBase(b){base=b}}
})();
