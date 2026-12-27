/* ---------- 牌局的头尾：翻牌、终局揭晓、关键的几局 ---------- */
const noMove=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// 能翻面的牌：正面在下，牌背叠在上面，平时看不见牌背
const flipT=c=>`<span class="ft">${T(c)}${BK}</span>`;
// 当名次用的牌：读屏时念“2位”
const rkT=(n,f=T)=>f(n+'m').replace('<span',`<span role="img" aria-label="${n}位"`);
// 排行的名次用章：前三名金、银、铜，往后只画一个圈。牌只表示单场的顺位
const noM=n=>`<span class="mdl ${n<4?'g'+n:n>9?'dd':''}" role="img" aria-label="第 ${n} 名"><b>${n}</b></span>`;
let swapIn='',finG=null; // swapIn：坐满时等着换上来的人；finG：刚结算、还没揭晓过的那一场，只存在内存里
const EA={
  crew:v=>{S.seats=[...games.find(g=>g.id==v).seats];swapIn='';sat=-2},
  // 漏了负号时一键改正。预填的数字保持数字类型，单位不变
  minus:v=>{const c=S.form.sc,x=c[v];c[v]=typeof x=='number'?-x:String(x)[0]=='-'?String(x).slice(1):'-'+x},
  // 结算错了，接着打：去掉终局点数，回到牌桌。别人改过就不动
  reopen:async v=>{const g=games.find(g=>g.id==v);if(!g?.rounds?.length)return;const s0=sig(g),x=await save('games/'+v,()=>{const c=games.find(q=>q.id==v);if(!c||c.status!='done'||sig(c)!=s0)return null;const{final,...r}=strip(c);return{...r,status:'live',ri:[]}},'可以接着记了');if(x){S.del='';EA.table(v)}},
  table:v=>{S.live=v;S.hand=null;S.form=null;S.ri=[];S.nd=null;syncRi();location.hash='play'},
  again:v=>{const g=games.find(g=>g.id==v);S.seats=[...g.seats];S.mode=g.mode;S.len=g.len;S.task=!!g.task;location.hash='play'}
};
/* 终局揭晓：从末位翻到一位。整块重画时按已经过去的时间接着放，不会从头再来 */
const RV=2700,RVD=(n,j)=>200+(n-1-j)*400,revealing=g=>{if(finG?.id!=g.id)return false;if(!finG.t){finG.t=Date.now();setTimeout(()=>document.querySelector('.rv')?.classList.remove('rv'),RV+50)}const e=Date.now()-finG.t;if(noMove()||e>RV){finG=null;return false}const st=document.documentElement.style;st.setProperty('--e',-e+'ms');st.setProperty('--hit',RVD(g.mode,0)+680+'ms');return true};
document.addEventListener('pointerdown',()=>{const e=document.querySelector('.rv');if(e){e.classList.remove('rv');finG=null}},true);
/* 得分怎么来的：素点、马点、一位独得的返点差 */
function ptParts(g,s=settle(g.final,g.rule)){const{rule:r}=g,oka=(r.ret-r.start)*g.mode/1000;
  return g.final.map((x,i)=>{const a=(x-r.ret)/1000,tie=r.tie=='split'&&g.final.filter(y=>y==x).length>1,top=s.rank[i]==1&&!tie&&oka>0,u=Math.round((s.pt[i]-a-(top?oka:0))*10)/10,f=v=>sg(v,v%1?1:0);
    return`素点\u00a0${sg(a)}，马点\u00a0${f(u)}${top?`，头名\u00a0${f(oka)}`:tie?'（同分平分）':''}`})}
