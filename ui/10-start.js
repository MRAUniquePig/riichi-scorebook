/* ---------- 开局 ---------- */
const ruleTxt=r=>`${r.name&&r.name!='自定义'?r.name+'，':''}${nf(r.start)}\u00a0点起${r.ret>r.start?`，${nf(r.ret)}\u00a0返`:''}，马点\u00a0${r.uma.map(x=>sg(x,x%1?1:0)).join('/')}，${r.goal?`一位必要点数\u00a0${nf(r.goal)}，`:''}同分${r.tie=='seat'?'按座位':'平分'}${r.kiri?'，切上满贯':''}${r.nofly?'，不飞':''}${r.nocnt?'，无累计役满':''}`;
// 常来的人排前面：最近 40 场里打得多的在前
const roster=()=>{const c=Object.create(null);for(const g of done().slice(-40))for(const p of g.seats)c[p]=(c[p]||0)+1;return players.filter(p=>!p.off||S.seats.slice(0,S.mode).includes(p.id)).sort((a,b)=>(c[b.id]||0)-(c[a.id]||0))};
// 最近一起打过的几组人，不算已经坐着的这一组
const crews=n=>{const k=a=>[...a].sort().join(),now=k(S.seats.slice(0,n)),o=new Map();for(const g of done().reverse()){const q=k(g.seats);if(g.mode==n&&q!=now&&!o.has(q)&&g.seats.every(p=>pl(p)&&!pl(p).off))o.set(q,g);if(o.size>2)break}return[...o.values()]};
// 正在打的一桌：左边是牌桌上那块机芯，右边四家点数
const liveCard=g=>{const{st}=replay(g),n=g.mode,D=st.k%n,top=Math.max(...st.sc);const R=g.task&&replay(g);return`<section class="lvc pnl"><p class="lvh"><b>正在打</b><span>${kind(g)}${R?` ${R.tk[0].length} 比 ${R.tk[1].length}`:''}，${dkey(g.ts)==dkey(Date.now())?'':dn(dkey(g.ts)).split(' ')[0]+' '}${hm(g.ts)} 开始</span></p>${conT(g,st)}<ul>${g.seats.map((p,i)=>`<li><span><i role="img" aria-label="${WIND[(i-D+n)%n]}家">${wind((i-D+n)%n)}</i><em>${esc(nm(p))}</em></span><b class="n ${st.sc[i]<0?'neg':st.sc[i]==top?'tp1':''}">${nf(st.sc[i])}</b></li>`).join('')}</ul><button class="key" data-a="resume" data-v="${esc(g.id)}">继续记分</button></section>`};
// 规则的几个要点，一眼看完
const ruleBox=n=>{const r=rule(n);return`<section class="card"><div class="h"><h2>规则</h2><a class="ln sm" href="#rules-${n}">改规则</a></div><dl class="spec">${[['采用',r.name||'自定义'],['起始点数',nf(r.start)+(r.ret>r.start?`，${nf(r.ret)} 返`:'')],['马点',r.uma.map(x=>sg(x,x%1?1:0)).join(' ')],['一位必要点数',r.goal?nf(r.goal):'不限']].map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>`};
function vPlay(){
  const n=S.mode,L=lives(),s=S.seats.slice(0,n),full=s.filter(Boolean).length==n,D=done(),last=D.length?dkey(D.at(-1).ts):'',gs=D.filter(g=>dkey(g.ts)==last),R=roster(),first=!full&&R.length<n,e=[...Array(n).keys()].find(i=>!S.seats[i]),C=first?[]:crews(n),fr=flip;
  if(swapIn&&(!full||s.includes(swapIn)))swapIn='';if(fr)queueMicrotask(()=>dealWinds(fr));
  const w=[...Array(n)].map((_,i)=>S.seats[i]?`<button class="${i==sat||sat==-2?'fl':''}" data-a="unsit" data-v="${i}" aria-label="${WIND[i]}家 ${esc(nm(S.seats[i]))}，${swapIn?'换成 '+esc(nm(swapIn)):'点一下离座'}">${flipT('ESWN'[i])}<span>${esc(nm(S.seats[i]))}</span><small ${i?'':'class="zh"'}>${i?WIND[i]+'家':'起家'}</small></button>`:`<button class="no ${i==e?'nx':''}" disabled aria-label="${WIND[i]}家空位">${BK}<span>${i==e?'等人入座':'空位'}</span><small>${WIND[i]}家</small></button>`).join('');
  const add=`<input class="grow" id="nw" data-c="nw" maxlength="16" autocomplete="off" enterkeyhint="done" placeholder="${first?WIND[e]+'家的名字':'新雀士的名字'}" aria-label="${first?WIND[e]+'家的名字':'新雀士的名字'}" value="${esc(S.nw)}">`;
  return[`<div class="lob ${L.length?'duo':''}">${L.length?`<div class="lvs">${L.map(liveCard).join('')}</div>`:''}<section class="${L.length?'pnl':''} ntb">
  <div class="opt"><h2>${first?'先写下'+(n==4?'四':'三')+'家的名字':L.length?'再开一桌':'开一桌'}</h2><div class="row">${seg(chip('mode',4,'四麻',n==4&&!S.task),chip('mode',3,'三麻',n==3),chip('mode','t','任务',S.task,'aria-label="任务麻将"'))}${S.task?'':seg(chip('len','south','半庄',S.len=='south'),chip('len','east','东风',S.len=='east'))}</div></div>
  <div class="winds ${swapIn?'sub':''} ${L.length?'mini':''}" style="--n:${n}">${w}</div>${S.task&&!swapIn?`<p class="prs">${full?`<b>${esc(nm(s[0]))}、${esc(nm(s[2]))}</b><i>对</i><b>${esc(nm(s[1]))}、${esc(nm(s[3]))}</b>`:'坐对面的两个人一队，先把五个役各和过一次的队赢'}</p>`:''}
  ${first?`<div class="new1">${add}<button class="key" data-a="addp">坐下</button></div>`:swapIn?`<p class="subq" role="status"><span>换谁下来？<b>${esc(nm(swapIn))}</b> 坐谁的位子</span><button data-a="sit" data-v="">不换了</button></p>`:S.two?.k==n+[S.task,...s].join()&&L.some(g=>g.id==S.two.id)?`<p class="subq" role="status"><span>这几位有一桌还没打完</span></p><div class="cta c2"><button data-a="table" data-v="${esc(S.two.id)}">去那一桌</button><button data-a="start" data-v="1">另开一桌</button></div>`:`<div class="cta ${S.task?'c2':''}"><button class="${L.length?'alt':'key'}" data-a="start" ${full?'':'disabled'}>开始记分</button><button data-a="shuf" ${full?'':'disabled'}>抓风换座</button>${S.task?'':'<button data-a="quick">只录结果</button>'}</div>`}</section></div>`,
  homeTip()+(first?`<section class="card"><h2>怎么记</h2><ol class="how"><li>${T('1m')}<p><b>写名字，坐下</b>东家先坐庄。想随机定座位，人齐了点“抓风换座”。</p></li><li>${T('2m')}<p><b>每局点一下结果</b>谁和、谁放铳、几番几符，点数、本场、供托自动算。</p></li><li>${T('3m')}<p><b>打完看顺位</b>${LS?'马点算好。战绩只存在这台设备的浏览器里，打完把战绩图或链接发给大家。':'马点算好，战绩图可以直接发到群里。'}</p></li></ol>${demoLn()}
  ${R.some(p=>!s.includes(p.id))?`<div class="chips">${R.filter(p=>!s.includes(p.id)).map(p=>chip('sit',p.id,`<span>${esc(p.name)}</span>`)).join('')}</div>`:''}</section>${S.task?tkBox():ruleBox(n)}`:
  `<div class="cols${gs.length?' r':''}">${gs.length?'<div>':''}<section class="card"><div class="h"><h2>谁来打</h2><span class="dim sm">${full?'点没坐下的人，可以换人':'按东、南、西、北的顺序点名字入座'}</span></div>
  <div class="chips ${fr&&!noMove()?'hush':''}">${R.map(p=>{const i=s.indexOf(p.id);return chip('sit',p.id,(i>=0?(fr?flipT('ESWN'[i]):wind(i)):'')+`<span>${esc(p.name)}</span>`,i>=0||p.id==swapIn)}).join('')}</div>
  ${C.length?`<div class="crew"><h3>最近的牌搭子</h3>${C.map(g=>`<button data-a="crew" data-v="${esc(g.id)}"><span>${g.seats.map(p=>esc(nm(p))).join('、')}</span><small>${dkey(g.ts)==dkey(Date.now())?'今天':dn(dkey(g.ts)).split(' ')[0]}</small></button>`).join('')}</div>`:''}
  <div class="row">${add}<button data-a="addp">添加</button></div></section>${S.task?tkBox():ruleBox(n)}${gs.length?'</div>':''}
  ${gs.length?`<section class="card"><div class="h"><h2>${last==dkey(Date.now())?'今天':'上次 '+dn(last)}</h2><button class="tx" data-a="shotday" data-v="${last}" ${gs.every(g=>g.task)?'hidden':''}>生成战绩图</button></div>${sheet(gs)}</section>`:''}</div>${bkLeft()>9&&!INAPP?`<p class="bkr"><span>有 ${bkLeft()} 场还没有备份，换手机或清理浏览器会丢</span><button data-a="bk">下载备份</button></p>`:''}`)];
}
function seatsOk(a,n){const s=a.slice(0,n);if(s.length<n||s.some(x=>!x)){toast('请先选好每一家');return null}if(new Set(s).size<n){toast('同一个人不能坐两个位置');return null}return s}
// 抓风：四张风牌扣着洗，每人面前翻开一张，再按东南西北归位。o 是换座前的座位，画面已经是换好的样子，这里只是把过程补演一遍
let dealing=[];
function dealWinds(o){
  const c=[...document.querySelectorAll('.winds>button')],n=c.length;if(noMove()||n<3||!c[0].animate)return;
  const pit=c[1].offsetLeft-c[0].offsetLeft,h=c[0].querySelector('.ft').offsetHeight,X='perspective(700px) ',an=(e,k,x)=>dealing.push(e.animate(k,{fill:'backwards',...x}));dealing=[];
  c.forEach((b,i)=>{const a=o.indexOf(S.seats[i]),f=b.querySelector('.ft'),face=f.firstChild,back=f.lastChild,at=q=>((a+q)%n-a)*pit,y=(a%2?1:-1)*h*.16,t=640+a*90;
    an(b,[{transform:`translateX(${(a-i)*pit}px)`,easing:'cubic-bezier(.5,0,.15,1)'},{transform:'none'}],{duration:380,delay:1080});
    an(f,[{transform:'none',easing:'ease-in-out'},{transform:`translate(${at(2)}px,${y}px) rotate(${a%2?7:-6}deg)`,easing:'ease-in-out'},{transform:`translate(${at(1)}px,${-y}px) rotate(${a%2?-5:6}deg)`,easing:'cubic-bezier(.4,0,.3,1)'},{transform:'none'}],{duration:600});
    an(back,[{opacity:1,transform:X+'rotateX(0)'},{opacity:1,transform:X+'rotateX(-90deg)',easing:'step-end'},{opacity:0,transform:X+'rotateX(-90deg)'}],{duration:130,delay:t,easing:'ease-in'});
    an(face,[{opacity:0,transform:X+'rotateX(90deg)',easing:'step-start'},{opacity:1,transform:X+'rotateX(90deg)',offset:.01,easing:'cubic-bezier(.2,.8,.3,1)'},{opacity:1,transform:X+'none'}],{duration:210,delay:t+130});
    an(b.lastChild,[{opacity:0},{opacity:1}],{duration:200,delay:1360})})}
document.addEventListener('pointerdown',()=>{for(const a of dealing)a.finish();dealing=[]},true);
