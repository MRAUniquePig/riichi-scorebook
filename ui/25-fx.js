/* ---------- 演出：立直、和牌、换局 ---------- */
// 都放在 #fx 里，不受重绘影响，放完就移除；对读屏隐藏，内容由 toast 和座位标签播报
const fxl=document.createElement('div');fxl.id='fx';fxl.setAttribute('aria-hidden','true');document.body.append(fxl);
// 记一局时的提示要念出来。面板每次都重写，所以朗读区单独放一个，内容变了才更新
const srl=document.createElement('div');srl.id='sr';srl.setAttribute('aria-live','polite');document.body.append(srl);
// 连着重绘几次只念最后一次：记下时面板会先按新场况画一遍再收起，那一遍的点数不对
let vq;const voice=t=>{t=t.replace(/&#(\d+);/g,(_,c)=>String.fromCharCode(c));clearTimeout(vq);vq=setTimeout(()=>{if(srl.textContent!=t)srl.textContent=t},50)};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let rit={},fxt,jt; // rit：立直棒几时到桌心，之前先不画
// 分数滚动：fly.t 之前显示旧分数，之后 0.8 秒滚到新分数。重绘多少次都接得上
const rolled=(a,b)=>{const k=Math.max(0,Math.min(1,(Date.now()-fly.t)/800));return k<1?Math.round((a+(b-a)*(1-(1-k)**3))/100)*100:b};
// 手机锁屏或切到后台时动画帧会停，所以收尾另有定时器，保证停在最终点数
const settled=on=>{for(const e of document.querySelectorAll('[data-from]'))e.textContent=nf(on?rolled(+e.dataset.from,+e.dataset.to):+e.dataset.to)};
function roll(){clearTimeout(jt);const f=()=>{const on=fly&&Date.now()-fly.t<800;settled(on);if(on)requestAnimationFrame(f)};jt=setTimeout(()=>{f();fxPay();jt=setTimeout(()=>settled(false),900)},Math.max(0,fly.t-Date.now()))}
// 每次重绘前比一比：同一场刚好多一局就放演出，多了立直的人就滑一根棒子。撤销、改旧局、刚打开都不算
function fxTick(g){
  if(!g||S.form){voice('');seen={};fly=null;fxEnd();return}
  const c=(g.rounds||[]).length,ed=S.hand?.at!=null,p=seen,go=p.id==g.id;seen={id:g.id,c,ed,h:!!S.hand,ri:[...S.ri]};if(p.h!=seen.h||p.ri?.some(i=>!S.ri.includes(i)))for(const e of fxl.querySelectorAll('.fxr'))e.remove(); // 进出录入时牌桌大小会变；点错取消的，字也马上收走
  if(go&&c==p.c+1&&hush){hush=false;fly=null;return} // 恢复刚撤销的一局，不再放一遍
  if(go&&c==p.c+1){const x=replay(g).h.at(-1),f=fly={id:g.id,d:x.d,x,t:0};f.t=Date.now()+fxWin(g,x);if(calm())f.t-=800;roll();const end=()=>{if(fly==f)Date.now()-f.t<2900?setTimeout(end,f.t+3000-Date.now()):(settled(false),fly=null)};end();return}
  if(!go||c!=p.c){fly=null;fxEnd();return}
  const l=ed||p.ed||calm()||document.hidden?[]:S.ri.filter(i=>!p.ri.includes(i));
  if(l.length){for(const i of l)rit[i]=Date.now()+420;return()=>l.forEach(i=>fxRi(g,i))}
}
function fxEnd(now){clearTimeout(fxt);const e=$('.fxw:not(.out)');if(!e)return;e.classList.add('out');setTimeout(()=>e.remove(),200);if(now&&fly&&fly.t>Date.now()){fly.t=Date.now();roll();soft()}}
fxl.addEventListener('click',()=>fxEnd(true));
document.addEventListener('keydown',()=>fxEnd(true));

/* 立直：棒子从座位滑到桌心，座位上落下“立直”二字 */
function fxRi(g,i){
  const n=g.mode,q=(i-ROT(g)+n)%n,m=$('.mat')?.getBoundingClientRect(),to=$('.ry.p'+q+' .rb')?.getBoundingClientRect(),s=$('.seat.p'+q)?.getBoundingClientRect();if(!m||!to||to.bottom<0)return;
  const e=document.createElement('div'),c=r=>[r.left+r.width/2,r.top+r.height/2],[x,y]=c(to),[a0,b]=c(s),a=Math.max(68,Math.min(innerWidth-68,a0)),v=q==1||q==3||(n==3&&q==2);
  e.className='fxr';e.style.cssText=`left:${x+scrollX}px;top:${y+scrollY}px;--x:${Math.max(24-x,Math.min(innerWidth-24-x,(a-x)*1.5))}px;--y:${(b-y)*1.5}px;--a:${v?90:0}deg`;
  const bw=$('.rb').offsetWidth,bh=$('.rb').offsetHeight;e.innerHTML=`<i class="bn" style="width:${bw}px;height:${bh}px;margin:${-bh/2}px 0 0 ${-bw/2}px"></i><b style="left:${a-x}px;top:${b-y}px;transform-origin:${a<innerWidth*.35?0:a>innerWidth*.65?100:50}% 50%">立直</b>`;
  fxl.append(e);setTimeout(()=>e.remove(),1150)}

/* 付点：点棒从付的人飞到收的人面前，和点数滚动同时走；赢来的供托从桌心出发 */
function fxPay(){
  const g=lg();if(!fly||fly.paid||!g||g.id!=fly.id||S.hand||calm()||document.hidden)return;fly.paid=true;
  const{r,b,d,wins}=fly.x,n=g.mode,m=$('.mat')?.getBoundingClientRect();if(!m||m.bottom<0||m.top>innerHeight||r.type=='adj')return;
  const c=s=>{const e=$('.mat '+s)?.getBoundingClientRect();return e&&[e.left+e.width/2+scrollX,e.top+e.height/2+scrollY]},at=i=>c('.seat.p'+(i-ROT(g)+n)%n),net=d.map((x,i)=>x+(r.riichi?.includes(i)?1000:0)),L=[],
    go=(p,q,k)=>{if(p&&q)for(let i=0;i<k;i++)L.push([p,q,i])};
  const get=net.map((x,i)=>x>0?i:-1).filter(i=>i>=0),pay=net.map((x,i)=>x<0?i:-1).filter(i=>i>=0);
  for(const i of pay){const k=get.length>1?1:-net[i]>=8000?3:-net[i]>=2000?2:1;for(const j of get)go(at(i),at(j),k)}
  if(wins.length&&b.sticks+(r.riichi||[]).length)go(c('.con'),at(wins[0].p),1);
  for(const[p,q,i]of L){const e=document.createElement('i'),x=q[0]-p[0],y=q[1]-p[1];e.className='bn pay';e.style.cssText=`left:${p[0]+x*.2}px;top:${p[1]+y*.2}px;--x:${x*.56}px;--y:${y*.56}px;--a:${(Math.atan2(y,x)*180/Math.PI).toFixed(1)}deg;--o:${(i-(i>1?3:0))*9}px;--d:${i*90}ms`;fxl.append(e);setTimeout(()=>e.remove(),1100)}}

/* 进最后一局时亮出四家的顺位和与一位的差距 */
const stand=(g,st)=>{const s=settle(st.sc,g.rule),t=st.sc[s.order[0]];return`<ol class="std">${s.order.map((i,j)=>`<li style="--d:${340+j*90}ms">${T(j+1+'m')}<b>${esc(nm(g.seats[i]))}</b><span class="n">${nf(st.sc[i])}</span><span class="n g">${j?sn(st.sc[i]-t):''}</span></li>`).join('')}</ol>`};
/* 和牌、流局、错和 */
const YMT={国士无双:'1m9m1p9p1s9sESWNPFC C',国士无双十三面:'1m9m1p9p1s9sESWNPFC',四暗刻:'### ### ### ### ##',四暗刻单骑:'### ### ### ### #',大三元:'PPP FFF CCC',小四喜:'EEE SSS WWW NN',大四喜:'EEE SSS WWW NNN',字一色:'EEE SSS WWW PPP CC',绿一色:'2s3s4s6s8sF',清老头:'1m1m1m 9m9m9m 1p1p1p 9p9p9p 1s1s',四杠子:'#### #### #### ####',九莲宝灯:'1m1m1m2m3m4m5m6m7m8m9m9m9m',纯正九莲宝灯:'1m1m1m2m3m4m5m6m7m8m9m9m9m'};
// 名字长的分两行拍
const YMB={国士无双十三面:['国士无双','十三面'],四暗刻单骑:['四暗刻','单骑'],纯正九莲宝灯:['纯正','九莲宝灯']};
const bigT=(s,d=0,k='')=>[...s].map((c,i)=>`<i class="bt ${k}" style="--d:${d+i*110}ms;--r:${[-5,4,-3,5][i%4]}deg">${esc(c)}</i>`).join('');
const lvOf=(g,w)=>{const b=base(w.han,w.fu,g.rule.kiri);return b>=8000?5:b>=6000?4:b>=4000?3:b>=3000?2:b>=2000?1:0};
const lvTxt=(g,w)=>{const l=lvOf(g,w);return l==5?(w.han>=26?xym(w.han/13):'役满'):['','满贯','跳满','倍满','三倍满'][l]||`${w.han}番${w.fu}符`};
function fxWin(g,x,again){
  if(!again&&(calm()||document.hidden))return 0;
  const{r,b,st,wins}=x,n=g.mode,N=i=>esc(nm(g.seats[i])),D=b.k%n,sw=i=>wind((i-D+n)%n);if(r.type=='adj')return 0;
  const lv=wins.length?Math.max(...wins.map(w=>lvOf(g,w.w))):0,wp=wins[0]?.p??r.nagashi?.[0]??r.p,q=wp==null?0:(wp-ROT(g)+n)%n,V=[[0,1],[1,0],n==3?[-1,0]:[0,-1],[-1,0]][q];
  const yl=w=>(w.yaku||[]).filter(y=>lv<5||YK.find(k=>k[0]==y)?.[1]<13),yk=w=>{const l=[...yl(w).map(esc),...(w.dora&&lv<5?['宝牌\u00a0'+esc(w.dora)]:[])];return l.length?`<p class="yl">${l.map((y,i)=>`<span style="--d:${620+i*60}ms">${y}</span>`).join('')}</p>`:''};
  let h='',ms=1500+[0,300,500,700,900][lv]||0;
  if(wins.length>1){ // 一炮多响
    h=`<div class="bts">${bigT('荣和')}</div><ul class="mw">${wins.map((w,i)=>`<li style="--d:${380+i*160}ms">${sw(w.p)}<b>${N(w.p)}</b><em>${esc(lvTxt(g,w.w))}</em><strong class="n">${nf(w.pts)}</strong></li>`).join('')}</ul><p class="sb">${N(r.loser)} 放铳</p>`;ms+=500}
  else if(wins.length&&lv==5){
    const w=wins[0],ym=(w.w.yaku||[]).filter(y=>YK.find(k=>k[0]==y)?.[1]>=13),names=ym.length?ym:[lvTxt(g,w.w)],q=w.w.tl&&tlP(w.w.tl),t=q?[...q.h].sort((a,b)=>a-b).map(t=>TN[t]).join('')+' '+TN[q.w]+q.m.map(({k,t})=>' '+(k=='s'?[0,1,2].map(i=>TN[t+i]).join(''):k=='a'?'#'+TN[t]+TN[t]+'#':TN[t].repeat(k=='g'?4:3))).join(''):ym.length==1&&YMT[ym[0]],tl=t?t.match(/ |#|\d[mps]|[A-Z]/g):[],len=tl.filter(c=>c!=' ').length,gap=tl.length-len;let d=tl.length?250+len*45+250:200,k=0;
    const nmT=names.flatMap(s=>YMB[s]||[s]).map((s,_,a)=>{const l=[...s].length,o=`<div class="ym c${a.length>names.length?4:l}" style="--k:${l};--d0:${d+(l-1)*110}ms">${bigT(s,d,'')}</div>`;d+=l*110;return o}).join('');
    h=`<p class="cp">${dn(dkey(Date.now())).split(' ')[0]}　${kn(b,n)}${b.honba?`　${b.honba} 本场`:''}</p>${tl.length?`<div class="hd2" style="--n:${len};--g:${gap}">${tl.map(c=>c==' '?'<u></u>':`<span style="--d:${250+k++*45}ms">${c=='#'?BK:T(c)}</span>`).join('')}</div>`:''}<div class="yms m${names.length}${names.some(x=>YMB[x])?' mb':''}">${nmT}</div><div class="yb" style="--d:${d+260}ms"><p class="wn">${sw(w.p)}<b>${N(w.p)}</b></p><p class="sb">${ym.length?esc(lvTxt(g,w.w))+'　':''}${r.type=='ron'?`荣和，${N(r.loser)} 放铳`:'自摸'}${paoN(w.w,g.rule,r.loser)?`，${N(w.w.pao)} 包牌`:''}</p><p class="pts n">${nf(w.pts)}</p></div><i class="rd" style="--d:${d-40}ms"></i>`;ms=d+4600}
  else if(wins.length){
    const w=wins[0],D0=g.rule;h=`<p class="wn">${sw(w.p)}<b>${N(w.p)}</b></p><div class="bts">${bigT(r.type=='ron'?'荣和':'自摸')}</div><div class="lv"><b>${esc(lvTxt(g,w.w))}</b></div><p class="pts n">${nf(w.pts)}</p><p class="sb">${r.type=='ron'?N(r.loser)+' 放铳':payTxt(w.w,'tsumo',D,n,D0)}</p>${yk(w.w)}`;if(lv==4)h=`<p class="wn">${sw(w.p)}<b>${N(w.p)}</b><i>${r.type=='ron'?'荣和':'自摸'}</i></p><div class="ym c3" style="--k:3">${bigT(lvTxt(g,w.w),80)}</div><p class="pts n">${nf(w.pts)}</p><p class="sb">${r.type=='ron'?N(r.loser)+' 放铳':payTxt(w.w,'tsumo',D,n,D0)}</p>${yk(w.w)}`;if((w.w.yaku||[]).length)ms+=300}
  else if(r.type=='chombo')h=`<div class="bts">${bigT('错和')}</div><p class="wn">${sw(r.p)}<b>${N(r.p)}</b></p><p class="sb">满贯罚点，本局重打</p>`;
  else{const l=r.tenpai||[],m=r.nagashi||[];h=r.why?`<div class="ym c4" style="--k:4">${bigT(r.why)}</div>`:`<div class="bts">${bigT('流局')}</div>`;h+=(m.length?`<div class="lv"><b>流局满贯</b></div><p class="wn"><b>${m.map(N).join('、')}</b></p><p class="sb">${l.length==n?'全员听牌':l.length?l.map(N).join('、')+' 听牌':'全员未听'}</p>`:r.type=='abort'?`${r.why==AB[4][0]?`<div class="b4">${bn(4)}</div>`:''}<p class="sb">${r.why?'':'途中'}流局，庄家连庄，${st.honba} 本场</p>`:l.length&&l.length<n?`<p class="wn">${l.map(i=>`<span>${sw(i)}<b>${N(i)}</b></span>`).join('')}</p><p class="sb">听牌</p>`:`<p class="wn">${l.length?'全员听牌':'全员未听'}</p>`);ms=m.length?1700:1300}
  if(x.tk?.length){const R=replay(g),k=x.tk[0].i;h+=`<div class="tkx">${[0,1].map(s=>{const l=x.tk.filter(q=>q.p%2==s);return l.length?`<p><b>过关</b>${l.map(q=>q.t).join('、')}${pips(g.task.length,R.tk[s].filter(q=>q.i<=k).length)}</p>`:''}).join('')}</div>`;ms+=700}
  // 进新的一场风或最后一局时多一页，平时只翻桌心的机芯
  const over=!again&&!!fin(g,replay(g)),ext=st.k>lastK(g),last=ext||st.k==lastK(g),pg2=!again&&!over&&st.k!=b.k&&(st.k==lastK(g)||st.k%n==0);
  fxEnd();const e=document.createElement('div');e.className=`fxw l${lv} w-${{ron:'ron',tsumo:'tsumo'}[r.type]||(r.type=='chombo'?'cb':'draw')}`;e.style.cssText=`--vx:${V[0]};--vy:${V[1]};--T:${ms}ms`;
  e.innerHTML=`<i class="bg"></i><div class="pg ${pg2?'sw':''}">${h}</div>${pg2?`<i class="bg b2"></i><div class="pg pgb"><span class="wt">${wind(Math.floor(st.k/n)%4)}</span><strong>${kn(st,n)}</strong><p class="sb">${ext?`<em>${extN(g)}</em>`:last?'<em>最后一局</em>':''}庄家 ${N(st.k%n)}</p>${last?stand(g,st):''}</div>`:''}`;
  fxl.append(e);if(pg2)ms+=last?2600:1250;fxt=setTimeout(fxEnd,ms);return ms}
