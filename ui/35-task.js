/* ---------- 任务麻将（天和街）：规则、对照牌、录入时点过关、成绩单 ---------- */
// 队名就是两个人的名字。s 是 0（东、西起家的两位）或 1（南、北起家的两位）
const duo=(g,s)=>g.seats.filter((_,i)=>i%2==s).map(nm).join('、'),TKS={三色同顺:'三色',一气通贯:'一气',混全带幺九:'混全'},tkS=t=>TKS[t]||t;
const TKR=[['对家','坐对面的两个人一队：东和西，南和北。'],['赢法',`先把五个役各和过一次的队赢：${TASK.join('、')}。`],['过关','队里谁和都算，副露也算，队友放铳也算。一手带两个就过两个。纯全带幺九、混老头、四暗刻、二杯口不能顶替。'],['点数','照常算点。有人的点数到 0 或以下，对面那队直接赢。'],['接着打','没有最后一局。打完南四局回到东一局，点数接着算，直到分出胜负。'],['平手','一手牌让两边同时够了条件，算平手。没分出胜负就收摊，也算平手。']];
const tkBox=()=>`<section class="card"><div class="h"><h2>先和五役</h2><span class="dim sm">任务麻将</span></div><dl class="jr">${TKR.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><p class="dim sm">出自福本伸行的麻将漫画《天和街浪子》，是东西决战的玩法。谁和谁一队、点数接着算、平手，这三条原作没有写清，是这里定的。</p></section>`;
// 牌桌上每家名字下面的五张小牌：过一个翻一张
const pips=(n,k)=>`<span class="pp">${[...Array(n)].map((_,i)=>`<i ${i<k?'class="ok"':''}></i>`).join('')}</span>`;
/* 对照牌：中间是任务，左右两队各一格，过了就把那手牌放进去 */
function tkBoard(g,R=replay(g)){
  const c=(s,t)=>{const x=R.tk[s].find(q=>q.t==t),h=x&&R.h[x.i];return x?`<div class="tc s${s} ok">${how(h.r)}<p><b>${esc(nm(g.seats[x.p]))}</b><small>${kn(h.b,g.mode)}</small></p></div>`:`<div class="tc s${s}"><i class="hw sl" role="img" aria-label="还没过"></i></div>`};
  const T=s=>`<div class="th s${s}"><b class="n">${R.tk[s].length}</b><span>${g.seats.filter((_,i)=>i%2==s).map(p=>`<span>${esc(nm(p))}</span>`).join('')}</span></div>`;
  return`<div class="tkb">${T(0)}<i class="vs">比</i>${T(1)}${g.task.map(t=>`${c(0,t)}<a href="${yLink(t)}">${esc(t)}</a>${c(1,t)}`).join('')}</div>`}
/* 录入时：这一手带着哪几个任务。这一队过了的不能再点；说了有副露，就不能是七对子 */
const tkHad=w=>{const g=lg();return g?.task?replay(cut(g,S.hand?.at)).tk[w.p%2].map(x=>x.t):[]}; // 这一队之前已经过了的
function tkRow(g,w){const on=tkOf(w,g.task),had=tkHad(w);
  return`<div class="tkr" role="group" aria-label="这一手过了哪些任务"><span>过关</span>${g.task.map(t=>{const d=had.includes(t),x=w.open&&!YK[yIx(t)][2];return chip('tk',t,tkS(t),on.includes(t)&&!d&&!x,`${d||x?'disabled':''} aria-label="${t}${d?'，已经过了':''}"`)}).join('')}</div>`}