/* 一场里关键的几局：big 最大的和牌；turn 一位最后一次从别人手里抢过来；led 从哪一局起一直领先 */
// 剩余供托归一位的点数；手改过终局点数、对不上时返回 null
const leftover=g=>{if(!g.rounds?.length||g.task)return 0;const R=replay(g),{st}=R,w=settle(st.sc,g.rule).order[0],n=st.sticks*1000,e=endSc(g,R),is=f=>g.final.every((x,i)=>x==f(i));return is(i=>e[i])||is(i=>st.sc[i]+(i==w?n:0))?n:null};
function keyR(g){
  if(!g.rounds?.length)return null;
  const h=replay(g).h,n=g.mode,m=midG(g),w=settle(g.final,g.rule).order[0],mx=a=>Math.max(...a);let big=null,turn=null,led=null;
  h.forEach((x,i)=>{const k=stT(!i&&m?x.st:x.b,n),a=mx(x.b.sc)-x.b.sc[w],b=mx(x.st.sc)-x.st.sc[w],lead=x.st.sc.every((v,j)=>j==w||v<x.st.sc[w]);
    for(const q of x.wins)if(!big||q.pts>big.q.pts)big={i,x,q,k};
    if(b>0)turn=led=null;else if(a>0){turn={i,x,k,gap:a,from:settle(x.b.sc,g.rule).rank[w],last:i==h.findLastIndex(q=>q.r.type!='adj')};led=null}else if(lead&&!led&&!turn)led={i,x,k}});
  if(leftover(g)===null)turn=led=null; // 终局点数手动改过，逐局记录说明不了谁怎么赢的
  return{w,big,turn,led,n:h.length}}
// 一局的经过，一句话。返回的是原文，放进页面要先 esc
const actTxt=(g,{r})=>{const N=i=>nm(g.seats[i]);return r.type=='ron'?r.w.map(w=>N(w.p)).join('、')+' 荣和，'+N(r.loser)+' 放铳':r.type=='tsumo'?N(r.w[0].p)+' 自摸':r.type=='draw'?(r.nagashi?.length?N(r.nagashi[0])+' 流局满贯':'流局'):r.type=='abort'?r.why||'途中流局':r.type=='chombo'?N(r.p)+' 错和':'调整点数'};
const turnTxt=(g,{w,turn:t,big:b},brief)=>{const W=nm(g.seats[w]),a=actTxt(g,t.x).replace(W+' 流局满贯','流局满贯');return`${W} 落后 ${nf(t.gap)}\u00a0点${t.i==b?.i&&b.q.p==w&&b.q.pts>=8000?'，靠这手大牌反超':t.x.wins.some(q=>q.p==w)?`，${t.x.r.type=='tsumo'?'自摸':g.seats[t.x.r.loser]!=null&&settle(t.x.b.sc,g.rule).rank[t.x.r.loser]==1?'直击一位':'荣和'}反超`:`，${a}后升到一位`}${t.last||brief?'':'，领先到终局'}`};
const bigTxt=(g,b)=>actTxt(g,b.x.r.type=='ron'?{r:{...b.x.r,w:[b.q.w]}}:b.x);
// 赢的人是怎么赢的叫什么；最大的一手正好就是那一手的，和“最大和牌”写成一条
const keyT=({big:b,turn:t,led:l,w})=>[t?t.last?'最后一局逆转':'抢下一位':l?'一路领先':'',!!(t||l)&&(t||l).i==b?.i&&b.q.p==w];
function keyV(g){const k=keyR(g);if(!k)return'';const{big:b,turn:t,led:l,w}=k,it=(h,m,v,d,i)=>`<li><h3>${h}</h3><p><strong>${m}</strong>${v}</p><p class="dim sm">${d}</p><button class="tx" data-a="jump" data-v="${i}">看这一局</button></li>`,up=t&&`<span class="up" role="img" aria-label="从 ${t.from}位到 1位">${T(t.from+'m')}<i></i>${T('1m')}</span>`,yk=b&&esc([hlx(b.q.w,g.rule),...(b.q.w.yaku||[])].join('、'))+(b.q.w.dora?`、<span class="nb">宝牌 ${b.q.w.dora}</span>`:'');
  const o=[],[tn,one]=keyT(k),U=t?up:`<span class="up">${T('1m')}</span>`,D=t?turnTxt(g,k):`${nm(g.seats[w])} 从这一局起没有让出过一位`,x=t||l;
  if(b)o.push(it('最大和牌'+(one?'，'+tn:''),esc(b.k),`<b class="n">${nf(b.q.pts)}</b>`,`${esc(bigTxt(g,b))}<br>${yk}${b.q.w.tl?tlV(b.q.w.tl):''}${one?`<span class="kmu dim sm">${U}<span>${esc(D)}</span></span>`:''}`,b.i));
  if(x&&!one)o.push(it(tn,esc(x.k),U,esc(D),x.i));
  return o.length?`<section class="card"><h2>关键一局</h2><ul class="km">${o.join('')}</ul></section>`:''}
