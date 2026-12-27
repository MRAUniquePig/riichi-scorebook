/* ---------- 打法：和同伴比、称号 ---------- */
const H0=60,N0=10; // 逐局记满这么多局、打满这么多场，才下结论
// 名称、[分子, 分母]、写法、差的写法、半格代表多大的差、方向（1 越大越好，0 不分好坏）
const SM=[['和牌率',p=>[p.win,p.hands],p1,.08,1],['放铳率',p=>[p.deal,p.hands],p1,.06,-1],['立直率',p=>[p.ri,p.hands],p1,.1,0],['平均打点',p=>[p.wp,p.win],i0,2500,1],['避四率',p=>[p.n-p.r[p.m-1],p.n],p1,.2,1]];
function stylePool(l,id){const o={win:0,deal:0,ri:0,wp:0,ts:0,ten:0,draws:0,hands:0,n:0,r:[0,0,0,0]};for(const p of l)if(p.id!=id){for(const k in o)if(k!='r')o[k]+=p[k];p.r.forEach((x,i)=>o.r[i]+=x);o.m=p.m}return o}
// 只有回放才知道的：最大的一次和牌、门清和副露、从落后追到一位
function styleX(gs,id){const x={big:null,cl:0,op:0,oc:0,oo:0,fst:0,come:0,ym:[]};
  for(const g of gs){const i=g.seats.indexOf(id);if(i<0||!g.rounds?.length)continue;const h=replay(g).h,s=settle(g.final,g.rule);
    if(s.rank[i]==1&&settle(h.at(-1).st.sc,g.rule).rank[i]==1){x.fst++;const b=(h.filter(q=>q.r.type!='adj').at(-1)||h.at(-1)).b.sc;if(Math.max(...b)>b[i])x.come++}
    for(const[ix,{r,b,wins}]of h.entries())for(const w of wins)if(w.p!=i){if(w.w.yaku?.length)w.w.open?x.oo++:x.oc++}else{if(!x.big||w.pts>x.big.pts)x.big={pts:w.pts,w:w.w,t:r.type,g,i:ix,k:kn(b,g.mode),from:r.type=='ron'?g.seats[r.loser]:''};if(w.w.yaku?.length)w.w.open?x.op++:x.cl++;if(w.han>=13)x.ym.push((w.w.yaku||[]).filter(n=>YK.find(y=>y[0]==n)?.[1]>12).join('、')||'役满')}}
  return x}
