{
const $=s=>document.querySelector(s),app=$('#app'),band=$('#band');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nbs=t=>esc(t).replace(/[^，]+，?/g,'<span class="nb">$&</span>'); // 只在逗号处换行，逗号跟着前面
// 一段话最后一行别只剩一两个字。新浏览器有 text-wrap:pretty；不认的，画完把句尾几个字绑在一起
const oldW=!window.CSS?.supports?.('text-wrap','pretty'),tieEnd=()=>{if(oldW)for(const r of[band,app])for(const e of r.querySelectorAll('p,dd,li,small,.sm,.dim,.kmu>span')){const t=e.lastChild,m=t?.nodeType==3&&t.data.length>5&&t.data.match(/[^\s，。；：、（）“”][^，。；：、（）“”]{1,5}[。！？）”：]*\s*$/);if(m?.index&&!/[\ud800-\udfff\u200d\ufe0f]/.test(t.data.slice(m.index-1))&&!/flex|grid/.test(getComputedStyle(e).display)){const n=t.splitText(m.index),s=document.createElement('span');s.className='nb';n.replaceWith(s);s.append(n)}}};
const nf=x=>(Number(x)||0).toLocaleString('en-US').replace('-','−'),sg=(x,d=1)=>{const v=+(Math.abs(x)+1e-9).toFixed(d);return(v?x>0?'+':'−':'')+v.toFixed(d)},sn=x=>x?(x>0?'+':'')+nf(x):'0',cls=x=>(x=Math.round(x*10))<0?'neg':x>0?'pos':'';
// 全角数字、各种负号都认
const nz=x=>String(x??'').normalize('NFKC').replace(/[−–—]/g,'-');
const pc=(a,b)=>b?(100*a/b+1e-9).toFixed(1)+'%':'—',av=(a,b,d=0)=>b?(a/b+1e-9).toFixed(d):'—';
const uid=()=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const pad=x=>String(x).padStart(2,'0'),day=t=>{const d=new Date(t);return`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`},hm=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
// 零点到五点算前一天的牌局，时间前面写明“深夜”
const hmn=t=>(new Date(t).getHours()<5?'深夜 ':'')+hm(t);
const CUT=5*36e5,dkey=t=>day(t-CUT); // 凌晨 5 点前算前一天，一晚的牌局不会被拆开
const dn=k=>{const[y,m,d]=k.split('-').map(Number),w='日一二三四五六'[new Date(y,m-1,d).getDay()];return`${y==new Date().getFullYear()?'':y+'年'}${m}月${d}日 周${w}`};
// 麻将牌：图案在 tiles.css，代码 1m–9m 1p–9p 1s–9s、E S W N（风）、P F C（白发中）
const T=c=>`<span class="tl"><i class="t${c}"></i></span>`,wind=i=>T('ESWN'[i]),BK='<span class="tl bk"></span>';

/* ---------- 共享数据 ---------- */
// 在 claude.ai 里用它的数据库；由 server.mjs 打开时（地址是 /t/钥匙/）用下面这一套，不需要账号
const NET=!window.claude&&/^\/t\/[\w-]+\/$/.test(location.pathname);let online=0;
function netDb(){
  const D=Object.create(null),subs=[],J=x=>JSON.parse(JSON.stringify(x));let es,seen=0,ready=false,down=0,dead=false,nap=0;const gone=new Map(); // gone：删掉时的版本号，迟到的回应不能把它变回来
  const fire=c=>{if(ready)for(const[k,f]of subs)if(!c||k==c)f({docs:Object.keys(D).filter(x=>x.startsWith(k+'/')).sort().map(x=>({id:x.slice(k.length+1),data:()=>J(D[x].d)})),metadata:{fromCache:false}})};
  const up=()=>{clearTimeout(down);down=0;if(err){err='';soft()}},lost=()=>{down||=setTimeout(()=>{err='和记分服务断开了，正在重新连接。请确认网络正常，开着服务的电脑没有休眠。';soft()},4000)};
  const open=()=>{es?.close();seen=Date.now();es=new EventSource('api/live');const on=(n,f)=>es.addEventListener(n,e=>{seen=Date.now();f(JSON.parse(e.data))});
    on('all',a=>{for(const k in D)delete D[k];Object.assign(D,a);ready=true;up();fire()});
    on('doc',({k,v,d})=>{if((D[k]?.v||0)>=v&&v||gone.get(k)>v)return;if(d)D[k]={v,d};else{delete D[k];if(v)gone.set(k,v)}fire(k.split('/')[0])});
    on('ping',n=>{online=n;for(const e of document.querySelectorAll('[data-on]'))e.textContent=n>1?n+' 台在线':'邀请朋友'});
    const me=es;es.onerror=()=>{lost();if(me.readyState==2)setTimeout(async()=>{if(es!=me)return;
      if((await fetch('api/links').catch(()=>null))?.status==404){dead=true;clearTimeout(down);err='这个链接已经换了，请找记分的朋友要一次新链接。';return soft()}open()},3000)}};
  const stale=n=>{if(!dead&&document.visibilityState=='visible'&&Date.now()-seen>n){lost();open()}};
  setInterval(()=>stale(40000),10000);
  // 同一个浏览器对一个网址最多连六条，每条推送占一条。藏在后面的标签页过半分钟就先断开，回到前台再连，不然第七个标签页打不开
  document.addEventListener('visibilitychange',()=>{clearTimeout(nap);if(document.visibilityState=='hidden')nap=setTimeout(()=>{es?.close();es=null;clearTimeout(down);down=0},30000);else if(es)stale(20000);else if(!dead)open()});addEventListener('online',()=>stale(0));
  // 网络不稳时回应可能丢了，其实已经存上。每次写入带一个编号 rid，重发时服务端认得出是同一次，不会存两遍。服务端重启过就靠内容比：得到 409，内容又正好一样，也算成功
  const send=async(p,op,data)=>{const base=D[p]?.v||0,rid=uid()+uid(),c=p.split('/')[0],want=op=='delete'?null:op=='set'?J(data):{...D[p]?.d,...J(data)},put=(v,d)=>{if(d)D[p]={v,d};else delete D[p];fire(c)};
    for(let k=0;;k++){let r,x;
      try{r=await fetch('api/doc/'+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,base,data,rid}),signal:AbortSignal.timeout?.(8000)});x=await r.json().catch(()=>({}))}
      catch{if(k>1)throw{code:'offline'};await new Promise(z=>setTimeout(z,400*(k+1)));continue}
      if(r.status==409){if(!x.d||(D[p]?.v||0)<x.v)put(x.v,x.d);if(k&&same(x.d,want))return;throw{code:'conflict'}}
      if(!r.ok)throw{code:r.status==507?'quota_exceeded':r.status==404?'gone':r.status==400||r.status==413?'bad':'server'};
      if((D[p]?.v||0)==base&&!(gone.get(p)>=x.v))put(x.v,want);return}};
  open();return{doc:p=>({set:d=>send(p,'set',d),update:d=>send(p,'update',d),delete:()=>send(p,'delete')}),collection:c=>({onSnapshot:f=>{subs.push([c,f]);if(ready)fire(c)}})}
}