// 选过普通役种的，点过关就等于点那个役，番数一起变；只点了番符的，单独记在 w.tk
// 点了过关以后，最少几番、哪几种符。七对子只有 25符；三暗刻三组暗刻就有 12 符，不会是 30符
const tkBad=(w,h,f)=>{const l=w?.tk;if(!l?.length||h>4||w.yaku?.some(y=>!isYm(y)))return false;if(l.includes('七对子')?f!=25:f==25)return true;return h<l.reduce((s,t)=>s+(YK[yIx(t)][2]||YK[yIx(t)][1]),0)||f<40&&l.includes('三暗刻')};
const TA={tk:v=>{const g=lg(),w=curW(),h=S.hand;if(!g?.task||!w)return;if(w.yaku?.some(y=>!isYm(y)))return A.y(v);
  const l=tkOf(w,g.task);if(v=='七对子'){if(l.includes(v)){if(w.han<5&&w.fu==25){w.han=0;w.fu=30}}else if(w.han&&w.han<5){w.fu=25;if(!fuOk(w.han,25,h.type=='tsumo'))w.han=0}}
  w.tk=l.includes(v)?l.filter(x=>x!=v):[...l.filter(x=>!clash(x,v,4)),v];if(v!='七对子'&&w.tk.includes(v)&&w.han<5&&w.fu==25){w.han=0;w.fu=30}if(tkBad(w,w.han,w.fu))w.han=0}};
// 存进对局的样子：选过役种的不用另记
const tkOut=(g,w)=>{const{tk,...r}=w;if(!g.task||w.yaku?.some(y=>!isYm(y)))return r;const l=tkOf(w,g.task).filter(t=>!w.open||YK[yIx(t)][2]);return l.length?{...r,tk:l}:r};
// 结果的一句话。e 是 tkEnd 的结果
const tkSay=(g,R,e,brief)=>!e?'没分出胜负就收了，算平手':e.s<0?'两边同时够了条件，平手':e.why=='clear'?`${brief?'':duo(g,e.s)+' '}五个任务全过`:`${e.lo.map(i=>nm(g.seats[i])).join('、')} 没点了${brief?'':`，${duo(g,e.s)} 赢`}`;
/* 成绩单 */
function vTask(g){const R=replay(g),h=R.h,e=tkEnd(g,R),W=e&&e.s>=0?e.s:-1,rv=revealing(g),s=W<0?0:W,D=j=>200+(3-j)*330,mk=i=>W<0?'平':i%2==W?'胜':'负',o=[...g.seats.keys()].sort((a,b)=>(a%2!=s)-(b%2!=s)||g.final[b]-g.final[a]),B=big1(g,h);
  return[`<p class="crumb"><a href="#log">记录</a>${dn(dkey(g.ts))} ${hmn(g.ts)}，${kind(g)}${g.note?'，'+esc(g.note):''}</p>
  <div class="end tke ${rv?'rv':''}"><div class="hero" style="--d:${D(0)+150}ms">${W<0?`<span class="ft">${T('P')}${BK}</span>`:rkT(1,flipT)}<div class="wd"><h2>${W<0?'平手':g.seats.filter((_,i)=>i%2==W).map(p=>`<a href="#p-${esc(p)}">${esc(nm(p))}</a>`).join('、')}</h2><div class="t n">${R.tk[s].length}<i>比</i>${R.tk[1-s].length}</div><p><span>${esc(tkSay(g,R,e,1))}</span></p></div></div>
  <ol class="res">${o.map((i,j)=>{const l=R.tk[i%2].filter(x=>x.p==i).map(x=>tkS(x.t));return`<li style="--d:${D(j)}ms">${flipT('ESWN'[i])}<div class="wd"><p><a href="#p-${esc(g.seats[i])}"><b>${esc(nm(g.seats[i]))}</b><small>${l.length?'过了 '+esc(l.join('、')):'没有过关'}</small></a></p><b class="n ${g.final[i]<=0?'neg':''}">${nf(g.final[i])}</b><b class="pt1">${mk(i)}</b></div></li>`}).join('')}</ol></div>`,
  `${gActs(g,h,0)}<div class="cols gm"><div><section class="card"><h2>过关</h2>${tkBoard(g,R)}</section>${B?`<section class="card"><ul class="km">${B}</ul></section>`:''}<section class="card"><h2>点数走势</h2><div data-chart="g" data-g="${esc(g.id)}"></div></section></div><section class="card"><div class="h"><h2>${h.length} 局经过</h2>${fixB(g)}</div>${hist(g,h,S.fix==g.id&&'d')}</section></div><p class="dim sm">规则：任务麻将，${nf(g.rule.start)}\u00a0点起，对家一队，先把五个役各和过一次的队赢，有人点数到 0 或以下就输。不算进排行的得分和顺位。</p>`]}