// 称号：每个都要有数据依据。z 是和同伴的差相当于几个标准误（两边的偶然都算进去），不到 Z0 多半是手气，不算
const Z0=1.65;
function titles(p,o,x){
  const L=[],add=(g,t,why,z)=>L.push({g,t,why,z}),z=(a,b,c,d)=>{const q=(a+c)/(b+d);return(a/b-c/d)/Math.sqrt(q*(1-q)*(1/b+1/d)||1)},vs=(n,a,b,c,d)=>`${n} ${pc(a,b)}，同伴平均 ${pc(c,d)}`,last=p.r[p.m-1];
  if(x.ym.length)add('ym','役满持有',`和过 ${x.ym.length>1?x.ym.length+' 次役满：':''}${[...new Set(x.ym)].join('、')}`,9);
  if(p.hands>=H0&&o.hands>=H0){
    const w=z(p.win,p.hands,o.win,o.hands),d=-z(p.deal,p.hands,o.deal,o.hands),r=z(p.ri,p.hands,o.ri,o.hands),a=p.win?p.wp/p.win:0,b=o.win?o.wp/o.win:0;
    if(d>=Z0)add('d','铁壁',vs('放铳率',p.deal,p.hands,o.deal,o.hands),d);
    if(r>=Z0)add('r','立直麻将',vs('立直率',p.ri,p.hands,o.ri,o.hands),r);
    if(w>=Z0)add('w',a&&a<b*.9?'速攻手':'常和常胜',vs('和牌率',p.win,p.hands,o.win,o.hands)+(a&&a<b*.9?`；平均打点 ${i0(a)}，不贪大`:''),w);
    if(d<=-Z0&&w>=.4)add('d','对攻派',`和牌率 ${pc(p.win,p.hands)}、放铳率 ${pc(p.deal,p.hands)}，都比同伴高`,-d);
    if(p.win>=15&&b){const t=(a/b-1)/.85/Math.sqrt(1/p.win+1/o.win);if(t>=Z0)add('a','重炮手',`平均打点 ${i0(a)}，同伴平均 ${i0(b)}`,t)}
    if(p.win>=15&&o.win){const t=z(p.ts,p.win,o.ts,o.win);if(t>=Z0)add('t','自摸党',vs('自摸占和牌的',p.ts,p.win,o.ts,o.win),t)}
    if(p.draws>=12&&o.draws){const t=z(p.ten,p.draws,o.ten,o.draws);if(t>=Z0)add('n','听牌功夫',vs('流局听牌率',p.ten,p.draws,o.ten,o.draws),t)}}
  const y=x.cl+x.op,u=x.oc+x.oo;if(y>=10&&u>=10){const t=z(x.cl,y,x.oc,u);if(t>=Z0)add('o','门清党',vs('记了役种的和牌，门清占',x.cl,y,x.oc,u),t);else if(t<=-Z0)add('o','副露派',vs('记了役种的和牌，副露占',x.op,y,x.oo,u),-t)}
  if(p.n>=N0){
    const q=1/p.m,t=z(p.n-last,p.n,o.n?o.n-o.r[p.m-1]:p.m-1,o.n||p.m),f=z(p.r[0],p.n,o.r[0]||1,o.n||p.m),e=(p.r[0]+last)/p.n,c=(2*e-1)*Math.sqrt(p.n);
    if(t>=Z0)add('p',p.m==4?'避四达人':'避三达人',`${p.n} 场只有 ${last} 次末位（${pc(last,p.n)}），同伴平均 ${pc(o.r[p.m-1],o.n)}`,t);if(f>=Z0)add('p','一位常客',`${p.n} 场拿了 ${p.r[0]} 次一位（${pc(p.r[0],p.n)}），同伴平均 ${pc(o.r[0],o.n)}`,f);
    if(p.m==4&&c>=Z0)add('p','大起大落',`${p.n} 场里 ${p.r[0]+last} 场不是一位就是四位`,c);if(p.m==4&&c<=-Z0)add('p','稳扎稳打',`${p.n} 场里 ${p.n-p.r[0]-last} 场是二位或三位`,-c);
    p.seat.slice(0,p.m).forEach((s,i)=>{const m=p.n-s.n;if(s.n<6||m<6)return;const a=s.rs/s.n,b=(p.rs-s.rs)/m,k=(a-b)/Math.sqrt((p.m*p.m-1)/12*(1/s.n+1/m));if(Math.abs(k)>=2.4)add('s',WIND[i]+(k>0?'起苦手':'起得意'),`${WIND[i]}起 ${s.n} 场平均 ${a.toFixed(2)}位，其他座位 ${b.toFixed(2)}位`,Math.abs(k)-.7)});
    if(x.come>=3&&x.come/x.fst>=.5)add('c','逆转王',`${x.fst} 次一位里有 ${x.come} 次，最后一局开始时还落后`,1.7)}
  const s=new Set();return L.sort((a,b)=>b.z-a.z).filter(l=>!s.has(l.g)&&s.add(l.g)).slice(0,2)}