/* ---------- 状态 ---------- */
let S={mode:4,len:'south',task:false,seats:[],nw:'',live:'',ri:[],hand:null,form:null,fm:0,fl:'',ft:'all',da:'',db:'',fg:'',gp:[],sort:'pt',more:10,del:'',rn:'',nd:null,goal:1,fp:'',mo:'',rd:{},imp:'',fx:'',fix:'',mg:null,two:null,old:null};
let db=null,dls=null,players=null,games=null,conf={},err='',dirty=false,busy=false,fly=null,seen={},diff=false,me='',flip=false,sat=-1,auto=true,shot=null,bad=0;
try{me=localStorage.getItem('me')||''}catch{}
const demoLn=()=>LS&&!DEMO?'<p><a class="ln" href="?demo#rank">先看看记了一个月是什么样</a></p>':'';
const pl=id=>players?.find(p=>p.id==id)||guest?.pl?.find(p=>p.id==id),nm=id=>pl(id)?.name||'已删除',preOf=(n,r)=>PRE[n].findIndex(p=>RK.every(k=>String(p[k]||'')==String(r[k]||''))),
  // 换成雀魂规则之前保存的设置没有 goal，不再沿用
  rule=n=>{const c=conf['r'+n],r=okRule(c,n)&&c.goal!=null?{...c}:defRule(n);return{...r,name:PRE[n][preOf(n,r)]?.name||'自定义'}};
const done=()=>games.filter(g=>g.status=='done').sort((a,b)=>a.ts-b.ts),lives=()=>games.filter(g=>g.status=='live').sort((a,b)=>b.ts-a.ts);
const okGame=g=>(g.mode==3||g.mode==4)&&Array.isArray(g.seats)&&g.seats.length==g.mode&&g.seats.every(x=>typeof x=='string')&&Number.isFinite(g.ts)&&okRule(g.rule,g.mode)&&(g.task==null||(g.mode==4&&okTask(g.task)&&g.task.length>0))&&(g.rounds||[]).every(r=>okRound(r,g.mode))&&(g.status=='live'||(Array.isArray(g.final)&&g.final.length==g.mode&&g.final.every(Number.isFinite)));
const good=g=>{try{return okGame(g)}catch{return false}};
const kind=g=>g.task?'任务麻将':(g.mode==4?'四麻':'三麻')+(g.len=='east'?'东风':'半庄');
// 第二个参数是提示条上的按钮：[操作, 文字, 参数]
let tt,tAt=0;const toast=(m,act,ms)=>{tAt=Date.now();$('#toast').innerHTML=`<span>${esc(m)}</span>${act?`<button data-a="${act[0]}" data-v="${esc(act[2])}">${act[1]}</button>`:''}`;clearTimeout(tt);tt=setTimeout(()=>$('#toast').textContent='',ms||(act?7000:3600))};
const chip=(a,v,t,on,x='')=>`<button data-a="${a}" data-v="${esc(v)}" aria-pressed="${!!on}" ${x}>${t}</button>`;
const opts=(l,v)=>l.map(([k,t])=>`<option value="${esc(k)}" ${k==v?'selected':''}>${esc(t)}</option>`).join('');
const seg=(...b)=>`<div class="seg">${b.join('')}</div>`;
const view=()=>(location.hash.slice(1)||'play');
// 打不开、找不到的页面：说清楚原因，给一个回去的按钮
const lost=(h,p,v,t)=>[`<div class="hd lost"><div><h2>${h}</h2><p>${p}</p></div><div class="fan" aria-hidden="true">${BK+BK+BK}</div></div>`,`<section class="card"><button class="go" data-a="go" data-v="${v}">${t}</button></section>`];