const big1=(g,h)=>{let b=null;h.forEach((x,i)=>{for(const q of x.wins)if(!b||q.pts>b.q.pts)b={i,x,q}});return b&&`<li><h3>最大和牌</h3><p><strong>${kn(b.x.b,g.mode)}</strong><b class="n">${nf(b.q.pts)}</b></p><p class="dim sm">${esc(bigTxt(g,b))}<br>${esc([hlx(b.q.w,g.rule),...(b.q.w.yaku||[])].join('、'))}</p><button class="tx" data-a="jump" data-v="${b.i}">看这一局</button></li>`};
// 提前收摊要再点一次确认；分出胜负了直接结算
async function tkFin(){const g=lg(),R=replay(g),k='end'+g.id,s0=sig(g);if(!tkEnd(g,R)&&S.del!=k)return S.del=k;
  if(await save('games/'+g.id,()=>{const c=lg();if(!c||sig(c)!=s0)return null;const{ri,...r}=strip(c);return{...r,final:[...replay(c).st.sc],status:'done'}})){S.seats=[...g.seats];S.del='';S.live='';S.ri=[];S.hand=null;S.fp='';finG={id:g.id};location.hash='g-'+g.id}}
const taskTxt=g=>{const R=replay(g),e=tkEnd(g,R),s=e?.s==1?1:0;return`${dn(dkey(g.ts))} ${hmn(g.ts)}，${kind(g)}\n${tkSay(g,R,e)}\n`+[s,1-s].map(q=>`${duo(g,q)}：过了 ${R.tk[q].length} 个${R.tk[q].length?`（${R.tk[q].map(x=>x.t).join('、')}）`:''}`).join('\n')+'\n'+g.seats.map((p,i)=>nm(p)+' '+nf(g.final[i])).join('，')};
// 个人页的一块：几胜几负，五个任务各过了几次
const tkGs=()=>done().filter(g=>g.task&&inT(g)&&inG(g));
const tkMine=id=>{const p=tkStats(tkGs()).find(p=>p.id==id),k=(v,t)=>`<div><b class="n">${v}</b>${t}</div>`;return p?`<section class="card"><h2 class="ttl">任务麻将</h2><div class="kpi k4">${k(p.w,'胜')+k(p.l,'负')+k(p.d,'平')+k(pc(p.w,p.n),'胜率')}</div><div class="tkm">${TASK.map(t=>`<div class="${p.by[t]?'':'z'}"><b class="n">${p.by[t]||0}</b>${tkS(t)}</div>`).join('')}</div><p class="dim sm">下面一行是五个任务各过了几次。</p></section>`:''};
// 排行页的一张小表：和得分、顺位分开算
const tkCard=()=>{const l=tkStats(tkGs());return l.length?`<section class="card tks"><h2 class="ttl">任务麻将</h2><table><thead><tr><th>雀士</th><th>胜</th><th>负</th><th>平</th><th>胜率</th><th>过关</th></tr></thead><tbody>${l.map(p=>`<tr><td class="nm2"><a href="#p-${esc(p.id)}">${esc(nm(p.id))}</a></td><td class="n">${p.w}</td><td class="n">${p.l}</td><td class="n">${p.d}</td><td class="n">${pc(p.w,p.n)}</td><td class="n">${p.c}</td></tr>`).join('')}</tbody></table><p class="dim sm">单独算，不进总得分和顺位。</p></section>`:''};
