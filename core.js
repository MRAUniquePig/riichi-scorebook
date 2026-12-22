/* 纯计算：点数、场况推进、终局结算、统计、逆转条件 */
const WIND='东南西北';
const HAN=[[1,'1番'],[2,'2番'],[3,'3番'],[4,'4番'],[5,'满贯'],[6,'跳满'],[8,'倍满'],[11,'三倍满'],[13,'役满'],[26,'两倍役满']];
const FU=[20,25,30,40,50,60,70,80,90,100,110];
const PRE={4:[
 {name:'M 联赛（10-30）',start:25000,ret:30000,uma:[30,10,-10,-30]},
 {name:'10-20',start:25000,ret:30000,uma:[20,10,-10,-20]},
 {name:'5-15，无返点',start:25000,ret:25000,uma:[15,5,-5,-15]},
 {name:'WRC（5-15，三万点持）',start:30000,ret:30000,uma:[15,5,-5,-15]}],
3:[{name:'35000 返 40000，马 15',start:35000,ret:40000,uma:[15,0,-15]},
 {name:'35000 返 40000，马 20',start:35000,ret:40000,uma:[20,0,-20]},
 {name:'35000，无返点，马 15',start:35000,ret:35000,uma:[15,0,-15]}]};
/* 役种：[名称, 门清番数, 副露番数]；副露 0 表示门清限定，13 为役满 */
const YK=[['立直',1,0],['一发',1,0],['门前清自摸和',1,0],['平和',1,0],['断幺九',1,1],['场风',1,1],['自风',1,1],['白',1,1],['发',1,1],['中',1,1],['一杯口',1,0],['岭上开花',1,1],['抢杠',1,1],['海底摸月',1,1],['河底捞鱼',1,1],
 ['两立直',2,0],['七对子',2,0],['三色同顺',2,1],['一气通贯',2,1],['混全带幺九',2,1],['对对和',2,2],['三暗刻',2,2],['三色同刻',2,2],['三杠子',2,2],['混老头',2,2],['小三元',2,2],['混一色',3,2],['纯全带幺九',3,2],['二杯口',3,0],['清一色',6,5],
 ['国士无双',13,0],['四暗刻',13,0],['大三元',13,13],['小四喜',13,13],['大四喜',13,13],['字一色',13,13],['绿一色',13,13],['清老头',13,13],['四杠子',13,13],['九莲宝灯',13,0],['天和',13,0],['地和',13,0]];
// 不能同时成立的役。test/yaku.js 会随机摆十几万副和牌来核对
const EX=[['立直','两立直'],['一发','岭上开花'],['抢杠','河底捞鱼'],['抢杠','七对子'],['抢杠','对对和'],['抢杠','混老头'],['海底摸月','岭上开花'],['大四喜','小四喜'],...Object.entries({
 断幺九:'场风 自风 白 发 中 一气通贯 混老头 小三元 混全带幺九 纯全带幺九 混一色',
 平和:'岭上开花 场风 自风 白 发 中 三暗刻 三色同刻 三杠子 小三元 混老头 对对和 七对子',
 七对子:'岭上开花 场风 自风 白 发 中 一杯口 二杯口 对对和 三色同顺 三色同刻 一气通贯 混全带幺九 纯全带幺九 三暗刻 三杠子 小三元',
 清一色:'场风 自风 白 发 中 小三元 混老头 混全带幺九 混一色 三色同顺 三色同刻',
 混一色:'三色同顺 三色同刻 纯全带幺九',
 混老头:'混全带幺九 纯全带幺九 三色同顺 一气通贯 一杯口 二杯口',
 对对和:'门前清自摸和 一杯口 二杯口 三色同顺 一气通贯 混全带幺九 纯全带幺九',
 三色同刻:'小三元',
 三色同顺:'一气通贯 三色同刻 三暗刻 三杠子 二杯口 小三元',
 一气通贯:'三色同刻 三暗刻 三杠子 二杯口 小三元 混全带幺九 纯全带幺九',
 二杯口:'一杯口 场风 自风 白 发 中 三色同刻 三暗刻 三杠子 小三元',
 一杯口:'三色同刻 三暗刻 三杠子',
 纯全带幺九:'场风 自风 白 发 中 小三元 混全带幺九'}).flatMap(([a,l])=>l.split(' ').map(b=>[a,b]))];
