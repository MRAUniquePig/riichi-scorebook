/* ---------- 换手机接着记（本机版） ----------
   牌桌只存在这一台手机里。没电了、要先走，就把打到一半的一桌也做成链接：#s-e…，e 后面一个字是谁已经立直，再后面和打完的一场是同一种写法 */
const live1=g=>{const s=gameIn(g.seats.map(nm),{...strip2(g),final:[...replay(g).st.sc]});return s&&'e'+(g.ri||[]).reduce((a,i)=>a|1<<i,0).toString(16)+s};
const liveOut=s=>{const o=gameOut(s.slice(2)),m=parseInt(s[1],16);if(!(m>=0))throw 0;const{final,...g}=o.g;return{p:o.p,g:{...g,status:'live',ri:[0,1,2,3].filter(i=>m>>i&1&&i<g.mode)}}};
const qrS=(m,t)=>{const n=m.length;return`<svg class="qr" viewBox="-3 -3 ${n+6} ${n+6}" role="img" aria-label="${t}" shape-rendering="crispEdges"><path fill="#fff" d="M-3-3h${n+6}v${n+6}h-${n+6}z"/><path fill="#1c2434" d="${m.map((r,y)=>r.map((c,x)=>c?`M${x} ${y}h1v1h-1z`:'').join('')).join('')}"/></svg>`};
// 这台手机上是不是也有这一桌：'' 没有，或者记得没有链接里多，可以接；same 一样；more 这里更多；done 这里已经打完
const hasL=g=>{const o=games.find(q=>q.id==g.id),r=x=>JSON.stringify(tidy(bare(x).rounds));return!o?'':o.status!='live'?'done':r(o)==r(g)?'same':(o.rounds||[]).length>(g.rounds||[]).length?'more':''};
// d 是不是在 o 后面接着记的：前面几局都一样
const grown=(o,d)=>{const n=(o.rounds||[]).length,r=x=>JSON.stringify(tidy(bare(x).rounds.slice(0,n)));return(d.rounds||[]).length>=n&&r(o)==r(d)};
function vTake(g){const k=hasL(g),n=(g.rounds||[]).length-midG(g),own=games.some(q=>q.id==g.id);
  return[`<div class="hd"><div><h2>接着记这一桌</h2><p>${n?`已经记了 ${n} 局`:'刚开局'}</p></div></div><div class="lob">${liveCard(g,k=='done'?`<button class="key" data-a="go" data-v="g-${esc(g.id)}">打开这一场</button>`:k?`<button class="key" data-a="table" data-v="${esc(g.id)}">继续记分</button>`:'<button class="key" data-a="take">接着记</button>')}</div>`,
    `<section class="card">${k=='done'?'<p>这一场在这台手机上已经打完了。</p>':k=='same'?'<p>这一桌已经在这台手机上，不用再接。</p>':k=='more'?'<p>这台手机上记得比链接里多，接着记就行。</p>':`<p>${own?'这台手机上也有这一桌，会换成链接里这一份。':`点“接着记”，这一桌就到了这台手机上${n?'，前面几局都在':''}。`}</p><p class="dim sm">打完在成绩单上点“发链接”，发给原来记分的人，他打开就能存。</p>${INAPP?`<p class="dim sm">在这个 App 里记的可能留不住。先${outB?'':MENU+'，'}用浏览器打开这一页，再接着记。</p>${outB}`:''}`}</section>`]}
const PA={
  give:async v=>{const g=games.find(g=>g.id==v&&g.status=='live');if(!g)return;if(!/^http/.test(location.protocol))return toast('这一页是从文件打开的，别的手机打不开它的链接');
    const s=live1(g),u=s?url0()+'#s-'+s:await packJ([{...strip2(g),status:'live',ri:g.ri||[]}]),s0=s&&live1(bare(g)),m=qrCode(u)||s0&&qrCode(url0()+'#s-'+s0),d=$('#dlg');d.setAttribute('aria-label','接着记这一桌');
    d.innerHTML=`<h2>接着记这一桌</h2>${m?qrS(m,'接着记这一桌的二维码'):''}<p>${m?'用另一台手机的相机扫一下':'把链接发到另一台手机上打开'}，再点“接着记”，前面几局都在。</p><p class="dim sm">那边接手以后，这里就先别记了。打完请他把成绩单的链接发过来，点开就能存。</p><div class="row"><button class="go grow" id="cpl">复制链接</button><button data-a="dx">关闭</button></div>`;
    $('#cpl').addEventListener('click',async e=>{const b=e.target;if(await copy(u))b.textContent='已复制'});d.showModal();hSync()},
  take:async()=>{const g=guest?.gs?.[0];if(g?.status!='live'||hasL(g))return;if(await keepGuest())A.table(g.id)},
  untake:async()=>{const t=took;if(t&&await save('games/'+t.id,t.x,'换回来了')){took=null;A.table(t.id)}}};