// 每个称号刻一个字，像字牌；起家的称号直接用风牌
const TZ={役满持有:'役',铁壁:'铁',立直麻将:'直',对攻派:'攻',重炮手:'炮',自摸党:'摸',听牌功夫:'听',门清党:'门',副露派:'鸣',一位常客:'魁',大起大落:'浪',稳扎稳打:'稳',逆转王:'逆',速攻手:'速',常和常胜:'胜',避四达人:'避',避三达人:'避',均衡型:'衡'},ttl=t=>TZ[t]?`<span class="tl nt" aria-hidden="true">${TZ[t]}</span>`:wind(WIND.indexOf(t[0]));
// 排行里也要用，算一次记住
let TM={};const nick=(p,l)=>{const k=S.ft+S.da+S.db+S.fl+mode()+(gSet()||'');if(TM.g!=games||TM.k!=k)TM={g:games,k,m:{}};return TM.m[p.id]??=p.hands>=H0||p.n>=N0?titles(p,stylePool(l,p.id),styleX(filt(),p.id)):[]},nk=(p,l)=>{const t=nick(p,l)[0];return t?`<i class="nk">${t.t}</i>`:''};
function vStyle(p,l){
  const o=stylePool(l,p.id),x=styleX(filt(),p.id),ok=p.hands>=H0||p.n>=N0,L=nick(p,l),k=(v,t)=>`<div><b class="n">${v}</b>${t}</div>`,b=x.big;
  // 局数够的画在点棒上和同伴比，不够的只列数字
  const st=[],num=[];let far=0;for(const[n,f,w,half,dir]of SM){const[a,c]=f(p),[d,e]=f(o),t=n=='避四率'&&p.m==3?'避三率':n;if(!c)continue;const v=a/c;if(!e||(n=='避四率'?p.n<N0:p.hands<H0)){num.push(k(w(v),t));continue}
    const u=d/e,g=v-u;far=Math.max(far,Math.abs(g/half));const q=Math.max(-1,Math.min(1,g/half))*(dir||1)*47;
    st.push(`<li><span>${t}</span><b class="n">${w(v)}</b><small>同伴平均 ${w(u)}</small><i class="bo" aria-hidden="true"><i class="ar" style="left:${50+Math.min(0,q)}%;width:${Math.abs(q)}%"></i><i class="me" style="left:${50+q}%"></i></i></li>`)}
  return[`<section class="card sty"><div class="h"><h2>打法</h2>${p.hands?`<span class="dim sm">看了 ${p.n} 场、${p.hands} 局</span>`:''}</div>
  ${L.length?`<ul class="tt">${L.map(t=>`<li>${ttl(t.t)}<div><h3>${t.t}</h3><p class="dim sm">${t.why}</p></div></li>`).join('')}</ul>`:ok?far<.5?`<ul class="tt"><li>${ttl('均衡型')}<div><h3>均衡型</h3><p class="dim sm">各项和同伴的差距都不大</p></div></li></ul>`:'<p class="dim">和同伴比，还没有哪一项明显占上风。</p>':`<p class="dim">再${p.hands?`逐局记 ${H0-p.hands} 局`:`打 ${N0-p.n} 场`}，就能看出打法。现在的数还太少，先不下结论。</p>`}
  ${st.length?`<ul class="sk5">${st.join('')}</ul><p class="dim sm">点棒正中的红点是同伴平均，蓝标越靠右越好；立直率不分好坏，靠右是立得多。</p>`:''}${num.length?`<div class="kpi">${num.join('')}</div>`:''}${p.hands?'':'<p class="dim sm">用“开始记分”逐局记一场，就会有和牌率、放铳率等数据。</p>'}</section>`,
  `${p.hands?`<section class="card"><h2>攻守</h2>${b?`<a class="mx" href="#g-${esc(b.g.id)}" data-r="${b.i}"><small>最大和牌</small><span><b class="n">${nf(b.pts)}</b> 点</span><strong>${hlx(b.w,b.g.rule)}</strong><small>${b.w.yaku?.length?esc(b.w.yaku.join('、'))+'<br>':''}${dn(dkey(b.g.ts)).split(' ')[0]} ${b.k}，${b.t=='tsumo'?'自摸':esc(nm(b.from))+' 放铳'}</small>${b.w.tl?tlV(b.w.tl):''}</a>`:''}<div class="kpi">${k(pc(p.riw,p.ri),'立直后和牌')}${k(pc(p.ts,p.win),'自摸占比')}${k(pc(p.ten,p.draws),'流局听牌率')}${k(p.deal?i0(p.dp/p.deal):'—','平均铳点')}${k(p.ykm,'役满次数')}${k(x.fst?x.come+' / '+x.fst:'—','逆转拿一位')}</div></section>`:''}`]}