const defRule=n=>({...PRE[n][0],tie:n==4?'split':'seat',kiri:n==4});
const c100=x=>Math.ceil(x/100)*100;
function base(h,f,kiri){
  if(h>=13)return 8000*Math.floor(h/13);if(h>=11)return 6000;if(h>=8)return 4000;if(h>=6)return 3000;if(h>=5)return 2000;
  const b=f*2**(h+2);return b>=2000||(kiri&&b==1920)?2000:b;
}
const fuOk=(h,f,ts)=>f==20?ts&&h>=2:f==25?h>=(ts?3:2):true;
/* 役种合计番数，归到 HAN 里的档位 */
function yakuHan(w){
  const l=(w.yaku||[]).map(n=>YK.find(y=>y[0]==n)).filter(Boolean),ym=l.filter(y=>y[1]>=13).length;
  if(ym)return 13*ym;if(!l.length)return 0;
  const h=l.reduce((a,y)=>a+(w.open?y[2]:y[1]),0)+(w.dora||0);
  return HAN.filter(x=>x[0]<=Math.min(h,13)).at(-1)[0];
}
/* 内容检查：坏掉的一局或一场不能让整个页面打不开（server.mjs 里有同样的一份） */
const okAt=(i,n)=>Number.isInteger(i)&&i>=0&&i<n,okSet=(a,n)=>a==null||(Array.isArray(a)&&new Set(a).size==a.length&&a.every(i=>okAt(i,n)));
const okRule=(r,n)=>!!r&&r.start>0&&[r.start,r.ret].every(Number.isFinite)&&Array.isArray(r.uma)&&r.uma.length==n&&r.uma.every(Number.isFinite);
const okRound=(r,n)=>!!r&&okSet(r.riichi,n)&&okSet(r.tenpai,n)&&okSet(r.nagashi,n)&&okSet(r.ri0,n)&&(r.note==null||typeof r.note=='string')&&(r.type=='abort'||r.type=='draw'||(r.type=='chombo'&&okAt(r.p,n))
  ||(r.type=='adj'&&Array.isArray(r.d)&&r.d.length==n&&r.d.every(Number.isFinite))
  ||((r.type=='ron'?okAt(r.loser,n):r.type=='tsumo'&&r.w?.length==1)&&Array.isArray(r.w)&&r.w.length>0&&r.w.length<n&&new Set(r.w.map(w=>w?.p)).size==r.w.length&&r.w.every(w=>!!w&&okAt(w.p,n)&&(r.type!='ron'||w.p!=r.loser)
    &&w.han>0&&[w.han,w.fu??0,w.dora??0].every(x=>Number.isInteger(x)&&x>=0&&x<200)&&(w.yaku==null||(Array.isArray(w.yaku)&&w.yaku.every(y=>typeof y=='string'&&y.length<20))))));