// 上一笔还在路上：等它存完再做，最多四秒
const idle=async()=>{for(let i=0;busy&&i<100;i++)await new Promise(r=>setTimeout(r,40))};
async function save(path,data,msg){
  if(!db){toast(NET?'还没连上记分服务，请稍等':'还没连上共享数据，请确认已登录 claude.ai');return false}
  if(busy){toast('上一步还在保存，请稍等');return false}busy=true;
  const gid=path.startsWith('games/')&&path.slice(6),cur=()=>gid&&games?.find(g=>g.id==gid),slow=setTimeout(()=>{toast('正在保存…');clearTimeout(tt)},700);
  // data 可以是函数：按最新内容算出要存的东西，返回 null 表示内容已经被别人改过，不该再存
  try{await rq;for(let k=0;;k++){const x=typeof data=='function'?data():data;if(x===null&&data)throw{code:'conflict'};const was=whole(cur());
      try{x?await db.doc(path).set(JSON.parse(JSON.stringify(x))):await db.doc(path).delete()}
      catch(e){if(!(x&&gid&&whole(cur())==whole(x))){if(e?.code!='conflict'||typeof data!='function'||k>3)throw e;continue}} // 报错但其实已经存上，算成功
      if(x&&gid&&!NET&&!LS&&whole(cur())==was)put({...x,id:gid}); // 联机版和网页版存的时候已经换成新的了。不能只看内容没变就盖上去：别人可能刚撤销过，内容正好和原来一样
      if($('#toast')?.textContent=='正在保存…')$('#toast').textContent='';if(msg)toast(msg);return x||true}}
  catch(e){if(e?.code=='ri')syncRi();else if(e?.code=='conflict'&&gid){endHand();S.form=null}toast(why(e));return false}
  finally{busy=false;clearTimeout(slow);later()}
}
const why=e=>({invalid_argument:'没有保存：你只有查看权限，请让拥有者邀请你为编辑者',quota_exceeded:'没有保存：存储空间已满',conflict:OT+'刚改过，已换成最新的，请看一下再记',ri:'立直刚有变化，请核对后再点一次',gone:'没有保存：链接已经换了，请再要一次新链接',offline:'网络不通，没有保存。连上后再点一次',bad:'没有保存：内容不对，请刷新后再试'})[e?.code]||(LS?'没有保存，请刷新后再试':'没有保存，请检查网络后重试');
// 立直标记存在对局里，所有手机同步。连着点几下也按顺序存；这一局已经被记掉就作罢，不能算到下一局
let rq=Promise.resolve(),rw=0,later=()=>{};
const syncRi=()=>{const g=lg();if(g&&!rw&&S.hand?.at==null){const b=S.ri;S.ri=[...(g.ri||[])];S.hand?.w?.forEach(w=>{if(b.includes(w.p)!=S.ri.includes(w.p))riW(w)})}};
function mark(i,on=!S.ri.includes(i)){
  if(on==S.ri.includes(i))return;S.ri=tog(S.ri,i);if(S.hand?.at!=null)return;const id=S.live,n=(lg()?.rounds||[]).length,cur=()=>games.find(g=>g.id==id&&g.status=='live');rw++;
  rq=rq.then(async()=>{for(let k=0;k<4;k++){const g=cur();if(!g||!db)return;if((g.rounds||[]).length!=n){if(on)toast('这一局刚刚记完了，立直没有加上');return}
    const l=g.ri||[],ri=on?[...new Set([...l,i])]:l.filter(x=>x!=i),was=whole(g);
    try{await db.doc('games/'+id).update({ri});const c=cur();if(c&&!NET&&!LS&&whole(c)==was)put({...c,ri});return}catch(e){if(e?.code!='conflict')return toast(why(e))}}}).finally(()=>{rw--;syncRi();soft()})}
const strip=({id,...g})=>g;
// 对局内容的指纹，用来发现别人改过。键名先排序，数据库可能不保留原来的顺序
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x=='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x,sig=g=>JSON.stringify(canon([g.status,g.rounds,g.final,g.seats,g.rule,g.len])),same=(a,b)=>JSON.stringify(canon(a??null))==JSON.stringify(canon(b??null)),whole=g=>g?JSON.stringify(canon(strip(g))):'';
const put=x=>{games=[...games.filter(g=>g.id!=x.id),x]};
