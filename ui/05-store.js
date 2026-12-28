/* ---------- 不靠服务器的版本（GitHub Pages、直接双击打开）：战绩存在这台设备的浏览器里 ---------- */
const LS=!window.claude&&!NET,DEMO=LS&&/[?&]demo\b/.test(location.search),LK='riichi-scorebook/',OT=LS?'别的窗口':'别的手机';
// 每个雀士、每场对局各存一条，写一场不用动别的。mem 有值时只放在内存里（演示用）
const FULL='这台设备留给网页的存储空间满了，新的内容存不上。已有的战绩都还在，请先到“设置”的“备份”里下载一份，再清理浏览器里别的网站数据。';
function lsDb(mem){
  // last：每条记录上次交给页面时的原文。标签页被系统冻住会错过通知，写之前比一下，别处改过就不写，不会盖掉别处记的
  const subs=[],T=['players/','games/','settings/'],last=new Map();let held=0;
  const keys=c=>(mem?[...mem.keys()]:Object.keys(localStorage).filter(k=>k.startsWith(LK)).map(k=>k.slice(LK.length))).filter(k=>k.startsWith(c)).sort();
  const raw=p=>(mem?mem.get(p):localStorage.getItem(LK+p))??null,rd=s=>{try{const v=JSON.parse(s);return v&&typeof v=='object'?v:null}catch{return null}};
  const wr=(p,d)=>{const c=p.split('/')[0],s=d&&JSON.stringify(d);if(raw(p)!==(last.get(p)??null)){fire(c);throw{code:'conflict'}}if(d&&c=='games'&&!good(d))throw{code:'bad'};
    if(mem)s?mem.set(p,s):mem.delete(p);else try{s?localStorage.setItem(LK+p,s):localStorage.removeItem(LK+p);if(err==FULL)err=''}catch{err=FULL;if(!held)setTimeout(()=>toast('没有存上，存储空间满了。刚才填的还在，先去备份',['go','<span class="nb">去备份</span>','rules-b'],15000));throw{code:'quota_exceeded'}}
    s?last.set(p,s):last.delete(p);if(!held)try{fire(c)}catch(e){setTimeout(()=>{throw e})}if(!mem)stay()}; // 已经存上了，画面出错不能说成没存上
  // 读不懂的也交出去，页面会算进“内容不完整”，备份时带上原文
  const fire=c=>{for(const[k,f]of subs)if(!c||k==c){for(const x of[...last.keys()])if(x.startsWith(k+'/'))last.delete(x);f({docs:keys(k+'/').map(x=>{const s=raw(x),d=rd(s)||{raw:s};last.set(x,s);return{id:x.slice(k.length+1),data:()=>d}}),metadata:{fromCache:false}})}};
  // 另一个标签页记了一局，这边跟着变
  if(!mem)addEventListener('storage',e=>{if(e.key===null)return fire();const p=e.key.startsWith(LK)&&e.key.slice(LK.length);if(p&&T.some(t=>p.startsWith(t)))fire(p.split('/')[0])});
  // 回到前台时对一遍，补上冻住期间错过的
  const wake=()=>{if(document.visibilityState=='visible')for(const c of new Set(subs.map(x=>x[0]))){const k=keys(c+'/');if(k.some(x=>raw(x)!==last.get(x))||[...last.keys()].filter(x=>x.startsWith(c+'/')).length!=k.length)fire(c)}};
  if(!mem){document.addEventListener('visibilitychange',wake);addEventListener('pageshow',e=>e.persisted&&wake())}
  return{doc:p=>({set:async d=>wr(p,d),update:async d=>{const o=rd(raw(p));if(!o){fire(p.split('/')[0]);throw{code:'conflict'}}wr(p,{...o,...d})},delete:async()=>wr(p,null)}),collection:c=>({onSnapshot:f=>{subs.push([c,f]);queueMicrotask(()=>fire(c))}}),
    hold:async f=>{held++;try{return await f()}finally{held--;fire()}}}} // 一次写很多条时，最后只重画一遍
