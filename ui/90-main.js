/* ---------- 渲染与事件 ---------- */
// 换页重画之前先记下上一页滚到哪了
let rv0,ry0=0;
function render(){dirty=must=false;if(players&&games||err)$('#sp')?.remove();const v=view(),y0=scrollY,hold=v==rv0?[band,app].map(e=>[e,e.offsetHeight]):[];if(v!=rv0){ry0=scrollY;rv0=v}const g=v=='play'&&lg();
  if(g&&S.hand?.sent<(g.rounds||[]).length){S.hand=null;syncRi()}
  for(const a of document.querySelectorAll('nav a')){const h=a.hash.slice(1),on=h==v||(h=='rank'&&/^(p-|yaku|words)/.test(v))||(h=='log'&&v.startsWith('g-'))||(h=='rules'&&(v.startsWith('rules-')||v=='old'));on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
  if(!players||!games){band.innerHTML='';app.innerHTML=`<p class="${err?'card':'dim'}">${esc(err||'正在读取战绩…')}</p>`;return}
  if(auto&&v=='play'){auto=false;if(dBack())return render();const l=lives();if(!S.live&&!S.form&&l.length==1&&Date.now()-l[0].ts<6*36e5){S.live=l[0].id;syncRi();return render()}}
  const fx=fxTick(g);
  const gd=v.startsWith('g-')&&games.find(x=>x.id==v.slice(2)&&x.status=='done');
  document.body.className=v!='play'?'':S.form?'is-form':g?S.hand?'is-live is-hand':'is-live':'';
  const f=document.activeElement,key=f&&f!=document.body?(f.id?'#'+CSS.escape(f.id):f.dataset.a?`[data-a="${f.dataset.a}"]`+(f.dataset.v==null?':not([data-v])':`[data-v="${CSS.escape(f.dataset.v)}"]`):''):'',ms=$('#met')?.scrollLeft;
  let b,m;try{[b,m]=v.startsWith('s-')?vGuest(v):v.startsWith('p-')?vPlayer(v.slice(2)):v.startsWith('g-')?(gd?vGame(gd):noGame(v.slice(2))):v=='rank'?vRank():/^yaku/.test(v)?vYaku(v):v=='words'?vWords():v=='old'?vOld():v=='log'?vLog():/^rules/.test(v)?vRules(v):S.form?vForm():g?vLive(g):vPlay()}
  catch(e){dOff=true;[b,m]=lost('这里打不开','战绩都还在，没有改动。先下载一份备份，再刷新试试','rules-b','去备份');setTimeout(()=>{throw e})}
  document.body.classList.toggle('bare',!m&&!err); // Safari 不会随内容重算 :has(:empty)，由这里说
  // 卡片是查询容器，内容一换，Safari 头一遍排版当它们是空的，页面变矮，滚动位置就被截短。先按原来的高度撑着，画完再放开（浏览器自己的滚动补偿在样式里关了，走势图是后画的，它会补错）
  for(const[e,y]of hold)e.style.minHeight=y+'px';
  band.innerHTML=b;app.innerHTML=(err?`<p class="card">${esc(err)}</p>`:'')+m;flip=false;sat=-1;padOn();tieEnd();
  if(ms&&$('#met'))$('#met').scrollLeft=ms;if(S.form&&v=='play')fOut();charts();if(hold[0]){app.offsetHeight;for(const[e]of hold)e.style.minHeight='';if(v=='play'&&Date.now()<up)goTop();else if(Math.abs(scrollY-y0)>1)scrollTo(0,y0)}
  // 原来有焦点的按钮被换掉了：回到同一个按钮，没有了就落在面板或标题上，不掉回页面开头。容器不画焦点框
  if(f&&!f.isConnected){try{if(key)[...document.querySelectorAll(key)].find(e=>e.offsetParent)?.focus({preventScroll:true})}catch{}if(document.activeElement==document.body){const e=$('.pan')||$('#band h2')||app;e.tabIndex=-1;e.style.outline='0';e.focus({preventScroll:true})}}
  dSave();fx?.();awake(!!g&&!S.form);hSync()}
// 主屏幕上的页面可能一直开着：回到前台时查一次更新，换好了提示刷新。刚打开的页面本来就是最新的，不提示
function swOn(){const c=navigator.serviceWorker,v=$('meta[name=ver]')?.content;if(!c)return;const had=!!c.controller;
  // 头一回来：等大图到了再装离线，两边不抢网速
  Promise.resolve(moreOn(6e4)).then(()=>c.register('sw.js')).then(r=>document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')r.update().catch(()=>{})})).catch(()=>{});
  // 换上新的那一刻先通知页面，旧缓存过一会儿才清掉，所以多看几次。自己就是新版的，缓存一直在，不会误报
  if(had&&v)c.addEventListener('controllerchange',async()=>{for(let i=0;i<10;i++){if(!await caches.has('riichi-scorebook-'+v))return toast('战绩本有新版本',['fresh','刷新',''],20000);await new Promise(r=>setTimeout(r,500))}})}
// 记分时保持屏幕常亮（浏览器不支持就跳过）。半小时没人碰、也没有新记录，多半是忘了结算，就不再占着，免得亮到没电
let wl=null,wp=false,busyT=Date.now();async function awake(on){on=on&&Date.now()-busyT<18e5;try{if(on&&!wl&&!wp&&navigator.wakeLock&&document.visibilityState=='visible'){wp=true;wl=await navigator.wakeLock.request('screen').finally(()=>wp=false);wl.onrelease=()=>wl=null}else if(!on&&wl){const w=wl;wl=null;await w.release()}}catch{wl=null}}
const awk=()=>awake(document.body.classList.contains('is-live'));addEventListener('pointerdown',()=>{busyT=Date.now();if(!wl)awk()},{passive:true,capture:true});setInterval(()=>{if(wl)awk()},6e4);
// 记完一局滚回牌桌：滚的路上又重画了，就接着滚。点了“记下”以后手又碰过屏幕，就不管了
let up=0,tch=0,gtT;
// 慢慢滚到顶。半路停住了（系统忙、排版变了），手又没碰过，就直接到顶
const goTop=()=>{scrollTo({top:0,behavior:noMove()?'auto':'smooth'});const t=tch;clearTimeout(gtT);gtT=setTimeout(()=>{if(t==tch&&view()=='play'&&scrollY>2)scrollTo(0,0)},900)};
for(const t of['pointerdown','wheel','keydown'])addEventListener(t,()=>{up=0;tch++},{passive:true,capture:true});
const typing=()=>document.activeElement?.matches?.('#app input,#app select,#band input,#band select');
let must=false; // 正在填的内容已经作废时，不等输入框失去焦点，直接刷新
const soft=()=>typing()&&!must?dirty=true:render();
document.addEventListener('focusout',()=>setTimeout(()=>{if(dirty&&!typing())render()},300));
const tog=(a,i)=>a.includes(i)?a.filter(x=>x!=i):[...a,i];
const local=t=>t?day(t)+'T'+hm(t):'';
// 浏览器不让复制时，把内容摆出来让人自己选
async function copy(t){let ok=true;const d=$('#dlg');try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;top:0;opacity:0';(d.open?d:document.body).append(a);a.select();try{ok=document.execCommand('copy')}catch{ok=false}a.remove()}
  if(ok||d.open)toast(ok?'已复制':'浏览器不允许复制');else{d.setAttribute('aria-label','自己复制');d.innerHTML='<p>浏览器不让这里直接复制。长按下面的内容，全选，再复制。</p><textarea rows="6" readonly aria-label="要复制的内容" style="width:100%"></textarea><div class="row"><button class="grow" data-a="dx">关闭</button></div>';const e=d.querySelector('textarea');e.value=t;d.showModal();hSync();e.focus();e.select()}
  return ok}
// 发链接：先复制好，到群里粘贴就行（微信里最稳）；想用系统的分享，提示条上有一个按钮
let SH=null;async function sendL(l,text){if(!/^http/.test(location.protocol))return toast('这一页是从文件打开的，朋友打不开它的链接，请改发战绩图');const url=await pack(...l.map(strip2));SH={title:'日麻战绩本',text,url};
  if(await copy(text+'\n'+url))toast('链接已复制，到群里粘贴就行',isTouch()&&navigator.share?['sh','<span class="nb">别的方式</span>','']:null,isTouch()?8000:4500)}
const netSave={save:async({filename,data})=>{const f=new File([data],filename,{type:data.type});if(navigator.canShare?.({files:[f]}))try{return await navigator.share({files:[f]})}catch(e){if(e?.name=='AbortError')throw{code:'declined'}}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}};
// 邀请朋友：二维码 + 链接
async function invite(){
  let L=[],lan=true;try{({links:L,lan}=await(await fetch('api/links')).json())}catch{}
  if(!/^(localhost|127\.|\[::1\])/.test(location.host)){const u=location.origin+location.pathname;L=[u,...L.filter(x=>x!=u)]}
  const d=$('#dlg');d.setAttribute('aria-label','邀请朋友');
  const show=i=>{const u=L[i],m=u&&qrCode(u);d.innerHTML=`<h2>邀请朋友一起记</h2>${m?qrS(m,'打开战绩本的二维码'):''}${u?`<p>${lan?'让朋友连上同一个 Wi-Fi，':'让朋友'}用手机相机扫一下就能打开，不用注册，也不用装东西。</p>${L.length>1?`<label class="f">扫了打不开，换一个地址试试<select id="lk">${opts(L.map((x,j)=>[j,new URL(x).host]),i)}</select></label>`:''}<p class="lk">${esc(u)}</p>`:'<p>这台电脑没有连上网络，朋友暂时打不开。连上 Wi-Fi 后再试。</p>'}<p class="dim sm">拿到链接的人都能记分和修改，只发给一起打牌的朋友。</p><div class="row">${u?'<button class="go grow" id="cpl">复制链接</button>':''}<button data-a="dx" ${u?'':'class="grow"'}>关闭</button></div>`;
    $('#cpl')?.addEventListener('click',async e=>{const b=e.target;b.textContent=await copy(u)?'已复制':'复制不了，请长按上面的链接'});$('#lk')?.addEventListener('change',e=>show(+e.target.value))};
  show(0);d.showModal();hSync()}
// 导入：只补缺少的，不动已有的。认“下载备份”的文件，也认联机版 data 文件夹里的 scorebook.json
let took=null; // 刚被发来的那一份换掉的、这里没打完的一桌，提示条还在的时候能换回来
async function restore(t,said){let b;took=null;try{b=JSON.parse(t)}catch{}
  if(b?.docs&&typeof b.docs=='object'){const l=c=>Object.entries(b.docs).filter(x=>x[0].startsWith(c)).map(([k,x])=>({...x?.d,id:k.slice(c.length)}));b={players:l('players/'),games:l('games/'),settings:l('settings/')[0]}}
  if(!Array.isArray(b?.players)||!Array.isArray(b.games))return toast('这不是战绩本的备份');
  // a、c 补上的雀士和对局，x 内容坏的，y 和这里记的不一样的，z 两部手机都记了的
  const map=Object.create(null),ids=new Set(b.players.map(p=>p?.id)),got=new Set(),W=(p,d)=>db.doc(p).set(JSON.parse(JSON.stringify(d))),eq=g=>{const{ri,...r}=fit(g)||g;return whole(r)};let a=0,c=0,x=0,y=0,z=0,ru=0,lk='';const inB=new Set(b.games.map(g=>g?.id)),had=new Set(games.map(g=>g.id).filter(i=>!inB.has(i)));
  // 换手机记的那一桌回来了，中间有人改过名字：名字对不上的，按原来那一桌的座位认，不然会多出一个新人，成绩也算给他
  const as=Object.create(null);if(said&&LS)for(const g of b.games){const o=games.find(q=>q.id==g?.id&&q.status=='live');if(!o||o.seats.length!=g.seats?.length)continue;const hit=g.seats.map(s=>{const n=nameIn(b.players.find(p=>p?.id==s)?.name);return players.find(q=>q.name==n)?.id}),left=o.seats.filter(s=>!hit.includes(s));g.seats.forEach((s,i)=>{if(!hit[i])as[s]=left.length==1?left[0]:left.includes(o.seats[i])?o.seats[i]:undefined})}
  const run=async()=>{
    // 编号一样，或者名字一样，就是同一个人。备份里两个同名的人不能并成一个，不然会一个人坐两家
    for(const p of b.players){const n=nameIn(p?.name);if(!n||!okId(p.id))continue;const q=players.find(q=>q.id==p.id)||players.find(q=>q.name==n&&!ids.has(q.id)&&!got.has(q.id))||as[p.id]&&players.find(q=>q.id==as[p.id]&&!got.has(q.id));if(q){map[p.id]=q.id;got.add(q.id);continue}
      const d={name:n,ts:Number(p.ts)||Date.now(),...(p.off?{off:true}:{})};await W('players/'+p.id,d);map[p.id]=p.id;if(!players.some(q=>q.id==p.id))players.push({...d,id:p.id});a++}
    for(const g0 of b.games){const g=okId(g0?.id)&&fit(g0);if(!g){x++;continue}const d={...strip(g),seats:g.seats.map(s=>map[s]||s)},o=games.find(q=>q.id==g.id);
      // 点开链接存、这里那一份还没打完：换手机记的那一桌回来了，用记得多的
      if(o?.status=='live'&&said&&LS&&(b.games.length<2||grown(o,d))){if(!grown(o,d))took={id:g.id,x:strip(o)};const e=fillTl(d,o);await W('games/'+g.id,e);put({...e,id:g.id});c++;continue}
      if(o){if(eq(bare(o))!=eq(bare({...d,id:g.id})))y++;continue}
      // 对上过的不再对第二次。这里只录了结果、那边有逐局经过的，把经过补进来
      const q=dupOf(d,had);if(q){had.delete(q.id);if(!q.rounds?.length&&d.rounds?.length&&same(fit(q)?.rule,d.rule)&&q.len==d.len){const{id:_,ns,nt,...o}=q,m={...o,...(nt?{ts:d.ts}:{}),seats:d.seats,rounds:d.rounds,final:d.final};await W('games/'+q.id,m);put({...m,id:q.id})}z++;continue}
      // 同样几个人、前后不到二十分钟开的，多半也是同一场，只是有一局记得不一样：两份都留，请人看一眼
      const k=[...d.seats].sort().join();lk||=!d.task&&d.status=='done'&&games.some(q=>had.has(q.id)&&!q.task&&q.mode==d.mode&&q.status=='done'&&Math.abs(q.ts-d.ts)<12e5&&[...q.seats].sort().join()==k)&&g.id;
      try{await W('games/'+g.id,d)}catch(e){if(e?.code!='server'&&e?.code!='bad')throw e;x++;continue}if(!games.some(q=>q.id==g.id))put({...d,id:g.id});c++}
    const s={...conf};for(const n of[4,3])if(!s['r'+n]&&okRule(b.settings?.['r'+n],n)&&!wild(b.settings['r'+n])){s['r'+n]=b.settings['r'+n];ru=1}if(ru){await W('settings/main',s);conf=s}};
  try{await(db.hold?db.hold(run):run());
    toast(said&&c?(took&&b.games[0].status!='live'?'换成发来的这一份了':said):(a||c?`导入了 ${a} 位雀士、${c} 场对局`:x?'没有导入新的对局':ru?'导入了规则设置':y||z?'没有缺少的对局':'没有新内容，这些都已经有了')+(z?`。有 ${z} 场两边都记了，合成一份`:'')+(y?`。有 ${y} 场和这里记的不一样，保留了这里的`:'')+(x?`。有 ${x} 场内容不完整，没有导入`:'')+(lk?'。有的场两边都记了，但点数不一样，两份都留着，请看一下':''),lk?['go','去看','g-'+lk]:took&&c?['untake','撤销','']:null,lk||took?20000:x||y||z?8000:0);return!!(a||c||!x)}
  catch(e){toast(`导入到一半停下了，先补上了 ${a} 位雀士、${c} 场对局。${why(e)}。处理好以后再导入一次，会接着补`,null,9000)}}
const endHand=()=>{if(S.hand?.at!=null)S.ri=S.hand.keep||[];S.hand=null;unfix();syncRi()};
const curW=()=>{const h=S.hand;return h.w[Math.min(h.cur||0,h.w.length-1)]};
// 按役种重算番符。符数是手选的（fs）就尽量留着，否则取这一手可能的最低符
// 立直的人和牌，有几种番符凑不出来：多半是忘了加门前清自摸和，或者忘了门清荣和的 10 符。只提醒，不拦
const oddF=w=>{if(!w.han||w.han>4||!S.ri.includes(w.p))return;const ts=S.hand.type=='tsumo',l=['立直',...(ts?['门前清自摸和']:[]),...(w.fu==25?['七对子']:ts&&w.fu==20?['平和']:[])],m=l.length+(w.fu==25);
  const t=w.han<m?`${l.join('、')}，最少 ${m} 番`:!ts&&w.han==1&&w.fu==30?'只有立直的荣和，至少 40符':'';if(t)toast(t,null,5000)};
const reY=w=>{const h=yakuHan(w,lg()?.rule);if(h){w.han=h;const m=fuMin(w);if(fuFix(w)||!w.fs||w.fu<m)w.fu=m;if(w.han<5&&!fuOk(w.han,w.fu,S.hand.type=='tsumo'))w.fu=30}};
// 换到役种页时滚到面板顶上，番数、副露、宝牌都看得到
const toPan=()=>setTimeout(()=>{const r=$('.pan')?.getBoundingClientRect();if(r&&(innerWidth<900||r.top<0))scrollTo(0,scrollY+r.top-8-(parseFloat(getComputedStyle(document.body,'::before').height)||0))});
const names=x=>{const s=nz(x).replace(/[ \t]+/g,' ').trim(),a=s.split(/[、，,;；\n]+/).map(y=>y.trim()).filter(Boolean),b=s.split(' ');return[...new Set(a.length<2&&b.length>2&&b.filter(y=>/[\u3040-\u30ff\u3400-\u9fff]/.test(y)).length>1?b:a)]};
const A={...dexA,...CA,...BA,...EA,...HA,...TA,...SA,...FA,...MA,...PA,...OA,
  go:v=>{location.hash=v},mode:v=>{S.task=v=='t';S.mode=+v||4;S.fm=0},len:v=>S.len=v,
  sit:v=>{if(!v||v==swapIn)return swapIn='';const s=[...S.seats];for(let i=0;i<4;i++)s[i]??='';const i=s.slice(0,S.mode).indexOf(v);if(i>=0)s[i]='';else{const e=s.slice(0,S.mode).indexOf('');if(e<0){setTimeout(()=>$('.winds')?.getBoundingClientRect().top<0&&scrollTo({top:0,behavior:noMove()?'auto':'smooth'}));return swapIn=v}const o=s.indexOf(v);if(o>=0)s[o]='';s[e]=v;sat=e}S.seats=s},
  unsit:v=>{const q=swapIn;swapIn='';if(q)sat=+v;S.seats=S.seats.map((x,i)=>i==v?q:x==q?'':x)},
  // 一次写几个人：顿号、逗号隔开；用空格隔开的要有三段以上、多半是汉字假名才拆，免得拆开英文名。名单里有的直接上桌
  addp:async()=>{const l=names(S.nw),play=view()=='play'&&!S.form,on=id=>S.seats.slice(0,S.mode).includes(id),room=()=>[...Array(S.mode)].some((_,i)=>!S.seats[i]);let hit=0,out=0,dup='';
    if(!l.length)return toast('先写名字');if(l.some(n=>n.length>16))return toast('名字最多 16 个字');
    for(const n of l){let p=players.find(p=>p.name==n);if(p&&(!play||on(p.id))){dup=p;continue}
      if(p?.off)await A.off(p.id);else if(!p){p={id:uid(),name:n};if(!await save('players/'+p.id,{name:n,ts:Date.now()+hit}))return;if(!players.some(q=>q.id==p.id))players.push(p)}
      hit++;if(room()||play&&l.length==1)A.sit(p.id);else if(play)out++}
    if(!hit&&play&&l.length>1)S.nw='';if(!hit)return toast(l.length>1?play?'这几位都已经上桌了':'这些名字都已经有了':play&&dup&&on(dup.id)?dup.name+' 已经上桌了':'已经有这个名字了');S.nw='';if(out)toast(`坐满了，另外 ${out} 个人在下面的名单里`)},
  shuf:()=>{const s=seatsOk(S.seats,S.mode);if(!s)return;const o=[...s];for(let i=s.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[s[i],s[j]]=[s[j],s[i]]}S.seats=s;flip=o},
  // 同样几位还有一桌没打完：多半是想接着打，先问一句
  start:async v=>{const s=seatsOk(S.seats,S.mode);if(!s)return;const o=twinOf({id:'',mode:S.mode,task:S.task&&TASK,seats:s},null,1/0);if(o&&!v){S.two={id:o.id,k:S.mode+[S.task,...s].join()};setTimeout(()=>$('.subq+.cta')?.scrollIntoView({block:'nearest',behavior:noMove()?'auto':'smooth'}));return}S.two=null;
    const id=uid(),g={mode:S.mode,len:S.len,rule:rule(S.mode),...(S.task?{task:[...TASK],len:'south'}:{}),seats:s,rounds:[],ts:Date.now(),status:'live',note:''};if(await save('games/'+id,g)){if(!games.some(x=>x.id==id))return toast('这一场刚刚被别人作废了');S.live=mine=id;S.ri=[];S.hand=null;S.nd=null;S.nw='';scrollTo(0,0);if(o)own=id;else twin()}},
  resume:v=>{S.live=v;S.ri=[];S.hand=null;syncRi();S.nd=null;scrollTo(0,0)},leave:()=>{if(S.fx)return endHand();S.live='';S.hand=null;S.ri=[];offTab()},
  diff:()=>{diff=!diff},onw:v=>{S.onw=v;setTimeout(()=>$('.keys button')?.focus({preventScroll:true}))},rot:()=>{const g=lg();me=g.seats[(ROT(g)+1)%g.mode];try{localStorage.setItem('me',me)}catch{}},
  nd:v=>{S.nd=!!v},goal:v=>{S.goal=+v},
  ri:v=>{const w=S.hand?.w?.find(w=>w.p==v);if(!S.ri.includes(+v)){if(poor(+v))return;if(w?.open&&w.yaku?.length)return toast(nm(lg().seats[v])+' 这手副露了，不能立直')}mark(+v);riW(w);four()},
  // 选四家立直就把没放棒子的几家补上；改选别的，再把补的收回来
  why:v=>{const h=S.hand,n=lg().mode;for(const i of h.add||[])mark(i,false);h.add=[];h.why=h.why==v?'':v;if(h.why!=AB[4][0])return;const l=[...Array(n).keys()].filter(i=>!S.ri.includes(i));if(l.some(poor))return h.why='';h.add=l;l.forEach(i=>mark(i,true))},
  ab4:async()=>{A.hand('abort');await A.commit()},pao:v=>{const w=curW();w.pao=w.pao==+v?null:+v},iam:v=>{me=v;try{localStorage.setItem('me',me)}catch{}},
  seat:v=>{const h=S.hand,i=+v,W=()=>{const d=S.dft;S.dft=null;return{han:0,fu:30,...d,p:i}};
    if(!h||h.type=='abort'||h.type=='adj')A.ri(i);
    else if(h.type=='tsumo'){const k=byT(h.w[0]);h.w=h.w[0]?.p==i?[]:[h.w[0]?{...h.w[0],p:i,...(h.w[0].tk?{tk:h.w[0].tk.filter(t=>!tkHad({p:i}).includes(t))}:{}),...(h.w[0].yaku?{yaku:h.w[0].yaku.map(y=>/^[天地]和$/.test(y)?replay(cut(lg(),h.at)).st.k%lg().mode==i?'天和':'地和':y)}:{})}:W()];if(h.w[0])k?reT(h.w[0]):S.ri.includes(i)?addRi(h.w[0]):noRi(h.w[0])}
    else if(h.type=='ron'){if(h.w.some(w=>w.p==i)){h.w=h.w.filter(w=>w.p!=i);h.cur=0}else if(h.loser==i)h.loser=null;else if(!h.w.length||h.loser!=null){h.w=[...h.w,W()];h.cur=h.w.length-1;h.ym=false}else h.loser=i}
    else if(h.type=='draw'){if(h.nm)h.nagashi=tog(h.nagashi,i);else if(!S.ri.includes(i))h.tenpai=tog(h.tenpai,i);else toast('立直的人自动算听牌')}
    else if(h.type=='chombo')h.p=h.p==i?null:i},
  hand:v=>{if(!v)endHand();else if(S.hand?.at!=null)A.ht(v);else{S.dft=null;S.hand=nh(v,lg().mode);four()}if(v)scrollTo(0,0)},ht:v=>{const{at,keep,note}=S.hand;S.hand={...nh(v,lg().mode),at,keep,note};four()},
  cur:v=>{S.hand.cur=+v;S.hand.ym=ymOnly(curW())},mf:()=>S.hand.mf=true,
  ym:()=>{const h=S.hand,w=curW();h.ym=!h.ym;if(!h.ym&&ymOnly(w)){w.han=0;w.yaku=preY(w);reY(w)}toPan()},nm:()=>{const h=S.hand;h.nm=!h.nm;if(!h.nm)h.nagashi=[]},tall:v=>{const h=S.hand;h.nm=false;h.nagashi=[];h.tenpai=v?[...Array(lg().mode).keys()]:[]},
  han:v=>{const w=curW()||(S.dft??={han:0,fu:30});w.han=+v;if(w.han<5&&!fuOk(w.han,w.fu,S.hand.type=='tsumo'))w.fu=30;offY(w);oddF(w)},
  fu:v=>{const w=curW()||(S.dft??={han:0,fu:30});w.fu=+v;w.fs=true},
  hf:v=>{const w=curW()||(S.dft??={han:0,fu:30});[w.han,w.fu]=v.split(',').map(Number);w.fs=true;offY(w);oddF(w)},
  tp:v=>{S.hand.tenpai=tog(S.hand.tenpai,+v)},
  // 手动调整：增减和现在的点数来回换，填过的跟着换算；adjt 展开场况；mid 是打到一半才开始记
  adjm:v=>{const h=S.hand,to=!!v;if(h.now==to)return;const{base,auto,d}=adjV(h,lg());h.d=h.d.map((x,i)=>{const q=i==auto?base[i]+d[i]:adjN(x);return q==null||!Number.isFinite(q)?x:String(to?base[i]+q:q-base[i]||'')});h.now=to},
  adjt:()=>{const h=S.hand,{st}=adjV(h,lg());h.to={k:st.k,honba:st.honba,sticks:st.sticks}},adjs:v=>{const[k,x]=v.split(',');S.hand.to[k]+=+x},
  mid:()=>{A.hand('adj');S.hand.now=S.hand.mid=true;A.adjt()},
  yk:()=>{const h=S.hand,w=curW();h.yk=!h.yk;h.ym=h.yk&&ymOnly(w);if(h.yk&&!w.yaku?.length){w.yaku=w.han?[]:preY(w);if(w.yaku.length)reY(w)}h.yk?toPan():scrollTo(0,0)},
  y:v=>{const w=curW(),rz=/^(两)?立直$/,ts='门前清自摸和';if((rz.test(v)||v=='一发')&&!w.yaku?.includes(v)&&!S.ri.includes(w.p)&&poor(w.p))return;
    if(v==ts&&w.yaku?.includes(v)){if(S.ri.includes(w.p)||w.yaku.some(x=>rz.test(x)))return toast('立直的人自摸一定带门前清自摸和');return A.open()} // 自摸又不算门清，就是有副露
    if(v=='对对和'&&S.hand.type=='tsumo'&&!w.open&&!w.yaku?.includes(v)){if(S.ri.includes(w.p)||w.yaku?.some(x=>rz.test(x)))return toast(SI);A.open()}
    if(['白','发','中'].includes(v)&&!w.yaku?.includes(v)&&['白','发','中'].filter(x=>w.yaku?.includes(x)).length==2)return toast('白、发、中都有就是大三元，请到“役满役种”里选');
    const o=(w.yaku?.length?w.yaku:preY(w).filter(x=>x!=v)).filter(x=>isYm(x)==isYm(v));w.yaku=o.includes(v)?o.filter(x=>x!=v):[...o.filter(x=>!clash(x,v,lg().mode)),v];if(lg().rule.dbl&&w.yaku.includes('四杠子')&&w.yaku.includes('四暗刻'))w.yaku=w.yaku.map(x=>x=='四暗刻'?'四暗刻单骑':x); // 四个暗杠只能单骑
    if(w.yaku.includes('一发')&&!w.yaku.some(x=>rz.test(x)))w.yaku=v=='一发'?['立直',...w.yaku]:w.yaku.filter(x=>x!='一发');if(w.yaku.includes(v)&&rz.test(v)&&!S.ri.includes(w.p))mark(w.p,true);w.yaku.sort((a,b)=>yIx(a)-yIx(b));if(v=='小三元'&&w.yaku.includes(v))toast('小三元带着两个役牌，一起算 4 番');if(!w.yaku.length)w.han=0;reY(w)},
  open:()=>{const w=curW(),had=w.yaku?.length;if(w.open&&S.hand.type=='tsumo'&&w.yaku?.includes('对对和'))return toast(SI);w.open=!w.open;w.yaku=w.open?(w.yaku||[]).filter(n=>YK[yIx(n)]?.[2]):had&&!w.yaku.some(isYm)?[...new Set([...preY(w),...w.yaku])].sort((a,b)=>yIx(a)-yIx(b)):w.yaku||[];if(had&&!w.yaku.length)w.han=0;reY(w)},
  dora:v=>{const w=curW();w.dora=Math.max(0,Math.min(20,(w.dora||0)+ +v));reY(w)},
  fx:v=>{const[id,i]=v.split('/'),g=GG(id),x=g&&replay(g).h[i];if(x)fxWin(g,x,true)},
  edr:v=>{const g=lg(),r=g.rounds[v],h=nh(r.type,g.mode);S.hand={...h,at:+v,keep:S.hand?.at!=null?S.hand.keep:S.ri,w:(r.w||[]).map(w=>({...w,fs:true,yaku:w.yaku?[...w.yaku]:undefined,...(w.tk?{tk:[...w.tk]}:{})})),loser:r.loser??null,tenpai:[...(r.tenpai||[])],nagashi:[...(r.nagashi||[])],nm:!!r.nagashi?.length,p:r.p??null,why:r.why||'',d:r.d?r.d.map(x=>x||+v==0&&midG(g)?String(x):''):h.d,to:r.to?{...r.to}:null,note:r.note||''};S.ri=[...(r.riichi||[])];if(+v==0&&midG(g)){A.adjm(1);S.hand.mid=true}scrollTo(0,0)},
  commit:async()=>{if(!S.hand)return toast('场况刚变了，请重新记这一局');const tc=tch,g=lg(),r=round(),at=S.hand.at;if(typeof r=='string')return toast(r);if(r.w){const st=replay(cut(g,at)).st;for(const w of r.w)if(w.tl&&!tlOk(w,tlCx(st,r,w.p,g.mode),g.rule))delete w.tl}
    if(r.w)r.w=r.w.map(w=>tkOut(g,w)).map(({yaku,dora,open,fs,fq,pao,...w})=>yaku?.length?{...w,yaku,...(dora&&!yaku.some(isYm)?{dora}:{}),...(open?{open}:{}),...(paoN({...w,yaku,open,pao},g.rule,r.loser)?{pao}:{})}:w);
    const fx=S.fx==g.id&&g.id,was=fx&&fin(g,replay(g)),sg0=sig(g),so=l=>String([...l||[]].sort());if(r.type=='chombo'){const z=at==null?S.ri:g.rounds[at].ri0;if(z?.length)r.ri0=[...z]} // 错和退回立直棒，记下来，撤销时还原
    if(at==null)S.hand.sent=(g.rounds||[]).length; // 存上的那一刻就收起面板，不拿新场况再画一遍
    let ch='';const x=await save('games/'+g.id,()=>{const c=lg();if(!c||sig(c)!=sg0)return null;if(at==null&&!['adj','chombo'].includes(r.type)&&so(c.ri)!=so(r.riichi))throw{code:'ri'};
      return{...strip(c),...(l=>c.status=='done'?{rounds:l,final:reFin(c,l)}:{rounds:l,ri:at==null&&r.type!='adj'?[]:c.ri||[]})(at==null?[...(c.rounds||[]),r]:(()=>{const f=tlFix(c,{...c,rounds:c.rounds.map((q,i)=>i==at?r:q)},at);ch=chT(f);return f.g.rounds})())}});
    if(!x&&S.hand)delete S.hand.sent;
    if(x){if(at!=null)endHand();else S.hand=null;syncRi();S.nd=null;if(at==null){unTo([]);toast('已记下',null,1600)}else if(ch)toast('已改好。'+ch,null,8000);else if(!fx)toast('已改好，后面的点数一起重算了');else{const n=games.find(q=>q.id==fx);was&&n&&!fin(n,replay(n))?toast('已改好。照新的点数，这一场还没打完',['reopen','<span class="nb">接着打</span>',fx],15000):toast('已改好，终局点数一起重算了')}if(tch==tc)up=Date.now()+8e3}},
  // v 是按钮画出来时的局数：点下去之前别人又记了一局，就不动
  undo:async v=>{const w=busy;await idle();const g=lg(),n=g?.rounds?.length||0;if(n<+v)return w||toast('这一局已经撤销了');if(!n)return;if(+v!=n)return toast('后面又有新的记录，没有撤销');
    const l=g.rounds[n-1],nk=n==midG(g)?'开头':kn(replay(g).h[n-1].b,g.mode),sg0=sig(g),x=await save('games/'+g.id,()=>{const c=lg();return!c||sig(c)!=sg0?null:{...strip(c),rounds:c.rounds.slice(0,-1),ri:l.type=='adj'?c.ri||[]:[...((l.type=='chombo'?l.ri0:l.riichi)||[])]}});
    if(x){unTo([...undone.filter(q=>q.id==g.id&&q.n>=n),{id:g.id,n:n-1,r:l,s:g.seats+'',k:replay(g).h[n-1].b.k,u:g.rule}]);S.hand=null;syncRi();toast(`已撤销${nk}的记录`,['redo','恢复',''],8000)}},
  redo:async()=>{await idle();const g=lg(),q=g&&un(g);if(!q)return;hush=true;let m='';const x=await save('games/'+g.id,()=>{const c=lg();if(!c||un(c)!=q)return null;let r=q.r;if(q.u)[r,m]=tlMove(r,r,{k:q.k},q.u,replay(c).st,c.rule,c.mode);return{...strip(c),rounds:[...(c.rounds||[]),r],ri:q.r.type=='adj'?c.ri||[]:[]}},'已恢复');hush=false;if(x){unTo(undone.filter(o=>o!=q));S.hand=null;syncRi();if(m)toast('已恢复。'+chT({g:lg(),ch:[[q.n,m]]}),null,8000)}},
  finish:()=>{const g=lg();if(g.task)return tkFin();const sc=endSc(g);S.form={kind:'finish',id:g.id,sig:sig(g),mode:g.mode,len:g.len,rule:g.rule,seats:g.seats,sc:sc.map(x=>x/100),date:local(g.ts),d0:local(g.ts),note:g.note||''};scrollTo(0,0)},
  quick:()=>{const n=S.mode;S.form={kind:'new',mode:n,len:S.len,rule:rule(n),seats:[...Array(n)].map((_,i)=>S.seats[i]||''),sc:Array(n).fill(''),date:'',note:''};scrollTo(0,0)},
  edit:v=>{const g=games.find(g=>g.id==v);S.form={kind:'edit',id:v,sig:sig(g),wh:whole(g),mode:g.mode,len:g.len,rule:g.rule,seats:g.seats,sc:g.final.map(x=>x/100),date:local(g.ts),d0:local(g.ts),note:g.note||''};location.hash='play'},
  cancelform:()=>{const f=S.form;S.form=null;if(f.kind=='edit')location.hash='g-'+f.id},
  gap:()=>{const o=fVals();if(!(o.gap>0))return;o.raw[settle(o.raw,S.form.rule).order[0]]+=o.gap;S.form.sc=o.raw.map(x=>x/100)},
  unbk:()=>{if(!bkd||S.hand||S.form)return;try{localStorage.setItem(DK,`{"v":${DV},"t":${Date.now()},"x":${bkd}}`);if(dBack()&&view()!='play')location.hash='play';bkd='';scrollTo(0,0)}catch{}},
  saveform:async()=>{const f=S.form,o=fVals();if(!o.v)return toast(o.msg);const s=seatsOk(f.seats,f.mode);if(!s)return;const old=games.find(g=>g.id==f.id),id=f.id||(f.nid??=uid()),t1=f.date?+new Date(f.date):Date.now(),ts=old&&f.date==f.d0?old.ts:t1;if(ts==t1&&!(t1>0&&t1<4.1e12))return toast('时间不对，请看一下年份');
    const g={mode:f.mode,len:f.len,rule:f.rule,seats:s,rounds:old?.rounds||[],final:o.v,note:f.note.trim(),ts,status:'done',...(old?.ns&&s+''==old.seats+''?{ns:true}:{}),...(old?.nt&&ts==old.ts?{nt:true}:{})};if(await save('games/'+id,()=>{const c=f.id&&games.find(x=>x.id==f.id);return f.id&&(!c||sig(c)!=f.sig||f.wh&&whole(c)!=f.wh)?null:g},f.kind=='edit'?'已保存':'')){S.seats=[...s];S.form=null;S.live='';S.ri=[];S.hand=null;S.fp='';if(f.kind!='edit')finG={id};if(f.kind=='new')S.qk={id,date:f.date};location.hash='g-'+id}},
  // 补录好几场：人和座位照旧；上一场写了时间，这一场就往后推一小时（不推到以后去）
  quick2:v=>{const g=games.find(g=>g.id==v);if(!g)return;const t=S.qk?.date?+new Date(S.qk.date)+36e5:0,date=t&&t<Date.now()?local(t):'';S.form={kind:'new',mode:g.mode,len:g.len,rule:g.rule,seats:g.seats.map(x=>pl(x)&&!pl(x).off?x:''),sc:Array(g.mode).fill(''),date,pre:date,note:''};location.hash='play';scrollTo(0,0)},
  fm:v=>{S.fm=+v},gp:v=>S.gp=S.gp.includes(v)?S.gp.filter(x=>x!=v):[...S.gp,v],fall:()=>{S.ft='all';S.fl=S.fg=''},sort:v=>S.sort=v,more:()=>S.more+=10,
  ask:v=>S.del=v,delg:async v=>{const d=games.find(g=>g.id==v);if(await save('games/'+v,null)){gone={id:v,x:strip(d)};toast(d.status=='live'?'这一场作废了':'已删除',['undel','恢复',''],15000);games=games.filter(g=>g.id!=v);S.del='';S.live='';if(view()!='play')location.hash='log'}},
  copyg:v=>copy(gameTxt(GG(v))),keep:keepGuest,jump:(v,now)=>{const e=$(`.hist [data-i="${v}"]`);if(!e)return;e.scrollIntoView({block:'center',behavior:now||noMove()?'auto':'smooth'});if(!now||!e.matches('.hit')){e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit')}},bk:bkSave,outb:()=>{location.href=location.pathname+'?openExternalBrowser=1'+location.hash},xd:()=>{location.href=location.pathname},
  link:v=>{const g=GG(v);return sendL([g],`${dn(dkey(g.ts))}的${kind(g)}，${g.task?tkSay(g,replay(g),tkEnd(g,replay(g))):nm(g.seats[settle(g.final,g.rule).order[0]])+' 一位'}`)},
  linkday:v=>{const gs=done().filter(g=>dkey(g.ts)==v),P=Object.create(null);for(const g of gs)if(!g.task){const s=settle(g.final,g.rule);g.seats.forEach((p,i)=>P[p]=(P[p]||0)+s.pt[i])}return sendL(gs,`${dn(v)}打了 ${gs.length} 场：`+Object.entries(P).sort((a,b)=>b[1]-a[1]).map(([p,x])=>nm(p)+' '+sg(x)).join('，'))},
  sh:()=>navigator.share(SH).catch(()=>{}),shotgs:()=>pic(pDay(dkey(guest.gs[0].ts),guest.gs.filter(g=>!g.task))),plog:v=>{S.fp=v;location.hash='log'},
  shotg:v=>pic(GG(v).task?pTask(GG(v)):pGame(GG(v))),shotday:v=>pic(pDay(v,done().filter(g=>!g.task&&dkey(g.ts)==v))),shotrank:()=>pic(pRank()),shotme:v=>pic(pMe(v)),
  dl:async()=>{try{await dls.save({filename:shot.n,data:shot.b})}catch(e){if(e?.code!='declined')toast('这里不能直接保存，请长按或右键图片')}},dx:()=>$('#dlg').close(),
  svr:async()=>{if(rLeft&&await save('settings/main',{...conf,...rLeft},'规则已保存')){conf={...conf,...rLeft};rLeft=null}},
  saverule:async v=>{const n=+v,r=ruleIn(n),no=ruleBad(n,r);if(no)return toast(no);const c={...conf,['r'+n]:r};if(await save('settings/main',c,'规则已保存')){conf=c;delete S.rd[n]}},
  rn:v=>S.rn=v,rnsave:async v=>{const n=$('#rn').value.trim(),p=pl(v);if(!n)return toast('先写名字');const o=players.find(q=>q.id!=v&&q.name==n);if(o){const c=games.filter(g=>g.seats.includes(v)&&g.seats.includes(o.id)).length;if(c)return toast(`已经有 ${n} 了，他们同桌打过 ${c} 场，不是同一个人`);return S.mg={a:v,b:o.id}}if(await save('players/'+v,{...strip(p),name:n},'已改名')){players=players.map(q=>q.id==v?{...q,name:n}:q);S.rn=''}},
  off:async v=>{const p=pl(v),x={...p,off:!p.off};if(await save('players/'+v,strip(x)))players=players.map(q=>q.id==v?x:q)},
  delp:async v=>{if(games.some(g=>g.seats.includes(v)))return toast('这位雀士已经有对局了，只能停用');if(await save('players/'+v,null,'已删除')){players=players.filter(p=>p.id!=v);S.seats=S.seats.map(x=>x==v?'':x)}},
  csv:()=>{const q=s=>{if(typeof s=='string'&&/^[=+@-]/.test(s))s="'"+s;s=String(s);return'"'+s.replace(/"/g,'""')+'"'};copy([['时间','类型','局数','座位','雀士','点数','顺位','得分','备注'],...rows().map(r=>Object.values(r))].map(r=>r.map(q).join('\t')).join('\n'))},
  json:()=>copy(bkTxt()),
  inv:invite,imp:async()=>{const e=$('#imp');if(!e.value.trim())return toast('先把备份内容贴进来');if(await restore(e.value))S.imp=''}
};
// 役种名会来自别处发来的对局，不能撞上对象自带的 constructor 之类
for(const o of[YMT,EXH,SIG,ABT,MET])Object.setPrototypeOf(o,null);
const SI='门清自摸四组刻子是四暗刻，请到“役满役种”里选';
// 撤销过的几局，按撤销的先后叠着；局数和座位都对得上时，牌桌下面就有“恢复”
// 存一份在这台设备上，手机把页面收走、重新打开后也还能恢复
let undone=[],mine='',hush=false;const UK=LK+'~un',un=g=>{const q=undone.at(-1);return q&&q.id==g.id&&q.n==(g.rounds||[]).length&&(q.s??g.seats+'')==g.seats+''&&okRound(q.r,g.mode)?q:null},
  unTo=l=>{undone=l;if(!DEMO)try{l.length?localStorage.setItem(UK,JSON.stringify(l)):localStorage.removeItem(UK)}catch{}};
if(!DEMO)try{const l=JSON.parse(localStorage.getItem(UK));if(Array.isArray(l))undone=l}catch{}
// 两台手机同时开了同一桌：都换到先开的那一场，后开的那场由开它的手机删掉（已经记过局的不动）
let own='';const twinOf=(a,f,ms=18e4)=>{const k=g=>g.mode+(g.task?'t':'')+[...g.seats].sort().join();return lives().filter(g=>g.id!=a.id&&(!f||f(g))&&k(g)==k(a)&&(ms>1e9||Math.abs(g.ts-a.ts)<ms)).sort((x,y)=>(y.rounds?.length>0)-(x.rounds?.length>0)||(x.id<y.id?-1:1))[0]};
function twin(){const a=lg();if(!a||a.rounds?.length||S.hand||S.form||own==a.id)return;const o=twinOf(a,g=>g.id<a.id||g.rounds?.length>0);if(!o)return;
  S.live=o.id;S.ri=[];syncRi();toast('有人同时开了这一桌，已合到同一场');if(mine==a.id){mine='';db.doc('games/'+a.id).delete().catch(()=>{})}}
const rows=()=>done().flatMap(g=>{if(g.task){const q=tkR(g);return g.seats.map((p,i)=>({时间:day(g.ts)+' '+hm(g.ts),类型:'任务麻将',局数:'',座位:WIND[i],雀士:nm(p),点数:g.final[i],顺位:q.rank[i],得分:'',备注:g.note||''}))}const s=settle(g.final,g.rule);return s.order.map(i=>({时间:g.nt?dkey(g.ts):day(g.ts)+' '+hm(g.ts),类型:g.mode==4?'四麻':'三麻',局数:g.len=='east'?'东风':'半庄',座位:g.ns?'':WIND[i],雀士:nm(g.seats[i]),点数:g.final[i],顺位:s.rank[i],得分:s.pt[i],备注:g.note||''}))});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||(b.tagName=='TR'&&e.target.closest('a')))return;const a=b.dataset.a;if($('#toast button')||$('#toast').textContent=='已记下')$('#toast').textContent='';await A[a]?.(b.dataset.v);if(!['dl','dx','inv','shotg','shotday','shotrank','shotme','copyg','csv','json','fx','link','linkday','sh','shotgs','xd','jump','fc','fco','bp','bpo','give'].includes(a))render();
  if(a=='addp'&&!S.nw&&[...Array(S.mode)].some((_,i)=>!S.seats[i]))$('#nw')?.focus()});
document.addEventListener('change',async e=>{const f=e.target.id=='bkf'&&e.target.files?.[0];if(!f)return;if(f.size>5e7){e.target.value='';return toast('这个文件太大，不是战绩本的备份')}const t=await f.text().catch(()=>'');e.target.value='';await restore(t);render()});
document.addEventListener('keydown',e=>{const t=e.target;if(e.key!='Enter'||e.isComposing)return;if(t.id=='nw')e.preventDefault(),e.repeat||A.addp().then(()=>{render();if(view()=='play'&&!S.form&&!S.nw&&[...Array(S.mode)].every((_,i)=>S.seats[i]))isTouch()?$('#nw')?.blur():$('[data-a=start]')?.focus()}); // 坐满了就收起键盘，露出“开始记分”
  else if(/^sc\d$/.test(t.id))($('#sc'+(+t.id[2]+1))||$('#fsave'))?.focus()});
let daT;document.addEventListener('input',e=>{const t=e.target,k=t.dataset.c,i=+t.dataset.i,v=t.value;if(!k)return;
  if(k=='nw')S.nw=v;else if(k=='imp')S.imp=v;else if(k=='old'){(S.old||=old0()).t=v;oldOut()}else if(k=='oldr'){S.old['r'+i]=v;oldOut()}else if(k=='oldd'){if(v)S.old.d=v;clearTimeout(daT);daT=setTimeout(oldOut,500)}else if(k=='oldl'){S.old.len=v;oldOut()}else if(k=='hnote')S.hand.note=v;else if(k=='date'){S.form.date=v;$('#fpre')?.remove()}else if(k=='note')S.form.note=v;
  else if(k=='adj')adjIn(i,v);else if(k=='adjk'){S.hand.to.k=+v;render()}
  else if(k=='sc'){S.form.sc[i]=v;fOut()}
  else if(k=='fs'){const f=S.form,j=v?f.seats.indexOf(v):-1,o=f.seats[i];f.seats=f.seats.map((x,q)=>q==i?v:q==j?o:x);if(j>=0&&j!=i)$('#fs'+j).value=o;fOut()} // 选到坐在别处的人，两个人对调
  else if(k=='setrv'){S.form.rv=v;setOut()}
  else if(k=='pre'){const p=PRE[i][v];if(p){for(const q of['start','ret','goal','tie'])$('#'+q+i).value=p[q];for(const q of['kiri','dbl','nofly','nocnt','noab'])$('#'+q+i).value=p[q]?'1':'';p.uma.forEach((x,j)=>$(`#uma${i}_${j}`).value=x)}}
  // 日期是一格一格填的，停手半秒再算，免得填到一半就换
  else if(k=='da'||k=='db'){S[k]=v;clearTimeout(daT);daT=setTimeout(render,500);return}
  else{if(k=='ft'&&v=='pick'&&!S.da&&!S.db){const l=done(),z=l.at(-1);if(z){S.db=dkey(z.ts);S.da=dkey(l.find(g=>g.ts>=z.ts-6*864e5).ts)}}if(k=='fg'&&v=='pick'&&S.fg)S.gp=S.fg.split(',');return S[k]=v,render()}dSave()});
for(const w of[760,1000])matchMedia(`(min-width:${w}px)`).addEventListener('change',()=>soft()); // 单栏、两栏的内容位置不同
// 改了规则没点保存就走开：提一句，点一下就存上。没填对的不提
const pic=p=>p?.catch(e=>{toast('这张图没画出来，刷新后再试一次');throw e});
let rLeft=null;function ruleLeft(){const c={};for(const n of[4,3])if(S.rd[n]){const r=ruleOf(S.rd[n]);if(!ruleBad(n,r)&&JSON.stringify(ruleOf(rule(n)))!=JSON.stringify(r))c['r'+n]=r}const k=Object.keys(c);if(!k.length)return;rLeft=c;setTimeout(()=>toast(`改过的${k.length>1?'':k[0]=='r4'?'四麻':'三麻'}规则还没有保存`,['svr','保存',''],12000))}
// 从一场、一位雀士退回列表时，回到刚才看的地方
const trl=[];if('scrollRestoration'in history)history.scrollRestoration='manual';
let nvt;addEventListener('hashchange',e=>{const ov=e.oldURL?.split('#')[1]||'play',bk=trl.at(-1)?.v==view()&&/-/.test(ov)?trl.at(-1).y:0;if(rv0!=view()){ry0=scrollY;rv0=view()}trl.at(-1)?.v==view()?trl.pop():trl.push({v:ov,y:ry0});if(trl.length>30)trl.shift();S.del='';S.fix='';if(view()!='rules-p')S.mg=null;if(!/^rules/.test(view())){if(/^rules/.test(ov))ruleLeft();S.rd={};S.imp=''}if(!/^(log|g-)/.test(view()))S.fp=S.mo='';S.two=null;if($('#dlg').open)$('#dlg').close();clearTimeout(nvt);document.body.classList.add('nv');if(Date.now()-tAt>500&&!$('#toast button'))$('#toast').textContent='';nvt=setTimeout(()=>document.body.classList.remove('nv'),760);render();scrollTo(0,bk);if(jr&&jr.h==location.hash){const{i}=jr,t=tch;A.jump(i,1);for(const ms of[60,300])setTimeout(()=>t==tch&&A.jump(i,1),ms)}jr=null});
// 从大牌、图鉴、雀士页点一手牌过去，直接停在那一局。走势图后画，会把它推下去，稳了再对两次
let jr=null;document.addEventListener('click',e=>{const a=e.target.closest('a[data-r]');jr=a?{h:a.hash,i:a.dataset.r}:null},true);
// 走势图重画的一瞬间 Safari 会把页面算矮，停在最下面一段的人会被往上推：和 render() 一样先撑住高度，画完放开
new ResizeObserver(()=>{if(!players||!games)return;const y=scrollY;app.style.minHeight=app.offsetHeight+'px';charts();app.offsetHeight;app.style.minHeight='';if(Math.abs(scrollY-y)>1)scrollTo(0,y)}).observe(app);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)busyT=Date.now();awk();if(!document.hidden&&fly)soft()});
addEventListener('claude:export',e=>{if(view()=='log'&&games)e.detail.setRows('#glist',rows())});

async function start(d){
  if(d&&d.S)S={...S,...d.S};document.documentElement.classList.toggle('net',NET);render();
  if(DEMO){const b=$('#inv');b.textContent='退出演示';b.dataset.a='xd';delete b.dataset.on;document.documentElement.classList.add('net')}
  if(LS&&$('link[rel=manifest]')&&/^http/.test(location.protocol))swOn();
  if(NET||LS)dls=netSave;else window.claude?.use?.('downloads').then(x=>dls=x).catch(()=>{});
  const T=setTimeout(()=>{err=NET?'连不上记分服务，仍在重试。请确认手机和记分的电脑连着同一个网络，电脑上的服务还开着。':'暂时连不上战绩数据，仍在重试。请检查网络，并确认已登录 claude.ai。';soft()},10000);
  db=NET?netDb():DEMO?await demoDb().catch(()=>null):LS?lsOk()?lsDb():null:await window.claude?.use?.('db').catch(()=>null)??null;
  if(!db){clearTimeout(T);err=LS?DEMO?'演示数据没有加载出来，请刷新试试。':'这个浏览器不让网页保存数据，战绩记不下来。多半是开了无痕浏览，或者禁用了网站数据，换个窗口或浏览器再试。':'读不到共享数据。请登录 claude.ai，再从分享链接打开这一页。';render();return}
  const need=new Set(['players','games','settings']);
  const sub=(c,f)=>db.collection(c).onSnapshot(s=>{f(s.docs.map(x=>({...x.data(),id:x.id})));if(!s.metadata.fromCache){need.delete(c);if(!need.size){clearTimeout(T);if(err!=FULL)err=''}}
    if(players&&games&&!S.seats.length){const l=[...games].sort((a,b)=>a.ts-b.ts).at(-1);if(l){S.seats=[...l.seats];S.mode=l.mode;S.len=l.len;S.task=!!l.task;offTab()}}soft()},()=>{clearTimeout(T);err='和共享数据的连接断开了，请刷新页面。';soft()});
  sub('players',l=>{players=l.filter(p=>typeof p.name=='string').sort((a,b)=>(a.ts||0)-(b.ts||0));S.seats=S.seats.map(x=>x&&!pl(x)?'':x)}); // 别处删掉的人，这里也离座
  sub('games',l=>{busyT=Date.now();const a=lg(),had=games&&new Set(games.map(g=>g.id));games=l.filter(good);lame=l.filter(g=>!good(g));bad=lame.length;if(!had)return;
    // 撤销过的那一局，别人已经记上了新的，就不能再恢复旧的
    const u=undone.filter(q=>(games.find(g=>g.id==q.id)?.rounds?.length??0)<=q.n);if(!busy&&u.length!=undone.length)unTo(u);
    if(busy){held??=a;return}follow(a,had)});
  setTimeout(keepAll,4000);
  // 正在保存时收到的变化，存完再照着处理一遍
  let held=null;later=()=>{const a=held;held=null;if(a)setTimeout(()=>{if(S.live==a.id&&!busy){follow(a,new Set(games.map(g=>g.id)));soft()}})};
  const fresh=g=>Date.now()-g.ts<6*36e5; // 导入的没打完的旧局不算新开的一场
  function follow(a,had){
    if(a&&S.fx){const b=games.find(g=>g.id==a.id);if(!b||sig(a)!=sig(b)){endHand();must=true;toast(b?OT+'刚更新了这一场，请看一下再改':'这一场已经被删掉了')}}
    else if(a){const b=games.find(g=>g.id==a.id),my=S.form?.id==a.id;
      if(!b){const o=!a.rounds?.length&&twinOf(a);S.live=o?o.id:'';S.hand=null;S.ri=[];must=true;if(my)S.form=null;if(o)syncRi();toast(o?'有人同时开了这一桌，已合到同一场':'这一场已经被作废了')}
      else if(b.status=='done'){S.live='';S.hand=null;S.ri=[];must=true;if(my)S.form=null;if(view()=='play'){finG={id:b.id};location.hash='g-'+b.id}toast('这一场已经结算了')}
      else{if(sig(a)!=sig(b)&&(S.hand||my)){endHand();must=true;if(my)S.form=null;toast(OT+'刚更新了这一场，请看一下再记')}syncRi();twin()}}
    else if(NET&&view()=='play'&&!S.live&&!S.form){const n=lives().filter(g=>!had.has(g.id)&&fresh(g));if(n.length==1&&lives().length==1){S.live=n[0].id;S.hand=null;syncRi()}}
    else if(NET&&!S.live&&!S.form&&view().startsWith('g-')){const n=lives().filter(g=>!had.has(g.id)&&fresh(g));if(n.length==1)toast('新的一场开始了',['table','去牌桌',n[0].id])}}
  sub('settings',l=>{const m=l.find(x=>x.id=='main');conf=m?strip(m):{}});
}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));
hot?.ready?hot.ready(start):start(hot?.data??{});
}