/* ---------- 数字键盘（触屏录点数用） ---------- */
const isTouch=()=>matchMedia('(pointer:coarse)').matches;let fresh=true; // fresh：刚点进这一格，下一个数字会替换原来的
const padOn=()=>document.body.classList.toggle('pdo',!!$('#pad:not([hidden])')); // 数字键盘开着：样式靠这个标记让位，旧浏览器不认 :has
function padAt(i){const f=S.form;if(!f)return;f.cur=i;fresh=true;document.querySelectorAll('.sc>div').forEach((e,j)=>e.classList.toggle('cur',j==i));const p=$('#pad');if(!p)return;p.hidden=i==null||!isTouch();padOn();if(p.hidden)return;
  // 键盘上面贴着合计提示；往上滚到几家都看得见，放不下时先保证正在填的这一家
  const m=$('#fm'),ph=p.offsetHeight;m.style.bottom=ph+'px';const a=$('.sc').getBoundingClientRect(),c=document.querySelectorAll('.sc>div')[i].getBoundingClientRect(),d=a.bottom-(innerHeight-ph-m.offsetHeight)+6;const y=c.top-12<0?c.top-12:Math.min(Math.max(d,0),c.top-12);if(Math.abs(y)>1)scrollBy({top:y,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
function padKey(k){const f=S.form,i=f?.cur;if(i==null)return;let s=String(f.sc[i]??'');const num=typeof f.sc[i]=='number'&&fresh,ip=$('#sc'+i);
  if(k=='hide'){ip.blur();return padAt(null)}
  if(k=='next'){if(fOk()&&!fVals().odd){ip.blur();padAt(null);A.saveform().then(render);return}const n=f.mode,e=[...Array(n).keys()].map(j=>(i+1+j)%n).find(j=>f.sc[j]===''&&j!=i)??(i+1)%n;padAt(e);return $('#sc'+e).focus({preventScroll:true})}
  if(k=='-'){s=s[0]=='-'?s.slice(1):'-'+s;fresh=fresh&&'-'}else if(k=='<'){s=s.slice(0,-1);fresh=false}else{s=(fresh?(fresh=='-'&&s[0]=='-'?'-':''):s)+k;fresh=false}
  if(s.length>7)return;f.sc[i]=num&&k=='-'?Number(s):s;ip.value=s;fOut()}
document.addEventListener('focusin',e=>{if(!S.form)return;const m=/^sc(\d)$/.exec(e.target.id||'');if(m){if(S.form.cur!=+m[1]||fresh!==false)padAt(+m[1]);if(isTouch())e.target.select()}else if(e.target.matches('input,select'))padAt(null)});
document.addEventListener('mousedown',e=>{if(e.target.closest('#pad'))e.preventDefault()});
document.addEventListener('click',e=>{const b=e.target.closest('#pad [data-k]');if(b)return padKey(b.dataset.k);const m=S.form&&/^sc(\d)$/.exec(e.target.id||'');if(m&&S.form.cur!=+m[1])padAt(+m[1])}); // 收起键盘后再点同一格，要能重新打开