// 存满了也要能打开：已经有战绩，就让人看、让人备份
const lsOk=()=>{try{localStorage.setItem(LK+'~t','1');localStorage.removeItem(LK+'~t');return true}catch{try{if(!Object.keys(localStorage).some(k=>k.startsWith(LK)&&k[LK.length]!='~'))return false;err=FULL;return true}catch{return false}}};
// 请浏览器别在空间紧张时清掉战绩。火狐会弹窗问，就不主动要了
let asked=false;const stay=()=>{if(asked)return;asked=true;if(!/Firefox/.test(navigator.userAgent))navigator.storage?.persist?.().catch(()=>{})};
async function demoDb(){await new Promise((r,j)=>{const e=document.createElement('script');e.src='demo.js';e.onload=r;e.onerror=j;document.head.append(e)});return lsDb(new Map(Object.entries(window.demoData()).map(([k,v])=>[k,JSON.stringify(v)])))}

/* 备份：存成一个文件，换手机、换浏览器时导回来 */
const bkGet=()=>{try{return JSON.parse(localStorage.getItem(LK+'~bk'))||{n:0,t:0}}catch{return{n:0,t:0}}};
const bkLeft=()=>{if(!LS||DEMO)return 0;const{n,ids}=bkGet(),l=done();return Array.isArray(ids)?l.filter(g=>!ids.includes(g.id)).length:Math.max(0,l.length-n)};
let lame=[];const bkTxt=()=>JSON.stringify({players,games:[...games,...lame],settings:conf}); // lame：内容不完整、没有显示的对局，也带上
async function bkSave(){if(LS&&INAPP)return toast('这个 App 里存不了文件。复制完整备份，再贴到别处保存',['json','<span class="nb">复制</span>'],12000);
  const r=await dls.save({filename:`日麻战绩本备份 ${day(Date.now())}.json`,data:new Blob([bkTxt()],{type:'application/json'})}).then(()=>true,e=>{if(e?.code!='declined')toast('没有存成，请改用“复制完整备份”');return false});
  if(r&&LS&&!DEMO)try{const l=done();localStorage.setItem(LK+'~bk',JSON.stringify({n:l.length,ids:l.map(g=>g.id),t:Date.now()}))}catch{}}
// 外面来的对局（链接、备份）先过这一关：套得太深、数字大得离谱、同一个人坐两家的不要，文字的类型不对就当没写。认不得的字段留着，以后的版本多记的东西才不会丢
const wild=(x,n=9)=>typeof x=='number'?Math.abs(x)>1e13:!!x&&typeof x=='object'&&(!n||Object.values(x).some(y=>wild(y,n-1))),txt=(x,n)=>typeof x=='string'?x.slice(0,n):'',nameIn=x=>txt(x,200).replace(/\s+/g,' ').trim().slice(0,40);
function fit(g){if(!g||typeof g!='object'||wild(g)||!good(g)||new Set(g.seats).size<g.mode||(g.rounds||[]).length>200)return null;const r=g.rule;
  return{...g,len:g.len=='east'?'east':'south',status:g.status=='live'?'live':'done',note:txt(g.note,400),...(g.ri?{ri:Array.isArray(g.ri)?[...new Set(g.ri)].filter(i=>Number.isInteger(i)&&i>=0&&i<g.mode):[]}:{}),rule:{...r,name:txt(r.name,60)||'自定义',tie:r.tie=='split'?'split':'seat',kiri:!!r.kiri,dbl:!!r.dbl},rounds:(g.rounds||[]).map(q=>({...q,note:txt(q.note,400)}))}}

/* 把一场做成链接：内容压缩后放在网址的 # 后面，不经过任何服务器。对方打开就能看，也能存进自己的本子。
   开头一个字是写法：c 是 core.js 里的短写法，z 是压缩过的 JSON，j 是没压缩的。以前发出去的 z、j 一直要能打开 */