const init=(n,rule)=>({k:0,honba:0,sticks:0,sc:Array(n).fill(rule.start)});
function apply(st,r,n,rule){
  const s={...st,sc:[...st.sc]},D=st.k%n,d=Array(n).fill(0),wins=[],ri=r.riichi||[];
  const mv=(a,b,x)=>{d[a]-=x;d[b]+=x};
  if(r.type=='adj'){r.d.forEach((x,i)=>d[i]+=x)}
  else if(r.type=='chombo'){for(let p=0;p<n;p++)if(p!=r.p)mv(r.p,p,r.p==D||p==D?4000:2000)}
  else{
    ri.forEach(p=>{d[p]-=1000;s.sticks++});
    const ts=(w,b,h)=>{let t=0;for(let p=0;p<n;p++)if(p!=w){const x=c100(b*(w==D||p==D?2:1));t+=x;mv(p,w,x+100*h)}return t};
    let keep;
    if(r.type=='ron'){
      const ws=[...r.w].sort((a,b)=>(a.p-r.loser+n)%n-(b.p-r.loser+n)%n);
      ws.forEach((w,i)=>{const x=c100(base(w.han,w.fu,rule.kiri)*(w.p==D?6:4));wins.push({p:w.p,pts:x,han:w.han,w});mv(r.loser,w.p,x+(i?0:(n-1)*100*st.honba))});
      d[ws[0].p]+=s.sticks*1000;s.sticks=0;keep=ws.some(w=>w.p==D);s.honba=keep?st.honba+1:0;
    }else if(r.type=='tsumo'){
      const w=r.w[0];wins.push({p:w.p,pts:ts(w.p,base(w.han,w.fu,rule.kiri),st.honba),han:w.han,w});
      d[w.p]+=s.sticks*1000;s.sticks=0;keep=w.p==D;s.honba=keep?st.honba+1:0;
    }else if(r.type=='draw'){
      const T=r.tenpai||[],t=T.length,N=r.nagashi||[];
      if(N.length)N.forEach(p=>ts(p,2000,0));
      else if(t&&t<n){const pool=(n-1)*1000;for(let p=0;p<n;p++)d[p]+=T.includes(p)?pool/t:-pool/(n-t)}
      keep=T.includes(D);s.honba=st.honba+1;
    }else{keep=true;s.honba=st.honba+1}
    if(!keep)s.k=st.k+1;
  }
  d.forEach((x,i)=>s.sc[i]+=x);
  return{st:s,d,wins};
}
function replay(g){let st=init(g.mode,g.rule);const h=(g.rounds||[]).map(r=>{const b=st,o=apply(st,r,g.mode,g.rule);st=o.st;return{r,b,...o}});return{st,h}}
const kn=(st,n)=>(WIND[Math.floor(st.k/n)]||'延')+'一二三四'[st.k%n]+'局';
const lastK=g=>g.mode*(g.len=='east'?1:2)-1;
function settle(sc,rule){
  const n=sc.length,o=sc.map((_,i)=>i).sort((a,b)=>sc[b]-sc[a]||a-b),rank=[],pt=[];
  const u=rule.uma.map((x,i)=>x+(i?0:(rule.ret-rule.start)*n/1000));
  o.forEach((i,j)=>{rank[i]=j+1;let v=u[j];
    if(rule.tie=='split'){const t=o.map((q,m)=>m).filter(m=>sc[o[m]]==sc[i]);v=t.reduce((a,m)=>a+u[m],0)/t.length}
    pt[i]=Math.round(((sc[i]-rule.ret)/1000+v)*10)/10});
  return{rank,pt,order:o};
}
/* 和牌点数的写法：荣和给总点，自摸给每家支付 */
function payTxt(w,type,D,n,rule){
  const b=base(w.han,w.fu,rule.kiri),f=x=>c100(x).toLocaleString('en-US');
  return type=='ron'?f(b*(w.p==D?6:4)):w.p==D?'每家 '+f(b*2):f(b)+'/'+f(b*2);
}
/* 逆转条件：p 要达成 ok(rank) 最少需要多大的和牌。how='tsumo' 或放铳者下标 */
const CAND=[1,2,3,4].flatMap(h=>[30,40,50,60,70].map(f=>[h,f])).concat([[5,30],[6,30],[8,30],[11,30],[13,30],[26,30]]);
function need(g,st,ri,p,how,ok){
  const l=CAND.map(([han,fu])=>({p,han,fu,b:base(han,fu,g.rule.kiri)})).sort((a,b)=>a.b-b.b||a.fu-b.fu||a.han-b.han);
  for(const w of l){const s=apply(st,{type:how=='tsumo'?'tsumo':'ron',w:[w],loser:how,riichi:ri},g.mode,g.rule).st;if(ok(settle(s.sc,g.rule).rank[p]))return w}
  return null;
}
/* 流局能不能翻：p 听牌、枚举其他人听不听。'aim' 只要目标没听，'alone' 要只有 p 听，'' 不行 */
function drawNeed(g,st,ri,p,aim,ok){
  const n=g.mode,L=[];
  for(let m=0;m<1<<n;m++){const T=[...Array(n).keys()].filter(i=>m>>i&1);if(!T.includes(p)||ri.some(i=>!T.includes(i)))continue;
    L.push([T,ok(settle(apply(st,{type:'draw',tenpai:T,riichi:ri},n,g.rule).st.sc,g.rule).rank[p])])}
  const all=f=>{const l=L.filter(x=>f(x[0]));return l.length>0&&l.every(x=>x[1])};
  return all(T=>!T.includes(aim))?'aim':all(T=>T.length==1)?'alone':'';
}
function stats(gs){ // gs: 按时间升序的已完成对局
  const P=Object.create(null),get=id=>P[id]??={id,n:0,pt:0,r:[0,0,0,0],rs:0,hi:-1e9,lo:1e9,bust:0,ranks:[],cum:[0],opp:Object.create(null),seat:[0,1,2,3].map(()=>({n:0,rs:0,pt:0})),yk:Object.create(null),hands:0,win:0,ts:0,deal:0,ri:0,riw:0,wp:0,dp:0,draws:0,ten:0,ykm:0,best:0};
  for(const g of gs){const s=settle(g.final,g.rule);
    g.seats.forEach((id,i)=>{const p=get(id),q=p.seat[i];p.m=g.mode;p.n++;p.pt+=s.pt[i];p.cum.push(Math.round(p.pt*10)/10);p.r[s.rank[i]-1]++;p.rs+=s.rank[i];p.ranks.push(s.rank[i]);p.hi=Math.max(p.hi,g.final[i]);p.lo=Math.min(p.lo,g.final[i]);if(g.final[i]<0)p.bust++;
      q.n++;q.rs+=s.rank[i];q.pt+=s.pt[i];
      g.seats.forEach((q,j)=>{if(j!=i){const o=p.opp[q]??={n:0,up:0,d:0};o.n++;if(s.rank[i]<s.rank[j])o.up++;o.d+=s.pt[i]-s.pt[j]}})});
    for(const{r,wins}of replay(g).h){if(r.type=='adj'||r.type=='chombo')continue;
      g.seats.forEach((id,i)=>{const p=get(id),x=(r.riichi||[]).includes(i);p.hands++;if(x){p.ri++;if(wins.some(w=>w.p==i))p.riw++}if(r.type=='draw'){p.draws++;if((r.tenpai||[]).includes(i))p.ten++}});
      for(const w of wins){const p=get(g.seats[w.p]);p.win++;p.wp+=w.pts;p.best=Math.max(p.best,w.pts);if(r.type=='tsumo')p.ts++;if(w.han>=13)p.ykm++;for(const y of w.w.yaku||[])p.yk[y]=(p.yk[y]||0)+1}
      if(r.type=='ron'){const p=get(g.seats[r.loser]);p.deal++;p.dp+=wins.reduce((a,w)=>a+w.pts,0)}}}
  return Object.values(P);
}
/* 之最：每项记下数值、雀士和对局 */
function bests(gs){
  const R={},ym=[],run={},up=(k,v,x)=>{if(v>0&&(!R[k]||v>R[k].v))R[k]={v,...x}};
  for(const g of gs){const s=settle(g.final,g.rule),h=replay(g).h,w1=s.order[0];
    g.seats.forEach((id,i)=>{const x={id,g:g.id},q=run[id]??={w:0,a:0};up('hi',g.final[i],x);if(!R.lo||g.final[i]<R.lo.v)R.lo={v:g.final[i],...x};q.w=s.rank[i]==1?q.w+1:0;q.a=s.rank[i]<g.mode?q.a+1:0;up('w',q.w,x);up('a',q.a,x)});
    const rw=h.length&&settle(h.at(-1).st.sc,g.rule).order[0]==w1; // 终局点数手动改过、换了一位的，不算逆转
    for(const x of h){if(rw)up('back',Math.max(...x.st.sc)-x.st.sc[w1],{id:g.seats[w1],g:g.id});for(const w of x.wins){const y={id:g.seats[w.p],g:g.id,w:w.w,t:x.r.type};up('hand',w.pts,y);if(w.han>=13)ym.push({...y,v:w.pts,ts:g.ts})}}}
  return{...R,ym:ym.reverse()};
}

