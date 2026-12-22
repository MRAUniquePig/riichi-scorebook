/* ---------- 不靠服务器的版本（GitHub Pages、直接双击打开）：战绩存在这台设备的浏览器里 ---------- */
const LS=!window.claude&&!NET,DEMO=LS&&/[?&]demo\b/.test(location.search),LK='riichi-scorebook/',OT=LS?'别的窗口':'别的手机';
// 每个雀士、每场对局各存一条，写一场不用动别的。mem 有值时只放在内存里（演示用）
function lsDb(mem){
  const subs=[],J=x=>JSON.parse(JSON.stringify(x)),T=['players/','games/','settings/'];
  const keys=c=>(mem?[...mem.keys()]:Object.keys(localStorage).filter(k=>k.startsWith(LK)).map(k=>k.slice(LK.length))).filter(k=>k.startsWith(c)).sort();
  const rd=p=>{try{const v=JSON.parse(mem?mem.get(p)??null:localStorage.getItem(LK+p));return v&&typeof v=='object'?v:null}catch{return null}};
  const wr=(p,d)=>{const s=JSON.stringify(d);if(mem)mem.set(p,s);else try{localStorage.setItem(LK+p,s)}catch{throw{code:'quota_exceeded'}}fire(p.split('/')[0]);if(!mem)stay()};
  const fire=c=>{for(const[k,f]of subs)if(!c||k==c)f({docs:keys(k+'/').map(x=>[x,rd(x)]).filter(x=>x[1]).map(([x,d])=>({id:x.slice(k.length+1),data:()=>J(d)})),metadata:{fromCache:false}})};
  // 另一个标签页记了一局，这边跟着变
  if(!mem)addEventListener('storage',e=>{if(e.key===null)return fire();const p=e.key.startsWith(LK)&&e.key.slice(LK.length);if(p&&T.some(t=>p.startsWith(t)))fire(p.split('/')[0])});
  return{doc:p=>({set:async d=>wr(p,d),update:async d=>wr(p,{...rd(p),...d}),delete:async()=>{mem?mem.delete(p):localStorage.removeItem(LK+p);fire(p.split('/')[0])}}),collection:c=>({onSnapshot:f=>{subs.push([c,f]);queueMicrotask(()=>fire(c))}})}}
const lsOk=()=>{try{localStorage.setItem(LK+'~t','1');localStorage.removeItem(LK+'~t');return true}catch{return false}};
// 请浏览器别在空间紧张时清掉战绩。火狐会弹窗问，就不主动要了
let asked=false;const stay=()=>{if(asked)return;asked=true;if(!/Firefox/.test(navigator.userAgent))navigator.storage?.persist?.().catch(()=>{})};
async function demoDb(){await new Promise((r,j)=>{const e=document.createElement('script');e.src='demo.js';e.onload=r;e.onerror=j;document.head.append(e)});return lsDb(new Map(Object.entries(window.demoData()).map(([k,v])=>[k,JSON.stringify(v)])))}

/* 备份：存成一个文件，换手机、换浏览器时导回来 */
const bkGet=()=>{try{return JSON.parse(localStorage.getItem(LK+'~bk'))||{n:0,t:0}}catch{return{n:0,t:0}}};
const bkLeft=()=>LS&&!DEMO?Math.max(0,done().length-bkGet().n):0;
async function bkSave(){const r=await dls.save({filename:`日麻战绩本备份 ${day(Date.now())}.json`,data:new Blob([JSON.stringify({players,games,settings:conf})],{type:'application/json'})}).then(()=>true,e=>{toast('没有存成，请改用“复制完整备份”');return false});
  if(r&&LS&&!DEMO)try{localStorage.setItem(LK+'~bk',JSON.stringify({n:done().length,t:Date.now()}))}catch{}}

/* 把一场做成链接：内容压缩后放在网址的 # 后面，不经过任何服务器。对方打开就能看，也能存进自己的本子 */
const b64=u=>{let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},unb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const flow=async(u,T)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new T('deflate-raw'))).arrayBuffer());
async function pack(g){const u=new TextEncoder().encode(JSON.stringify({v:1,p:g.seats.map(nm),g:{...g,seats:g.seats.map((_,i)=>i)}}));let z;try{z='z'+b64(await flow(u,CompressionStream))}catch{z='j'+b64(u)}return location.origin+location.pathname+'#s-'+z}
const strip2=({status,ri,...g})=>g;
let guest=null; // 正在看的、别人发来的那一场
async function openGuest(v){guest={k:v};try{const s=v.slice(2);if(s.length>4e4)throw 0;const u=unb(s.slice(1)),o=JSON.parse(new TextDecoder().decode(s[0]=='z'?await flow(u,DecompressionStream):u)),n=o.p,g={...o.g,seats:n.map((_,i)=>'@'+i),status:'done'};
    if(!/^[\w-]{1,64}$/.test(g.id)||n.length!=g.mode||n.some(x=>typeof x!='string'||!x.trim())||!Array.isArray(g.rounds)||!good(g))throw 0;
    replay(g);if(guest.k==v)guest={k:v,g,pl:n.map((x,i)=>({id:'@'+i,name:x.slice(0,40)}))}}
  catch{if(guest.k==v)guest={k:v,bad:true}}
  if(view()==v)render()}
const GG=id=>games.find(g=>g.id==id)||(guest?.g?.id==id?guest.g:undefined);
function vGuest(v){if(guest?.k!=v){openGuest(v);return['<p class="crumb">正在打开朋友发来的对局…</p>','']}
  if(!guest.g)return guest.bad?['<div class="hd"><div><h2>这个链接打不开</h2><p>可能复制时少了一截。请朋友再发一次。</p></div></div>','<a class="ln" href="#play">去我的战绩本</a>']:['<p class="crumb">正在打开朋友发来的对局…</p>',''];
  const[b,m]=vGame(guest.g),x=s=>s.replace(/<a href="#p-[^"]*">/g,'<a>');return[x(b).replace('<a href="#log">记录</a>','<b class="gs">朋友发来的一场</b>'),x(m)]}
const keepGuest=async()=>{const{g,pl:p}=guest,m=p.map((x,i)=>({id:uid()+i,name:x.name,ts:Date.now()+i}));if(await restore(JSON.stringify({players:m,games:[{...g,seats:m.map(x=>x.id)}]})))location.hash='g-'+g.id};