const b64=u=>{let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},unb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
// 一场最多几十 KB。解开后大得不像话的（压缩炸弹）读到一半就停
const flow=async(u,T)=>{const r=new Blob([u]).stream().pipeThrough(new T('deflate-raw')).getReader(),a=[];for(let n=0;;){const{done,value:v}=await r.read();if(done)return new Uint8Array(await new Blob(a).arrayBuffer());if((n+=v.length)>3e5){r.cancel().catch(()=>{});throw 0}a.push(v)}};
// 一场是 #s-c…；一晚几场是 #s-d…，每场一段，中间用点隔开。没打完、交给别的手机接着记的是 #s-e…，见 57-pass.js
const url0=()=>location.origin+location.pathname,link1=(...l)=>{const s=l.map(g=>gameIn(g.seats.map(nm),g));return s.every(Boolean)&&url0()+(l.length>1?'#s-d':'#s-c')+s.join('.')};
// 去掉记下的牌：比较两份时不算不一样（对方可能是旧版本，没有这一项），二维码装不下时也先舍掉它
const bare=g=>({...g,rounds:(g.rounds||[]).map(r=>Array.isArray(r.w)?{...r,w:r.w.map(({tl,...w})=>w)}:r)});
// 换成对方那一份时，前面几局这里记过牌、那边没有的，补回去
const fillTl=(d,o)=>({...d,rounds:(d.rounds||[]).map((r,i)=>{const q=o.rounds?.[i],s=x=>JSON.stringify(tidy(bare({rounds:[x]})));return Array.isArray(r.w)&&q?.w&&s(r)==s(q)?{...r,w:r.w.map((w,j)=>!w.tl&&q.w[j].tl?{...w,tl:q.w[j].tl}:w)}:r})});
async function pack(...l){return link1(...l)||packJ(l)}
async function packJ(l){const o=l.map(g=>({p:g.seats.map(nm),g:{...g,seats:g.seats.map((_,i)=>i)}})),u=new TextEncoder().encode(JSON.stringify({v:1,...(l.length>1?{l:o}:o[0])}));let z;try{z='z'+b64(await flow(u,CompressionStream))}catch{z='j'+b64(u)}return url0()+'#s-'+z}
const strip2=({status,ri,...g})=>g,okId=x=>typeof x=='string'&&/^[\w-]{1,64}$/.test(x);
let guest=null; // 正在看的、别人发来的几场：gs 是对局，g 是点开的那一场（只有一场时就是它），k 是网址里的内容
async function openGuest(v){guest={k:v};try{await 0;const s=v.slice(2);if(s.length>4e4)throw 0;const rd=async()=>{const u=unb(s.slice(1));return JSON.parse(new TextDecoder().decode(s[0]=='z'?await flow(u,DecompressionStream):u))},o=/^[cd]/.test(s)?{l:s.slice(1).split('.').map(gameOut)}:s[0]=='e'?liveOut(s):await rd(),l=Array.isArray(o.l)?o.l:[o],P=[];
    if(!l.length||l.length>100)throw 0;
    // 几场里名字一样的就是同一个人；同一桌上的两个同名的人不能并
    const gs=l.map(({p,g:q})=>{const n=p.map(nameIn),at=(x,j)=>{const k=n.indexOf(x)==j?x:x+'\t'+j,i=P.indexOf(k);return i<0?P.push(k)-1:i},g=fit({...q,seats:n.map((x,j)=>'@'+at(x,j)),status:q?.status=='live'&&l.length<2?'live':'done'});if(!g||!okId(g.id)||n.includes(''))throw 0;replay(g);return g});
    if(guest.k==v)guest={k:v,gs:gs.sort((a,b)=>a.ts-b.ts),pl:P.map((x,i)=>({id:'@'+i,name:x.split('\t')[0]}))}}
  catch{if(guest.k==v)guest={k:v,bad:true}}
  if(view().split('/')[0]==v)render()}
// 两部手机都记了的同一场：坐的人和每人的终局点数全都一样，时间差不到半天（任务麻将只认一小时内）
const twK=g=>g.mode+(g.task?'t':'')+g.seats.map((s,i)=>nm(s)+'\t'+g.final[i]).sort().join('\n'),dupOf=(g,ok)=>Array.isArray(g.final)?games.find(q=>q.status=='done'&&(!ok||ok.has(q.id))&&(Math.abs(q.ts-g.ts)<(g.task?36e5:432e5)||(q.nt||g.nt)&&dkey(q.ts)==dkey(g.ts))&&twK(q)==twK(g)):null,
  kept=g=>games.find(q=>q.id==g.id&&q.status=='done')||dupOf(g,new Set(games.map(q=>q.id).filter(i=>!guest?.gs?.some(x=>x.id==i))));