/* 二维码：字节模式、L 级纠错、版本 1–5（最长 106 字节，够放一个链接）。返回 0/1 方阵 */
function qrCode(s){
  const b=[...new TextEncoder().encode(s)],CAP=[0,19,34,55,80,108],ECC=[0,7,10,15,20,26];let v=1;while(v<6&&b.length+2>CAP[v])v++;if(v>5)return null;
  const nib=[4,b.length>>4,b.length&15,...b.flatMap(x=>[x>>4,x&15]),0],cw=[];for(let i=0;i<nib.length;i+=2)cw.push(nib[i]<<4|nib[i+1]);for(let p=0xEC;cw.length<CAP[v];p^=0xFD)cw.push(p);
  const mul=(a,c)=>{let r=0;for(;c;c>>=1){if(c&1)r^=a;a=a<<1^(a>>7)*0x11D}return r};
  let g=[1];for(let i=0,r=1;i<ECC[v];i++,r=mul(r,2))g=[...g,0].map((x,j)=>x^(j?mul(g[j-1],r):0));
  const rem=[...cw,...Array(ECC[v]).fill(0)];for(let i=0;i<cw.length;i++){const f=rem[i];if(f)g.forEach((c,j)=>rem[i+j]^=mul(c,f))}
  const bits=[...cw,...rem.slice(cw.length)].flatMap(x=>[7,6,5,4,3,2,1,0].map(i=>x>>i&1)),n=17+4*v,M=[...Array(n)].map(()=>Array(n).fill(0)),F=M.map(r=>r.slice());
  const set=(x,y,d)=>{if(x>=0&&y>=0&&x<n&&y<n){M[y][x]=d?1:0;F[y][x]=1}};
  for(let i=0;i<n;i++){set(6,i,i%2==0);set(i,6,i%2==0)}
  for(const[cx,cy]of[[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const d=Math.max(Math.abs(x),Math.abs(y));set(cx+x,cy+y,d!=2&&d!=4)}
  if(v>1)for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(n-7+x,n-7+y,Math.max(Math.abs(x),Math.abs(y))!=1);
  const fmt=m=>{const d=8|m;let r=d;for(let i=0;i<10;i++)r=r<<1^(r>>9)*0x537;const f=(d<<10|r)^0x5412,k=i=>f>>i&1;for(let i=0;i<6;i++)set(8,i,k(i));set(8,7,k(6));set(8,8,k(7));set(7,8,k(8));for(let i=9;i<15;i++)set(14-i,8,k(i));for(let i=0;i<8;i++)set(n-1-i,8,k(i));for(let i=8;i<15;i++)set(8,n-15+i,k(i));set(8,n-8,1)};
  fmt(0);let p=0;for(let r=n-1;r>0;r-=2){if(r==6)r=5;for(let t=0;t<n;t++)for(let j=0;j<2;j++){const x=r-j,y=(r+1)&2?t:n-1-t;if(!F[y][x])M[y][x]=bits[p++]||0}}
  const MK=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>((x/3|0)+(y/2|0))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
  const flip=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&!MK[m](x,y))M[y][x]^=1};
  const cost=()=>{let c=0,dk=0;for(const G of[M,M[0].map((_,x)=>M.map(r=>r[x]))])for(const r of G){const t=r.join('');for(const q of t.match(/0{5,}|1{5,}/g)||[])c+=q.length-2;for(let i=0;i+11<=n;i++)if(/^(10111010000|00001011101)$/.test(t.substr(i,11)))c+=40}
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){dk+=M[y][x];if(x&&y&&M[y][x]==M[y-1][x]&&M[y][x]==M[y][x-1]&&M[y][x]==M[y-1][x-1])c+=3}return c+10*Math.floor(Math.abs(dk*20-n*n*10)/(n*n))};
  let best=0,lo=1/0;for(let m=0;m<8;m++){fmt(m);flip(m);const c=cost();if(c<lo){lo=c;best=m}flip(m)}fmt(best);flip(best);return M}
