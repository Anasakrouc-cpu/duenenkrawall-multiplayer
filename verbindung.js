/* Verbindet das Spiel mit dem eigenen Server. Jeder Spieler bekommt beim ersten Besuch eine zufällige Kennung auf seinem Gerät – kein Passwort, keine E-Mail. */
(()=>{
const mem={},LS={get:k=>{try{return localStorage[k]??mem[k]}catch(e){return mem[k]}},set:(k,v)=>{mem[k]=v;try{localStorage[k]=v}catch(e){}}};
const rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>'abcdefghijklmnopqrstuvwxyz234567'[b&31]).join('');
let token=LS.get('dk_token');if(!token){token=rnd(40);LS.set('dk_token',token)}
const h=location.hash.match(/^#besitzer=(.+)$/);if(h){LS.set('dk_key',decodeURIComponent(h[1]));history.replaceState(null,'',location.pathname)}
const peer=rnd(16);let ws=null,up=false,me=null,wait=600,seq=0;const R=new Map(),calls=new Map(),subs=new Map();
let ready;const isMe=new Promise(r=>ready=r),tx=o=>{if(up)ws.send(JSON.stringify(o))};
function room(name){
  let mine={},snap=[],P=new Map(),H=new Set(),known=new Set(),upd=new Set(),q=null,patch={},fr=null;
  const self=()=>Object.freeze({peer,by:me?.id??null,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:Object.freeze({...mine}),updatedAt:Date.now()});
  const fire=()=>{snap=Object.freeze([self(),...P.values()]);if(fr)return;fr=setTimeout(()=>{fr=null;const j=snap.filter(p=>!known.has(p.peer)),l=[...known].filter(x=>x!==peer&&!P.has(x)).map(p=>({peer:p,presence:{}}));known=new Set(snap.map(p=>p.peer));const c={peers:snap,joined:j,left:l,updated:snap.filter(p=>upd.has(p.peer))};upd.clear();for(const f of[...H])f(c)},16)};
  const flush=()=>{q=null;if(!up)return;const d=patch;patch={};if(Object.keys(d).length)tx({t:'p',r:name,d})};
  const o={name,
    presence(x){const n={...mine};for(const k in x)if(x[k]==null)delete n[k];else n[k]=x[k];mine=n;for(const k in x)patch[k]=x[k]??null;q??=setTimeout(flush,33);upd.add(peer);fire();return Promise.resolve()},
    peers:()=>snap,onPeers(f){H.add(f);known=new Set();fire();return()=>H.delete(f)},connected:()=>up,
    leave(){R.delete(name);H.clear();clearTimeout(q);tx({t:'leave',r:name});return Promise.resolve()},
    _in(l){P=new Map(l.map(([p,by,d])=>[p,mk(p,by,d)]));patch={...mine};q??=setTimeout(flush,33);fire();o._ok?.()},
    _p(p,by,d){const a=P.get(p),n={...(a?.presence||{})};for(const k in d)if(d[k]===null)delete n[k];else n[k]=d[k];P.set(p,mk(p,by,n));upd.add(p);fire()},
    _bye(p){P.delete(p);fire()},_down(){fire()}};
  const mk=(p,by,d)=>Object.freeze({peer:p,by,isMe:by===me?.id,sameTab:false,kind:'viewer',guest:false,presence:Object.freeze({...d}),updatedAt:Date.now()});
  fire();return o}
const lobby=room('');R.set('',lobby);
lobby.join=name=>new Promise((ok,no)=>{const o=room(name);R.set(name,o);const t=setTimeout(()=>{R.delete(name);no({code:'upstream_error'})},8000);o._ok=()=>{clearTimeout(t);o._ok=o._no=null;ok(o)};o._no=c=>{clearTimeout(t);R.delete(name);no({code:c})};tx({t:'join',r:name})});
const ask=o=>new Promise((ok,no)=>{const n=++seq,t=setTimeout(()=>{calls.delete(n);no(Error('keine Antwort'))},8000);calls.set(n,m=>{clearTimeout(t);m.e?no(Error('nicht erlaubt')):ok(m.v)});tx({...o,n})});
const snapOf=v=>({exists:v!=null,data:()=>v??undefined,metadata:{fromCache:false}});
const db={doc:k=>({get:async()=>snapOf(await ask({t:'get',k})),set:v=>ask({t:'set',k,v}),onSnapshot(f){subs.set(k,[...(subs.get(k)||[]),f]);tx({t:'sub',k});return()=>subs.set(k,subs.get(k).filter(x=>x!==f))}})};
function open(){ws=new WebSocket((location.protocol=='https:'?'wss://':'ws://')+location.host+'/ws');
  ws.onopen=()=>ws.send(JSON.stringify({t:'hi',token,peer,key:LS.get('dk_key')||''}));
  ws.onmessage=e=>{const m=JSON.parse(e.data),r=R.get(m.r);
    if(m.t=='me'){me=m;up=true;wait=600;ready(m);for(const n of R.keys())if(n)tx({t:'join',r:n});for(const k of subs.keys())tx({t:'sub',k})}
    else if(m.t=='in')r?._in(m.l);else if(m.t=='p')r?._p(m.p,m.by,m.d);else if(m.t=='bye')r?._bye(m.p);else if(m.t=='full')r?._no?.('limit_reached');
    else if(m.t=='got'){calls.get(m.n)?.(m);calls.delete(m.n)}else if(m.t=='doc')for(const f of subs.get(m.k)||[])f(snapOf(m.v))};
  ws.onclose=()=>{up=false;for(const r of R.values())r._down();setTimeout(open,wait);wait=Math.min(8000,wait*1.7)}}
open();
window.claude={use:async n=>{await isMe;return n=='room'?lobby:n=='db'?db:n=='user'?{id:async()=>me.id,isOwner:async()=>me.owner}:null}};
/* „Freunde einladen“ teilt einfach die Adresse */
addEventListener('DOMContentLoaded',()=>{for(const s of document.querySelectorAll('claude-share')){s.hidden=false;const b=s.querySelector('button');b.textContent='Link zum Spiel teilen';b.onclick=async()=>{const url=location.origin+'/';try{if(navigator.share)await navigator.share({title:'Dünenkrawall',url});else{await navigator.clipboard.writeText(url);b.textContent='Link kopiert!'}}catch(e){if(e.name!='AbortError')b.textContent=url}}}})
})();