const isGu=g=>!!guest?.gs?.includes(g),GG=id=>{const u=guest?.gs?.find(g=>g.id==id);return u&&view().startsWith('s-')?u:games.find(g=>g.id==id)||u}; // 正在看别人发来的，就先认链接里那一份
// 贴进来的旧账多半只写了日期（nt）：不显示编出来的时刻，写是那天的第几场
const nth=g=>(isGu(g)?guest.gs:done()).filter(q=>dkey(q.ts)==dkey(g.ts)&&(q.ts<g.ts||q.id==g.id)).length,hmg=g=>g.nt?`第 ${nth(g)} 场`:hm(g.ts),hmng=g=>g.nt?hmg(g):hmn(g.ts);
function vGuest(h){const[v,at]=h.split('/');if(guest?.k!=v){openGuest(v);return['<p class="crumb">正在打开朋友发来的对局…</p>','']}
  if(!guest.gs)return guest.bad?lost('这个链接打不开',v[2]=='z'&&!window.DecompressionStream?'这台手机的系统太旧，请朋友改发战绩图':'可能复制时少了一截，请朋友再发一次','play','去我的战绩本'):['<p class="crumb">正在打开朋友发来的对局…</p>',''];
  const gs=guest.gs,g=gs.length<2?gs[0]:gs[+at],x=s=>s.replace(/<a href="#p-[^"]*">/g,'<a>').replace(/(class="ln" )?(href="#|data-v=")g-([\w-]+)"/g,(m,ln,a,id)=>{const i=gs.findIndex(g=>g.id==id);return ln||i<0?m:`${a}${v}/${i}"`}).replace('自己也记一本</a></span>',INAPP?`$&<p class="dim">在这个 App 里存的可能留不住。想长期存，先${outB?'':MENU+'，'}用浏览器打开这一页再存。</p>${outB}`:'$&');
  if(g?.status=='live')return vTake(g);
  if(at&&g){const[b,m]=vGame(g);return[x(b).replace('<a href="#log">记录</a>',`<a href="#${v}">这 ${gs.length} 场</a>`),x(m)]}
  if(g){const[b,m]=vGame(g);return[x(b).replace('<a href="#log">记录</a>','<b class="gs">朋友发来的一场</b>'),x(m)]}
  const d=[...new Set(gs.map(g=>dn(dkey(g.ts))))],no=gs.filter(g=>!kept(g)).length;
  return[`<div class="hd"><div><h2>${gs.length} 场对局</h2><p><span class="nb">朋友发来的</span> <span class="nb">${d.length<2?d[0]:d[0].split(' ')[0]+'到'+d.at(-1).split(' ')[0]}</span></p></div><div class="fan" aria-hidden="true">${T('P')+T('F')+T('C')}</div></div>`,
    `<div class="acts">${no?`<button class="go" data-a="keep">${no<gs.length?`存进另外 ${no} 场`:'存进我的战绩本'}</button>`:'<a class="ln" href="#log">这几场都在我的战绩本里</a>'}${gs.some(g=>!g.task)?'<button data-a="shotgs">生成战绩图</button>':''}<span>${x('<a class="ln" href="#play">自己也记一本</a></span>')}</div><section class="card">${x(sheet(gs))}<p class="dim sm">点一张牌，看那一场的走势和逐局经过。</p></section>`]}
const keepGuest=async id=>{const gs=id?guest.gs.filter(g=>g.id==id):guest.gs,p=guest.pl.filter(p=>gs.some(g=>g.seats.includes(p.id))),m=p.map((x,i)=>({id:uid()+i,name:x.name,ts:Date.now()+i}));if(await restore(JSON.stringify({players:m,games:gs.map(g=>({...g,seats:g.seats.map(s=>m[p.findIndex(q=>q.id==s)].id)}))}),gs[0].status=='live'?'接过来了，接着记':'已存进战绩本')){if(gs[0].status=='live')return true;if(!INAPP)location.hash=gs.length>1?'log':'g-'+(kept(gs[0])||gs[0]).id}}; // 在微信里留在这一页，换到浏览器时网址里还带着这几场
