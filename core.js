/* 纯计算：点数、场况推进、终局结算、统计、逆转条件 */
const WIND='东南西北';
const HAN=[[1,'1番'],[2,'2番'],[3,'3番'],[4,'4番'],[5,'满贯'],[6,'跳满'],[8,'倍满'],[11,'三倍满'],[13,'役满'],[26,'两倍役满']];
const FU=[20,25,30,40,50,60,70,80,90,100,110];
/* 规则。goal：最后一局打完一位要到的点数，不够就延长，0 是不延长；dbl：大四喜、四暗刻单骑等算两倍役满。
   第一项是默认，照雀魂段位场。加这两项之前开的对局没有 goal，仍按当时的办法算。
   后面三项没写就是雀魂的办法：nofly 有人低于 0 点也接着打；nocnt 没有累计役满，凑到 13 番也只算三倍满；noab 四家立直不流局 */
const ML={tie:'split',kiri:true,dbl:false,goal:0},PR={nofly:true,nocnt:true,noab:true},M3={tie:'seat',kiri:false,dbl:false,goal:0};
const PRE={4:[
 {name:'雀魂段位场',start:25000,ret:25000,goal:30000,uma:[15,5,-5,-15],tie:'seat',kiri:false,dbl:true},
 {name:'M 联赛（10-30）',start:25000,ret:30000,uma:[30,10,-10,-30],...ML,...PR},
 {name:'10-20',start:25000,ret:30000,uma:[20,10,-10,-20],...ML},
 {name:'WRC（5-15，三万点持）',start:30000,ret:30000,uma:[15,5,-5,-15],...ML,...PR}],
3:[{name:'雀魂段位场',start:35000,ret:35000,goal:40000,uma:[15,0,-15],tie:'seat',kiri:false,dbl:true},
 {name:'35000 返 40000，马 15',start:35000,ret:40000,uma:[15,0,-15],...M3},
 {name:'35000 返 40000，马 20',start:35000,ret:40000,uma:[20,0,-20],...M3}]};
const RK=['start','ret','goal','uma','tie','kiri','dbl','nofly','nocnt','noab'];
/* 途中流局：庄家连庄，本场加 1，立直棒留在桌上。三麻没有四风连打，三家立直也接着打 */
const AB={4:['四家立直','九种九牌','四风连打','四杠散了'],3:['九种九牌','四杠散了']};
/* 役种：[名称, 门清番数, 副露番数]；副露 0 表示门清限定，13 为役满，26 为两倍役满 */
const YK=[['立直',1,0],['一发',1,0],['门前清自摸和',1,0],['平和',1,0],['断幺九',1,1],['场风',1,1],['自风',1,1],['白',1,1],['发',1,1],['中',1,1],['一杯口',1,0],['岭上开花',1,1],['抢杠',1,1],['海底摸月',1,1],['河底捞鱼',1,1],
 ['两立直',2,0],['七对子',2,0],['三色同顺',2,1],['一气通贯',2,1],['混全带幺九',2,1],['对对和',2,2],['三暗刻',2,2],['三色同刻',2,2],['三杠子',2,2],['混老头',2,2],['小三元',2,2],['混一色',3,2],['纯全带幺九',3,2],['二杯口',3,0],['清一色',6,5],
 ['国士无双',13,0],['国士无双十三面',26,0],['四暗刻',13,0],['四暗刻单骑',26,0],['大三元',13,13],['小四喜',13,13],['大四喜',26,26],['字一色',13,13],['绿一色',13,13],['清老头',13,13],['四杠子',13,13],['九莲宝灯',13,0],['纯正九莲宝灯',26,0],['天和',13,0],['地和',13,0]];
// 不能同时成立的役。test/yaku.js 会随机摆十几万副和牌来核对。NO：国士和九莲只能再加天和、地和
const NO='四暗刻 四暗刻单骑 大三元 小四喜 大四喜 字一色 绿一色 清老头 四杠子',EX=[['天和','地和'],['立直','两立直'],['一发','岭上开花'],['抢杠','河底捞鱼'],['抢杠','七对子'],['抢杠','对对和'],['抢杠','混老头'],['抢杠','二杯口'],['岭上开花','二杯口'],['海底摸月','岭上开花'],['大四喜','小四喜'],['国士无双','国士无双十三面'],['四暗刻','四暗刻单骑'],['九莲宝灯','纯正九莲宝灯'],...Object.entries({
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
 纯全带幺九:'场风 自风 白 发 中 小三元 混全带幺九',
 国士无双:NO+' 九莲宝灯 纯正九莲宝灯',国士无双十三面:NO+' 九莲宝灯 纯正九莲宝灯',九莲宝灯:NO,纯正九莲宝灯:NO,
 四杠子:'天和 地和',
 大三元:'小四喜 大四喜 绿一色 清老头',
 绿一色:'小四喜 大四喜 字一色 清老头',
 清老头:'小四喜 大四喜 字一色'}).flatMap(([a,l])=>l.split(' ').map(b=>[a,b]))];
// 两个役能不能同时选。三麻拔北后摸的也是岭上牌，没开过杠的平和、七对子、二杯口也能岭上开花
const clash=(a,b,n)=>EX.some(e=>e.includes(a)&&e.includes(b))&&!(n==3&&[a,b].includes('岭上开花')&&[a,b].some(y=>['平和','七对子','二杯口'].includes(y)));
const defRule=n=>({...PRE[n][0]});
const c100=x=>Math.ceil(x/100)*100;
function base(h,f,kiri){
  if(h>=13)return 8000*Math.floor(h/13);if(h>=11)return 6000;if(h>=8)return 4000;if(h>=6)return 3000;if(h>=5)return 2000;
  const b=f*2**(h+2);return b>=2000||(kiri&&b==1920)?2000:b;
}
const fuOk=(h,f,ts)=>f==20?ts&&h>=2:f==25?h>=(ts?3:2):!(ts&&h==1&&f==110);
/* 数符。k 依次是碰、暗刻、明杠、暗杠各几组，每样分 2 到 8、1 9 字牌两格；pr 雀头加几，wt 听牌形加不加 2，open 有没有副露，ts 是不是自摸。
   门清自摸一符不加，只能是平和，固定 20；吃碰过又一符没加的荣和按 30 */
const FUK=[2,4,4,8,8,16,16,32];
function fuSum({k,pr,wt,open,ts}){const s=[0,2,4,6].map(i=>k[i]*FUK[i]+k[i+1]*FUK[i+1]),x=s.reduce((a,b)=>a+b)+pr+(wt?2:0);if(!x&&ts&&!open)return{l:[['平和自摸，固定',20]],n:20,f:20};
  const l=[['底符',20],['门清荣和',!open&&!ts?10:0],['自摸',ts?2:0],...['碰','暗刻','明杠','暗杠'].map((t,i)=>[t,s[i]]),['雀头',pr],['听牌',wt?2:0]].filter(q=>q[1]),n=l.reduce((a,q)=>a+q[1],0);return{l,n,f:n==20?30:Math.min(110,Math.ceil(n/10)*10)}}
/* 选了这些役最少有几符（平和、七对子不走这里）。shut 是确定门清，n 是人数。四组面子逐组枚举：顺子 0 符；刻子中张 2、幺九字牌 4，暗的翻倍，杠再乘四。
   再枚举最后和的是哪一张：单骑 2 符，双碰荣和的那组算明刻。四麻的岭上开花一定开过杠，三麻可能是拔北 */
const FST=[{o:0},{o:1},...[2,4].flatMap(v=>[0,1].flatMap(o=>[{v,o,q:0},{v,o,q:1}]))],FLM=new Map();
function fuLow(w,ts,shut,n=4){
  const Y=[...(w.yaku||[])].sort(),key=[Y,!!w.open,!!ts,!!shut,n==3]+'';if(FLM.has(key))return FLM.get(key);
  const y=x=>Y.includes(x),yp=Math.max(['白','发','中'].filter(y).length,y('小三元')?2:0)+(y('场风')||y('自风')?1:0),edge=y('混老头')||y('混全带幺九')||y('纯全带幺九'),run=y('三色同顺')||y('一气通贯')?3:y('二杯口')?4:y('一杯口')?2:edge&&!y('混老头')?1:0,L=[];let best=99;
  const see=()=>{const K=L.filter(x=>x.v),hi=K.filter(x=>x.v>2).length,q=K.filter(x=>x.q).length,op=L.some(x=>x.o);
    if(K.length>4-run||(K.length>3)!=(y('对对和')||y('混老头'))||(q>2)!=y('三杠子')||q>3)return; // 四组刻子一定是对对和，三个杠一定是三杠子
    if(hi<yp||edge&&hi<K.length||y('断幺九')&&hi||y('三色同刻')&&K.length-hi<3&&hi-yp<3||y('一气通贯')&&y('混一色')&&K.some(x=>x.q&&x.v<4))return;
    if(y('岭上开花')&&n!=3&&!q||(w.open?!op:shut&&op))return;
    const f=20+(ts?2:op?0:10)+K.reduce((a,x)=>a+x.v*(x.o?1:2)*(x.q?4:1),0)+(y('小三元')?2:0),dark=K.filter(x=>!x.o).length,t=(x,k)=>{if((y('三暗刻')?k==3:k<3)&&x<best)best=x};
    t(f+2,dark);if(L.some(x=>!x.v&&!x.o))t(f,dark);for(const x of K)if(!x.o&&!x.q)ts?t(f,dark):t(f-x.v,dark-1)};
  const go=(i,a)=>{if(i==4)return see();for(let k=a;k<FST.length;k++){L[i]=FST[k];go(i+1,k)}};go(0,0);
  const f=Math.max(shut&&!ts?40:30,best>98?0:Math.ceil(best/10)*10);FLM.set(key,f);return f}
/* 一个役满算几倍 */
const ymN=(n,rule)=>rule?.dbl?YK.find(y=>y[0]==n)[1]/13:1;
/* 役种合计番数，归到 HAN 里的档位。混老头必带对对和或七对子，小三元必带两种三元牌，没点上的也算进去 */
function yakuHan(w,rule){
  const l=(w.yaku||[]).map(n=>YK.find(y=>y[0]==n)).filter(Boolean),ym=l.filter(y=>y[1]>=13).reduce((a,y)=>a+ymN(y[0],rule),0);
  if(ym)return 13*ym;if(!l.length)return 0;
  const y=n=>w.yaku.includes(n),h=l.reduce((a,q)=>a+(w.open?q[2]:q[1]),0)+(w.dora||0)+(y('混老头')&&!y('对对和')&&!y('七对子')?2:0)+(y('小三元')?Math.max(0,2-['白','发','中'].filter(y).length):0);
  return HAN.filter(x=>x[0]<=Math.min(h,rule?.nocnt?12:13)).at(-1)?.[0]||0;
}
/* 包牌：大三元、大四喜由喂出最后一组的人（w.pao）负责，复合的别的役满不包。返回他要包几倍役满；他自己放铳就和平时一样 */
const PAO=['大三元','大四喜'];
const paoN=(w,rule,loser)=>w.pao==null||w.pao==w.p||w.pao===loser||!w.open?0:Math.min(Math.floor(w.han/13),(w.yaku||[]).filter(y=>PAO.includes(y)).reduce((a,y)=>a+ymN(y,rule),0));
/* 任务麻将：福本伸行《天 天和通りの快男児》（天和街）东西决战的“クリア麻雀”。对家一队，先把五个二番役各和过一次的队赢；
   照常算点，谁的点数到 0 或以下，对面直接赢。副露、队友放铳都算，一手带两个就过两个；纯全、混老头、四暗刻、二杯口这些上位役不顶替。
   打完南四局还没分出胜负，就从东一局接着打。对局里有 task（任务名单）的就是这种玩法 */
const TASK=['三色同顺','一气通贯','混全带幺九','三暗刻','七对子'];
// 这一手带着哪几个任务。选过役种就按役种；没选就看点过的 w.tk，另外 25 符一定是七对子
const tkOf=(w,T)=>{const y=w.yaku?.length&&w.yaku.some(n=>!(YK.find(q=>q[0]==n)?.[1]>12))?w.yaku:[...(w.tk||[]),...(w.han<5&&w.fu==25?['七对子']:[])];return T.filter(t=>y.includes(t))};
/* 谁赢了。R 是 replay(g)。null 还没完；s 是赢的那一队（0 是东、西起家的两位，1 是南、北），-1 是平手；why：clear 过完了任务，bust 对面有人没点了，both 两边同时够条件（原作没约定，这里算平手）；
   i 是分出胜负的那一局，lo 是没点了的人。最先够条件的那一局算数，后面多记的不改变结果；紧跟着的手动调整算更正，一起看 */
const tkHit=(T,tk,sc,i)=>{const c=tk.map(l=>l.length==T.length),lo=sc.flatMap((x,p)=>x<=0?[p]:[]),b=[0,1].map(s=>lo.some(p=>p%2==s)),a=c[0]||b[1],z=c[1]||b[0];
  return a&&z?{s:-1,why:'both',i,lo}:a||z?{s:a?0:1,why:c[a?0:1]?'clear':'bust',i,lo}:null};
const tkEnd=(g,R)=>R.end;
/* 任务麻将的战绩：每人的胜、负、平，过了哪些任务 */
function tkStats(gs){const P=Object.create(null);for(const g of gs){const R=replay(g),e=tkEnd(g,R);g.seats.forEach((id,i)=>{const p=P[id]??={id,n:0,w:0,l:0,d:0,c:0,by:{}};p.n++;p[!e||e.s<0?'d':e.s==i%2?'w':'l']++;for(const x of R.tk[i%2])if(x.p==i){p.c++;p.by[x.t]=(p.by[x.t]||0)+1}})}
  return Object.values(P).sort((a,b)=>b.w/b.n-a.w/a.n||b.w-a.w||b.c-a.c)}
/* 内容检查：坏掉的一局或一场不能让整个页面打不开（server.mjs 里有同样的一份） */
const okAt=(i,n)=>Number.isInteger(i)&&i>=0&&i<n,okSet=(a,n)=>a==null||(Array.isArray(a)&&new Set(a).size==a.length&&a.every(i=>okAt(i,n)));
const okRule=(r,n)=>!!r&&r.start>0&&[r.start,r.ret].every(Number.isFinite)&&Array.isArray(r.uma)&&r.uma.length==n&&r.uma.every(Number.isFinite)&&(r.goal==null||Number.isFinite(r.goal));
const okTask=t=>t==null||(Array.isArray(t)&&t.length<10&&new Set(t).size==t.length&&t.every(y=>TASK.includes(y)));
// 手动调整时一起改的场况
const okTo=(t,n)=>t==null||(typeof t=='object'&&okAt(t.k,4*n)&&okAt(t.honba,100)&&okAt(t.sticks,100));
const okRound=(r,n)=>!!r&&okSet(r.riichi,n)&&okSet(r.tenpai,n)&&okSet(r.nagashi,n)&&okSet(r.ri0,n)&&(r.note==null||typeof r.note=='string')&&(r.why==null||(typeof r.why=='string'&&r.why.length<20))&&(r.type=='abort'||r.type=='draw'||(r.type=='chombo'&&okAt(r.p,n))
  ||(r.type=='adj'&&Array.isArray(r.d)&&r.d.length==n&&r.d.every(Number.isFinite)&&okTo(r.to,n))
  ||((r.type=='ron'?okAt(r.loser,n):r.type=='tsumo'&&r.w?.length==1)&&Array.isArray(r.w)&&r.w.length>0&&r.w.length<n&&new Set(r.w.map(w=>w?.p)).size==r.w.length&&r.w.every(w=>!!w&&okAt(w.p,n)&&(r.type!='ron'||w.p!=r.loser)
    &&w.han>0&&[w.han,w.fu??0,w.dora??0].every(x=>Number.isInteger(x)&&x>=0&&x<200)&&(w.yaku==null||(Array.isArray(w.yaku)&&w.yaku.every(y=>typeof y=='string'&&y.length<20)))&&(w.pao==null||(okAt(w.pao,n)&&w.pao!=w.p))&&okTask(w.tk))));
const init=(n,rule)=>({k:0,honba:0,sticks:0,sc:Array(n).fill(rule.start)});
function apply(st,r,n,rule){
  const s={...st,sc:[...st.sc]},D=st.k%n,d=Array(n).fill(0),wins=[],ri=r.riichi||[];
  const mv=(a,b,x)=>{d[a]-=x;d[b]+=x};
  if(r.type=='adj'){r.d.forEach((x,i)=>d[i]+=x);if(r.to){s.k=r.to.k;s.honba=r.to.honba;s.sticks=r.to.sticks}}
  else if(r.type=='chombo'){for(let p=0;p<n;p++)if(p!=r.p)mv(r.p,p,r.p==D||p==D?4000:2000)}
  else{
    ri.forEach(p=>{d[p]-=1000;s.sticks++});
    // m 倍役满由 q 一家包：自摸时他替每家付，荣和时和放铳的人各付一半；有人包，本场也归他付
    const ts=(w,b,h,m=0,q)=>{let t=0;for(let p=0;p<n;p++)if(p!=w){const k=w==D||p==D?2:1,x=c100(b*k),y=8000*m*k;t+=x;mv(p,w,x-y);mv(m?q:p,w,y+100*h)}return t};
    let keep;
    if(r.type=='ron'){
      const ws=[...r.w].sort((a,b)=>(a.p-r.loser+n)%n-(b.p-r.loser+n)%n);
      ws.forEach((w,i)=>{const k=w.p==D?6:4,x=c100(base(w.han,w.fu,rule.kiri)*k),m=paoN(w,rule,r.loser),y=4000*m*k;wins.push({p:w.p,pts:x,han:w.han,w,lost:x-y});mv(r.loser,w.p,x-y);mv(m?w.pao:r.loser,w.p,y+(i?0:(n-1)*100*st.honba))});
      d[ws[0].p]+=s.sticks*1000;s.sticks=0;keep=ws.some(w=>w.p==D);s.honba=keep?st.honba+1:0;
    }else if(r.type=='tsumo'){
      const w=r.w[0];wins.push({p:w.p,pts:ts(w.p,base(w.han,w.fu,rule.kiri),st.honba,paoN(w,rule),w.pao),han:w.han,w});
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
// 把一局的点数拆成几笔：先按没有本场、供托、立直算一遍，差出来的就是那几笔。每家 [[名目, 点数], …]，手动调整不拆
function parts(g,{r,b,d}){
  if(r.type=='adj')return null;const n=g.mode,D=b.k%n,f=o=>apply({...b,...o},{...r,riichi:[]},n,g.rule).d,a=f({honba:0,sticks:0}),h=f({sticks:0}),W=(r.w||[]).map(w=>w.p),N=r.nagashi||[],
    nm=(p,x)=>r.type=='draw'?N.length?(x>0?'流局满贯':D==p?'庄家付':'付'):x>0?'听牌':'没听':r.type=='chombo'?p==r.p?'错和':'收赔点':W.includes(p)?D==p?'庄家和牌':'和牌':p===r.loser?'放铳':(r.w||[]).some(w=>w.pao==p)?'包牌':D==p?'庄家付':'付';
  // 自己和了、又要替别人包牌的：两笔分开写
  const own=p=>W.includes(p)&&r.w.some(w=>w.pao==p&&w.p!=p)?apply({...b,honba:0,sticks:0},{...r,riichi:[],w:r.w.filter(w=>w.p==p)},n,g.rule).d[p]:null;
  return d.map((v,p)=>{const z=(r.riichi||[]).includes(p)?-1000:0,s=v-h[p]-z;const y=own(p);return[...(y==null?[[nm(p,a[p]),a[p]]]:[[nm(p,y),y],['包牌',a[p]-y]]),[b.honba+' 本场',h[p]-a[p]],[`立直棒 ${s/1000} 根`,s],['自己立直',z]].filter(x=>x[1])});
}
function replay(g){let st=init(g.mode,g.rule);const T=g.task,L=g.rounds||[],tk=[[],[]];let end=null;const h=L.map((r,i)=>{const b=st,o=apply(st,r,g.mode,g.rule);st=o.st;if(!T)return{r,b,...o};
    if(st.k>=2*g.mode)st=o.st={...st,k:0,lap:(st.lap||0)+1}; // 任务麻将打完南四局回到东一局
    const now=[];if(!end)for(const w of o.wins){const l=tk[w.p%2];for(const t of tkOf(w.w,T))if(!l.some(x=>x.t==t)){const x={t,p:w.p,i};l.push(x);now.push(x)}}if(!end&&L[i+1]?.type!='adj')end=tkHit(T,tk,st.sc,i);return{r,b,...o,tk:now}});
  return T?{st,h,tk,end}:{st,h}}
// 换座位：to[旧座位] 是新座位，一局里记到的人都跟着换
const reseat=(r,to)=>{const q={...r},m=l=>l.map(i=>to[i]);for(const k of['riichi','tenpai','nagashi','ri0'])if(r[k])q[k]=m(r[k]);for(const k of['loser','p'])if(r[k]!=null)q[k]=to[r[k]];if(r.w)q.w=r.w.map(w=>({...w,p:to[w.p],...(w.pao!=null?{pao:to[w.pao]}:{})}));if(r.d){q.d=[];r.d.forEach((x,i)=>q.d[to[i]]=x)}return q};
const kn=(st,n)=>(WIND[Math.floor(st.k/n)]||'延')+'一二三四'[st.k%n]+'局';
const lastK=g=>g.task?1/0:g.mode*(g.len=='east'?1:2)-1; // 任务麻将没有最后一局
/* 这一场该不该结束了，R 是 replay(g)。bust 有人被飞；end 局数打完、一位也够点；yame 最后一局或延长里的庄家和牌或听牌，又是够点的一位。
   都不够点就延长，最多再打一圈风。延长时谁够点就结束，但庄家连庄优先：庄家和牌或听牌、一位又不是他，就接着打。返回空串就是还没完 */
function fin(g,{st,h,end}){
  if(g.task)return end?'task':'';
  const n=g.mode,K=lastK(g),G=g.rule.goal,L=h.filter(x=>x.r.type!='adj').at(-1);
  if(!g.rule.nofly&&st.sc.some(x=>x<0))return'bust';if(!G)return st.k>K?'end':'';
  if(st.k<K||!L)return'';
  if(st.k!=L.b.k)return st.k>K&&(st.k>K+n||Math.max(...st.sc)>=G)?'end':'';
  const D=st.k%n,ten=L.r.type=='draw'?(L.r.tenpai||[]).includes(D):L.wins.some(w=>w.p==D);
  return ten&&st.sc[D]>=G&&settle(st.sc,g.rule).rank[D]==1?'yame':'';
}
// 取到 0.1，正好一半时往远离 0 的方向进。先补掉浮点误差，累加很多场也不会偏
const r01=x=>Math.sign(x)*Math.round(Math.abs(x)*10+1e-6)/10||0;
function settle(sc,rule){
  const n=sc.length,o=sc.map((_,i)=>i).sort((a,b)=>sc[b]-sc[a]||a-b),rank=[],pt=[];
  const u=rule.uma.map((x,i)=>x+(i?0:(rule.ret-rule.start)*n/1000));
  o.forEach((i,j)=>{rank[i]=j+1;let v=u[j];
    if(rule.tie=='split'){const t=o.map((q,m)=>m).filter(m=>sc[o[m]]==sc[i]);v=t.reduce((a,m)=>a+u[m],0)/t.length}
    pt[i]=r01((sc[i]-rule.ret)/1000+v)});
  return{rank,pt,order:o};
}
/* 终局点数：剩下的立直棒归一位；同分平分马点的规则里，几位同分的一位平分，除不尽的归起家近的 */
function endSc(g,{st}=replay(g)){const sc=[...st.sc];if(g.task||!st.sticks)return sc;const o=settle(sc,g.rule).order,t=g.rule.tie=='split'?o.filter(i=>sc[i]==sc[o[0]]):[o[0]],x=st.sticks*1000,q=Math.floor(x/t.length/100)*100;t.forEach((i,j)=>sc[i]+=q+(j?0:x-q*t.length));return sc}
/* 和牌点数的写法：荣和给总点，自摸给每家支付 */
function payTxt(w,type,D,n,rule){
  const b=base(w.han,w.fu,rule.kiri),f=x=>c100(x).toLocaleString('en-US');
  return type=='ron'?f(b*(w.p==D?6:4)):w.p==D?'每家 '+f(b*2):f(b)+'/'+f(b*2);
}
/* 逆转条件：p 要达成 ok(rank) 最少需要多大的和牌。how='tsumo' 或放铳者下标；ok 收到和完之后的顺位、点数 */
const CAND=[1,2,3,4].flatMap(h=>[30,40,50,60,70].map(f=>[h,f])).concat([[5,30],[6,30],[8,30],[11,30],[13,30],[26,30]]);
function need(g,st,ri,p,how,ok){
  const l=CAND.map(([han,fu])=>({p,han,fu,b:base(han,fu,g.rule.kiri)})).sort((a,b)=>a.b-b.b||a.fu-b.fu||a.han-b.han);
  for(const w of l){const s=apply(st,{type:how=='tsumo'?'tsumo':'ron',w:[w],loser:how,riichi:ri},g.mode,g.rule).st;if(ok(settle(s.sc,g.rule).rank[p],s.sc[p]))return w}
  return null;
}
/* 流局能不能翻：p 听牌、枚举其他人听不听。返回 null 是翻不了。k 是 'aim' 只要目标没听，'alone' 要除了立直的人只有 p 听，'' 这两种都不行；
   but 是另外几种“只有他没听”就行的人：四麻三家听牌时，没听的一个人付 3,000，差距和一人听牌一样大 */
function drawNeed(g,st,ri,p,aim,ok){
  const n=g.mode,A=[...Array(n).keys()],L=[];
  for(let m=0;m<1<<n;m++){const T=A.filter(i=>m>>i&1);if(!T.includes(p)||ri.some(i=>!T.includes(i)))continue;
    const x=apply(st,{type:'draw',tenpai:T,riichi:ri},n,g.rule).st.sc;L.push([T,ok(settle(x,g.rule).rank[p],x[p])])}
  const all=f=>{const l=L.filter(x=>f(x[0]));return l.length>0&&l.every(x=>x[1])},k=all(T=>!T.includes(aim))?'aim':all(T=>T.every(i=>i==p||ri.includes(i)))?'alone':'',lone=new Set([p,...ri]).size;
  const but=A.filter(j=>j!=p&&!(k=='aim'&&j==aim)&&!(k=='alone'&&lone==n-1)&&all(T=>T.length==n-1&&!T.includes(j)));
  return k||but.length?{k,but}:null;
}
function stats(gs){ // gs: 按时间升序的已完成对局。opp 里 g、gp 是对方放铳给我的次数和点数，l、lp 反过来
  const P=Object.create(null),get=id=>P[id]??={id,n:0,pt:0,r:[0,0,0,0],rs:0,hi:-1e9,lo:1e9,bust:0,ranks:[],cum:[0],opp:Object.create(null),seat:[0,1,2,3].map(()=>({n:0,rs:0,pt:0})),yk:Object.create(null),hands:0,win:0,ts:0,deal:0,ri:0,riw:0,wp:0,dp:0,draws:0,ten:0,ykm:0,best:0};
  for(const g of gs){const s=settle(g.final,g.rule);
    g.seats.forEach((id,i)=>{const p=get(id),q=g.ns?{}:p.seat[i]; /* ns：贴进来的旧账，不知道谁坐哪家 */p.m=g.mode;p.n++;p.pt=r01(p.pt+s.pt[i]);p.cum.push(p.pt);p.r[s.rank[i]-1]++;p.rs+=s.rank[i];p.ranks.push(s.rank[i]);p.hi=Math.max(p.hi,g.final[i]);p.lo=Math.min(p.lo,g.final[i]);if(g.final[i]<0)p.bust++;
      q.n++;q.rs+=s.rank[i];q.pt+=s.pt[i];
      g.seats.forEach((q,j)=>{if(j!=i){const o=p.opp[q]??={n:0,up:0,d:0,g:0,gp:0,l:0,lp:0};o.n++;if(s.rank[i]<s.rank[j])o.up++;o.d+=s.pt[i]-s.pt[j]}})});
    for(const{r,wins}of replay(g).h){if(r.type=='adj'||r.type=='chombo')continue;
      g.seats.forEach((id,i)=>{const p=get(id),x=(r.riichi||[]).includes(i);p.hands++;if(x){p.ri++;if(wins.some(w=>w.p==i))p.riw++}if(r.type=='draw'){p.draws++;if((r.tenpai||[]).includes(i))p.ten++}});
      for(const w of wins){const p=get(g.seats[w.p]);p.win++;p.wp+=w.pts;p.best=Math.max(p.best,w.pts);if(r.type=='tsumo')p.ts++;if(w.han>=13)p.ykm++;for(const y of w.w.yaku||[])p.yk[y]=(p.yk[y]||0)+1}
      if(r.type=='ron'){const f=g.seats[r.loser],p=get(f);p.deal++;p.dp+=wins.reduce((a,w)=>a+w.lost,0);for(const w of wins){const i=g.seats[w.p],a=get(i).opp[f],b=p.opp[i];a.g++;a.gp+=w.lost;b.l++;b.lp+=w.lost}}}}
  return Object.values(P);
}
/* 之最：每项记下数值、雀士和对局 */
function bests(gs){
  const R={},ym=[],big=[],run=Object.create(null),up=(k,v,x)=>{if(v>0&&(!R[k]||v>R[k].v))R[k]={v,...x}};
  for(const g of gs){const s=settle(g.final,g.rule),h=replay(g).h,w1=s.order[0];
    g.seats.forEach((id,i)=>{const x={id,g:g.id},q=run[id]??={w:0,a:0};up('hi',g.final[i],x);if(!R.lo||g.final[i]<R.lo.v)R.lo={v:g.final[i],...x};q.w=s.rank[i]==1?q.w+1:0;q.a=s.rank[i]<g.mode?q.a+1:0;up('w',q.w,x);up('a',q.a,x)});
    const rw=h.length&&settle(h.at(-1).st.sc,g.rule).order[0]==w1; // 终局点数手动改过、换了一位的，不算逆转
    for(const[i,x]of h.entries()){if(rw)up('back',Math.max(...x.st.sc)-x.st.sc[w1],{id:g.seats[w1],g:g.id,i});for(const w of x.wins){const y={id:g.seats[w.p],g:g.id,i,w:w.w,t:x.r.type};up('hand',w.pts,y);if(w.han>=13)ym.push({...y,v:w.pts,ts:g.ts});else if(base(w.w.han,w.w.fu,g.rule.kiri)>=2000)big.push({...y,v:w.pts,ts:g.ts})}}}
  // top：役满都在，不够五手就用满贯以上最大的几手补上，一样大的新的在前
  ym.reverse();return{...R,ym,top:[...ym,...big.reverse().sort((a,b)=>b.v-a.v).slice(0,Math.max(0,5-ym.length))]};
}

/* 把一场压成一小段字，放进链接和二维码。按位写，一场十来局大约 200 个字。
   役种、番、符、规则都按表里的位置存，所以 YK、HAN、FU、AB、PRE、TASK 只能往后加，不能改动已有的顺序（test/score.js 里有一条旧链接守着）。
   写完马上读一遍，和原来的不一样就返回 null，由调用的地方改用别的写法 */
const A64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',RTY=['ron','tsumo','draw','abort','chombo','adj'];
const sum12=a=>a.reduce((h,x)=>(h*31+x+7)%4096,a.length%4096);
// io：写和读走同一段描述，不会一边改了另一边忘了。写的时候 v 是要存的值，读的时候返回读到的值
function gameIO(b,io,names,g){
  const u=v=>io.u(v),B=v=>io.p(v?1:0,1),z=v=>{const x=u(v<0?-v*2-1:v*2);return x%2?-(x+1)/2:x/2},
   str=v=>{const n=u(v?.length),l=[];for(let i=0;i<n;i++){const c=v?.charCodeAt(i),w=B(c>127);l.push(io.p(c,w?16:7))}return String.fromCharCode(...l)},
   list=(v,w)=>{const n=io.p(v?.length,3);return[...Array(n)].map((_,i)=>io.p(v?.[i],w))},opt=(v,f)=>B(v!=null&&v!==''&&v!==false&&v!==0&&!(Array.isArray(v)&&!v.length))?f(v):undefined,
   at=(T,v,w)=>{const m=2**w-1,i=T.indexOf(v),k=io.p(i<0?m:i,w);return k==m?u(v):T[k]},hun=v=>z(v/100)*100,sm=(a,b)=>JSON.stringify(a)==JSON.stringify(b);
  const o={v:io.p(0,3)};if(o.v)throw Error('新版本的链接');const n=o.mode=io.p(g?.mode-3,1)+3,P=[...Array(n)].map((_,i)=>str(names?.[i]));
  o.id=str(g?.id);o.len=B(g?.len=='east')?'east':'south';o.ts=u(g?.ts);o.note=opt(g?.note,str)||'';
  const ri=g?PRE[n].findIndex(p=>RK.concat('name').every(k=>/^no/.test(k)?!p[k]==!g.rule[k]:sm(p[k],g.rule[k]))):0,rk=io.p(ri<0?7:ri,3),r=g?.rule;
  o.rule=rk<7?{...PRE[n][rk],uma:[...PRE[n][rk].uma]}:{name:str(r?.name||''),start:hun(r?.start),ret:hun(r?.ret),uma:[...Array(n)].map((_,i)=>z(Math.round(r?.uma[i]*10))/10),tie:B(r?.tie=='split')?'split':'seat',kiri:!!B(r?.kiri),dbl:!!B(r?.dbl),...(B(r?.goal!=null)?{goal:hun(r?.goal)}:{}),...Object.fromEntries(['nofly','nocnt','noab'].filter(k=>B(r?.[k])).map(k=>[k,true]))};
  o.seats=[...Array(n).keys()];o.final=[...Array(n)].map((_,i)=>hun(g?.final[i]));const tk=opt(g?.task,v=>list(v?.map(t=>TASK.indexOf(t)),3));if(tk)o.task=tk.map(i=>TASK[i]);
  const c=u(g?.rounds.length);if(c>200)throw Error('局数不对');
  o.rounds=[...Array(c)].map((_,i)=>{const r=g?.rounds[i],q={type:RTY[io.p(RTY.indexOf(r?.type),3)]};q.riichi=opt(r?.riichi,v=>list(v,2))||[];q.note=opt(r?.note,str)||'';
    const W=w=>{const x={p:io.p(w?.p,2),han:at(HAN.map(h=>h[0]),w?.han,4),fu:at(FU,w?.fu,4)};const yk=opt(w?.yaku,v=>{const l=io.p(v?.length,4);return[...Array(l)].map((_,i)=>YK[io.p(YK.findIndex(y=>y[0]==v?.[i]),6)][0])});if(yk)x.yaku=yk;
      const d=opt(w?.dora,u);if(d)x.dora=d;if(B(w?.open))x.open=true;if(B(w?.pao!=null))x.pao=io.p(w?.pao,2);const t=opt(w?.tk,v=>list(v?.map?.(t=>TASK.indexOf(t)),3));if(t)x.tk=t.map(i=>TASK[i]);return x};
    if(q.type=='ron'){q.w=[...Array(io.p(r?.w.length,2))].map((_,i)=>W(r?.w[i]));q.loser=io.p(r?.loser,2)}
    else if(q.type=='tsumo')q.w=[W(r?.w[0])];
    else if(q.type=='draw'){q.tenpai=list(r?.tenpai||[],2);q.nagashi=opt(r?.nagashi,v=>list(v,2))||[]}
    else if(q.type=='abort'){const k=AB[4],w=opt(r?.why,v=>{const i=io.p(k.indexOf(v)<0?7:k.indexOf(v),3);return i==7?str(v):k[i]});if(w)q.why=w}
    else if(q.type=='chombo'){q.p=io.p(r?.p,2);const l=opt(r?.ri0,v=>list(v,2));if(l)q.ri0=l}
    else{q.d=[...Array(n)].map((_,i)=>hun(r?.d[i]));const t=opt(r?.to,v=>({k:u(v?.k),honba:u(v?.honba),sticks:u(v?.sticks)}));if(t)q.to=t}
    return q});
  // 最后可能还有三个标记：不知道座位、不知道时刻（贴进来的旧账）、有点出来的牌。没有就什么都不写，以前的链接也没有
  const Q=g?.rounds.flatMap(r=>r.w||[])||[],e=io.end((g?.ns?1:0)|(g?.nt?2:0)|(Q.some(w=>w.tl)?4:0));if(e&1)o.ns=true;if(e&2)o.nt=true;
  if(e&4)o.rounds.flatMap(r=>r.w||[]).forEach((x,i)=>{if(!B(Q[i]?.tl))return;const q=g?tlP(Q[i].tl):null;if(g&&!q)throw 0;const m=[...Array(io.p(q?.m.length,3))].map((_,j)=>({k:'skga'[io.p('skga'.indexOf(q?.m[j].k),2)],t:io.p(q?.m[j].t,6)})),l=q&&[...q.h].sort((a,b)=>a-b),h=[...Array(Math.max(0,13-3*m.length))].map((_,j)=>io.p(l?.[j],6));x.tl=tlS({h,w:io.p(q?.w,6),m})});
  return{p:P,g:o}}
function gameOut(s){
  const a=[...s].map(c=>A64.indexOf(c)),b=a.slice(2);if(a.includes(-1)||a.length<9||a[0]*64+a[1]!=sum12(b))throw Error('链接不完整');let i=0;
  const bit=()=>{if(i>=b.length*6)throw Error('链接不完整');const x=b[Math.floor(i/6)]>>(5-i%6)&1;i++;return x},p=(_,n)=>{let x=0;while(n--)x=x*2+bit();return x},u=()=>{let x=0,m=1,k;do{k=bit();x+=p(0,4)*m;m*=16}while(k&&m<2**60);return x};
  const end=()=>b.length*6-i>3&&bit()?p(0,3):0,o=gameIO(b,{p,u,end});delete o.g.v;return o}
// 不在乎先后、空的和没有的算一样，用来核对写进去的和读出来的
const tidy=x=>Array.isArray(x)?x.map(tidy):x&&typeof x=='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,tidy(x[k])]).filter(([,v])=>v!=null&&v!==''&&v!==false&&!(Array.isArray(v)&&!v.length))):x;
function gameIn(names,g){
  try{const b=[],p=(v,n)=>{if(!(Number.isInteger(v)&&v>=0&&v<2**n))throw 0;for(let i=n-1;i>=0;i--)b.push(Math.floor(v/2**i)%2);return v},u=v=>{if(!(Number.isSafeInteger(v)&&v>=0))throw 0;let x=v;do{const q=x%16;x=Math.floor(x/16);p(x?1:0,1);p(q,4)}while(x);return v};
    gameIO(b,{p,u,end:v=>v?(p(1,1),p(v,3)):0},names,g);while(b.length%6)b.push(0);const a=[];for(let i=0;i<b.length;i+=6)a.push(parseInt(b.slice(i,i+6).join(''),2));
    const h=sum12(a),s=[h>>6,h&63,...a].map(x=>A64[x]).join(''),o=gameOut(s),{status,ri,...q}=g;
    return JSON.stringify(tidy(o))==JSON.stringify(tidy({p:names,g:{...q,seats:q.seats.map((_,i)=>i)}}))?s:null}catch{return null}}
/* 二维码：字节模式、L 级纠错、版本 1–15（最长 520 字节，够放一场的链接）。返回 0/1 方阵，太长返回 null */
const QRV=[,[7,19],[10,34],[15,55],[20,80],[26,108],[18,68,68],[20,78,78],[24,97,97],[30,116,116],[18,68,68,69,69],[20,81,81,81,81],[24,92,92,93,93],[26,107,107,107,107],[30,115,115,115,116],[22,87,87,87,87,87,88]]; // [每块纠错字数, 各块数据字数…]
const QRA=[,,[18],[22],[26],[30],[34],[22,38],[24,42],[26,46],[28,50],[30,54],[32,58],[34,62],[26,46,66],[26,48,70]]; // 校正图形的位置，另外都有 6
function qrCode(s){
  const b=[...new TextEncoder().encode(s)],cap=v=>QRV[v].slice(1).reduce((x,y)=>x+y),big=v=>v>9?2:1;let v=1;while(v<16&&b.length+1+big(v)>cap(v))v++;if(v>15)return null;
  const [E,...D]=QRV[v],N=cap(v),L=b.length,nib=[4,...(v>9?[L>>12,L>>8&15]:[]),L>>4&15,L&15,...b.flatMap(x=>[x>>4,x&15]),0],cw=[];for(let i=0;i<nib.length;i+=2)cw.push(nib[i]<<4|(nib[i+1]||0));for(let p=0xEC;cw.length<N;p^=0xFD)cw.push(p);
  const mul=(a,c)=>{let r=0;for(;c;c>>=1){if(c&1)r^=a;a=a<<1^(a>>7)*0x11D}return r};
  let g=[1];for(let i=0,r=1;i<E;i++,r=mul(r,2))g=[...g,0].map((x,j)=>x^(j?mul(g[j-1],r):0));
  let o=0;const bl=D.map(k=>{const d=cw.slice(o,o+=k),rem=[...d,...Array(E).fill(0)];for(let i=0;i<k;i++){const f=rem[i];if(f)g.forEach((c,j)=>rem[i+j]^=mul(c,f))}return[d,rem.slice(k)]}),out=[];
  for(let i=0;i<Math.max(...D);i++)for(const[d]of bl)if(i<d.length)out.push(d[i]);for(let i=0;i<E;i++)for(const[,e]of bl)out.push(e[i]);
  const bits=out.flatMap(x=>[7,6,5,4,3,2,1,0].map(i=>x>>i&1)),n=17+4*v,M=[...Array(n)].map(()=>Array(n).fill(0)),F=M.map(r=>r.slice());
  const set=(x,y,d)=>{if(x>=0&&y>=0&&x<n&&y<n){M[y][x]=d?1:0;F[y][x]=1}};
  for(let i=0;i<n;i++){set(6,i,i%2==0);set(i,6,i%2==0)}
  for(const[cx,cy]of[[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const d=Math.max(Math.abs(x),Math.abs(y));set(cx+x,cy+y,d!=2&&d!=4)}
  const al=[6,...(QRA[v]||[])],Z=al.at(-1);if(v>1)for(const cy of al)for(const cx of al)if(!(cx==6&&cy==6||cx==6&&cy==Z||cx==Z&&cy==6))for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(cx+x,cy+y,Math.max(Math.abs(x),Math.abs(y))!=1);
  if(v>6){let r=v;for(let i=0;i<12;i++)r=r<<1^(r>>11)*0x1F25;const f=v<<12|r;for(let i=0;i<18;i++){const a=n-11+i%3,c=Math.floor(i/3),d=f>>i&1;set(a,c,d);set(c,a,d)}}
  const fmt=m=>{const d=8|m;let r=d;for(let i=0;i<10;i++)r=r<<1^(r>>9)*0x537;const f=(d<<10|r)^0x5412,k=i=>f>>i&1;for(let i=0;i<6;i++)set(8,i,k(i));set(8,7,k(6));set(8,8,k(7));set(7,8,k(8));for(let i=9;i<15;i++)set(14-i,8,k(i));for(let i=0;i<8;i++)set(n-1-i,8,k(i));for(let i=8;i<15;i++)set(8,n-15+i,k(i));set(8,n-8,1)};
  fmt(0);let p=0;for(let r=n-1;r>0;r-=2){if(r==6)r=5;for(let t=0;t<n;t++)for(let j=0;j<2;j++){const x=r-j,y=(r+1)&2?t:n-1-t;if(!F[y][x])M[y][x]=bits[p++]||0}}
  const MK=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>((x/3|0)+(y/2|0))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
  const flip=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&!MK[m](x,y))M[y][x]^=1};
  const cost=()=>{let c=0,dk=0;for(const G of[M,M[0].map((_,x)=>M.map(r=>r[x]))])for(const r of G){const t=r.join('');for(const q of t.match(/0{5,}|1{5,}/g)||[])c+=q.length-2;for(let i=0;i+11<=n;i++)if(/^(10111010000|00001011101)$/.test(t.substr(i,11)))c+=40}
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){dk+=M[y][x];if(x&&y&&M[y][x]==M[y-1][x]&&M[y][x]==M[y][x-1]&&M[y][x]==M[y-1][x-1])c+=3}return c+10*Math.floor(Math.abs(dk*20-n*n*10)/(n*n))};
  let best=0,lo=1/0;for(let m=0;m<8;m++){fmt(m);flip(m);const c=cost();if(c<lo){lo=c;best=m}flip(m)}fmt(best);flip(best);return M}

/* ---------- 按牌算番 ----------
   牌编号 0 到 33：万、筒、索各九种，再是东南西北白发中 */
const TN=[...'mps'].flatMap(s=>[...'123456789'].map(d=>d+s)).concat([...'ESWNPFC']),isYao=t=>t>26||t%9==0||t%9==8;
// 门内的牌（每种几张）拆成雀头、顺子、刻子的所有拆法
function splitH(c){const out=[],go=(i,p,s,k)=>{while(i<34&&!c[i])i++;if(i==34){if(p>=0)out.push({p,s,k});return}
    if(c[i]>2){c[i]-=3;go(i,p,s,[...k,i]);c[i]+=3}
    if(p<0&&c[i]>1){c[i]-=2;go(i,i,s,k);c[i]+=2}
    if(i<27&&i%9<7&&c[i+1]&&c[i+2]){c[i]--;c[i+1]--;c[i+2]--;go(i,p,[...s,i],k);c[i]++;c[i+1]++;c[i+2]++}};
  go(0,-1,[],[]);return out}
/* 这手牌是几番几符，取点数最高的算法。h 是门内的牌，不含和的那张 w；m 是吃碰杠：k 写 s 吃、k 碰、g 明杠、a 暗杠，t 是（最小的）那张；
   ts 自摸，rw 场风，sw 自风（0 到 3），ex 是牌面上看不出的役（立直、海底之类），dora 宝牌几张，n 几人。
   凑不成和牌的形返回 null，凑成了但没有役返回 {no:1} */
function handY({h,w,m=[],ts,rw=0,sw=0,ex=[],dora=0,n=4},rule){
  if(h.length+m.length*3!=13)return null;
  const c=Array(34).fill(0);for(const t of h)c[t]++;const c13=[...c];c[w]++;const all=[...c];for(const x of m)if(x.k=='s')for(const i of[0,1,2])all[x.t+i]++;else all[x.t]+=x.k=='k'?3:4;if(all.some(x=>x>4))return null;
  const open=m.some(x=>x.k!='a'),kan=m.some(x=>x.k=='g'||x.k=='a'),U=all.map((x,t)=>x?t:-1).filter(t=>t>=0),suit=new Set(U.filter(t=>t<27).map(t=>Math.floor(t/9))),hz=U.some(t=>t>26),yo=U.every(isYao);
  const E=ex.filter(y=>!(open&&/立直|一发/.test(y))&&!(y=='岭上开花'&&!(ts&&(kan||n==3)))&&!((y=='海底摸月'||/^[天地]和$/.test(y))&&!ts)&&!((y=='河底捞鱼'||y=='抢杠')&&ts)&&!(/^[天地]和$/.test(y)&&m.length)),ym0=E.filter(y=>/^[天地]和$/.test(y)),y0=E.filter(y=>!/^[天地]和$/.test(y));
  let best=null,form=false;const db=rule?.dbl,see=(yk,ym,fu)=>{form=true;const yaku=ym.length?ym.map(y=>db?y:{四暗刻单骑:'四暗刻',国士无双十三面:'国士无双',纯正九莲宝灯:'九莲宝灯'}[y]||y):yk;if(!yaku.length)return;
    const v={yaku:yaku.sort((a,b)=>YK.findIndex(y=>y[0]==a)-YK.findIndex(y=>y[0]==b)),open,dora:ym.length?0:dora,fu:ym.length?30:fu.f,fl:ym.length?null:fu.l};v.han=yakuHan(v,rule);v.b=base(v.han,v.fu,rule?.kiri);if(!best||v.b>best.b||v.b==best.b&&(v.han>best.han||v.han==best.han&&v.fu>best.fu))best=v};
  // 整手牌一看就知道的役
  const Y0=[...y0],M0=[...ym0];if(ts&&!open)Y0.push('门前清自摸和');if(!U.some(isYao))Y0.push('断幺九');if(yo&&hz&&suit.size)Y0.push('混老头');if(suit.size==1)Y0.push(hz?'混一色':'清一色');
  if(!suit.size)M0.push('字一色');if(yo&&!hz)M0.push('清老头');if(U.every(t=>[19,20,21,23,25,32].includes(t)))M0.push('绿一色');
  if(!m.length){if(yo&&U.length==13)see([],[...ym0,c13.every(x=>x<2)?'国士无双十三面':'国士无双']);
    if(U.length==7&&U.every(t=>c[t]==2))see([...Y0,'七对子'],M0,{f:25,l:[['七对子，固定',25]]})}
  for(const{p,s,k}of splitH([...c])){if(s.length+k.length+m.length!=4)continue;
    const S=[...s,...m.filter(x=>x.k=='s').map(x=>x.t)],K=[...k,...m.filter(x=>x.k!='s').map(x=>x.t)],G=m.filter(x=>x.k=='g'||x.k=='a').length,has=t=>K.includes(t),dr=[31,32,33].filter(has),wd=[27,28,29,30].filter(has);
    const at=[...(p==w?[['p']]:[]),...(k.includes(w)?[['k']]:[]),...[...new Set(s)].filter(t=>w>=t&&w<t+3&&w<27).map(t=>['s',t])];
    for(const[a,t]of at){const y=[...Y0],M=[...M0],ron=a=='k'&&!ts,dark=k.length-(ron?1:0)+m.filter(x=>x.k=='a').length,wt=a=='p'||a=='s'&&(w==t+1||w==t+2&&t%9==0||w==t&&t%9==6),pr=(p>30?2:0)+(p==27+rw?2:0)+(p==27+sw?2:0),kk=Array(8).fill(0);
      k.forEach(x=>kk[(ron&&x==w?0:2)+(isYao(x)?1:0)]++);for(const x of m)if(x.k!='s')kk[({k:0,g:4,a:6})[x.k]+(isYao(x.t)?1:0)]++;const fu=fuSum({k:kk,pr,wt,open,ts});
      if(dark==4)M.push(a=='p'?'四暗刻单骑':'四暗刻');if(dr.length==3)M.push('大三元');if(wd.length==4)M.push('大四喜');if(wd.length==3&&p>26&&p<31)M.push('小四喜');if(G==4)M.push('四杠子');
      if(!m.length&&suit.size==1&&!hz){const q=Math.min(...U)-Math.min(...U)%9,nb=x=>[3,1,1,1,1,1,1,1,3].every((v,i)=>x[q+i]>=v);if(nb(c))M.push(nb(c13)?'纯正九莲宝灯':'九莲宝灯')}
      if(M.length){see([],M);continue}
      if(has(27+rw))y.push('场风');if(has(27+sw))y.push('自风');for(const t of dr)y.push('白发中'[t-31]);if(dr.length==2&&p>30)y.push('小三元');
      if(!open&&s.length==4&&!pr&&!wt)y.push('平和');if(!open){const d=[...new Set(s)].reduce((q,x)=>q+Math.floor(s.filter(z=>z==x).length/2),0);if(d)y.push(d>1?'二杯口':'一杯口')}
      const tri=l=>l.some(x=>x<9&&l.includes(x+9)&&l.includes(x+18));if(tri(S))y.push('三色同顺');if(tri(K))y.push('三色同刻');if([0,9,18].some(q=>[0,3,6].every(i=>S.includes(q+i))))y.push('一气通贯');
      if(K.length==4)y.push('对对和');if(dark==3)y.push('三暗刻');if(G==3)y.push('三杠子');if(S.length&&isYao(p)&&K.every(isYao)&&S.every(x=>x%9==0||x%9==6))y.push(hz?'混全带幺九':'纯全带幺九');
      see(y,[],fu)}}
  return best||(form?{no:1}:null)}
/* 点出来的那手牌存成一小段字：手里的|和的那张|吃碰杠，例如 234m445566p4588s|3s|kC s1s aE */
const tlS=({h,w,m=[]})=>{const l=[...h].sort((a,b)=>a-b);return[l.map((t,i)=>t<27&&l[i+1]<27&&Math.floor(l[i+1]/9)==Math.floor(t/9)?TN[t][0]:TN[t]).join(''),TN[w],...(m.length?[m.map(x=>x.k+TN[x.t]).join(' ')]:[])].join('|')};
// 读回来，张数或写法不对就是 null
function tlP(s){if(typeof s!='string'||s.length>60)return null;const[a,b,c='']=s.split('|'),h=[],w=TN.indexOf(b);if(!/^([1-9]+[mps]|[ESWNPFC])*$/.test(a)||w<0)return null;
  for(const q of a.match(/[1-9]+[mps]|[A-Z]/g)||[])q.length<2?h.push(TN.indexOf(q)):[...q.slice(0,-1)].forEach(d=>h.push(TN.indexOf(d+q.at(-1))));
  const m=c.split(' ').filter(Boolean).map(x=>({k:x[0],t:TN.indexOf(x.slice(1))}));if(m.some(x=>!'skga'.includes(x.k)||x.t<0||x.k=='s'&&(x.t>26||x.t%9>6))||h.length+m.length*3!=13)return null;
  const n=Array(34).fill(0);for(const t of[...h,w])n[t]++;for(const x of m)if(x.k=='s')for(const i of[0,1,2])n[x.t+i]++;else n[x.t]+=x.k=='k'?3:4;return n.some(x=>x>4)?null:{h,w,m}}
// 牌和记下的役、番、符还对得上（记完又手动改过的就对不上了）
const SITY=['立直','两立直','一发','岭上开花','抢杠','海底摸月','河底捞鱼','天和','地和'];
function tlOk(w,o,rule){const q=tlP(w.tl);if(!q)return false;const r=handY({...o,...q,ex:(w.yaku||[]).filter(y=>SITY.includes(y)),dora:w.dora||0},rule);return!!r&&!r.no&&r.han==w.han&&(r.han>4||r.fu==w.fu)&&!!r.open==!!w.open&&[...r.yaku].sort()+''==[...w.yaku||[]].sort()+''}
// 这一手的场况：第几家和、什么场、自摸还是荣和
const tlCx=(st,r,p,n)=>({ts:r.type=='tsumo',rw:Math.floor(st.k/n)%4,sw:(p-st.k%n+n)%n,n});
// 场况变了（补了立直、换了人、换了庄），照牌重算这一手。ri 是现在有没有立直。没有役了，或者副露了还立直，返回 null
function tlRe(w,o,rule,ri){const q=tlP(w.tl);if(!q||ri&&q.m.some(x=>x.k!='a'))return null;let ex=(w.yaku||[]).filter(y=>SITY.includes(y)).map(y=>/^[天地]和$/.test(y)?o.sw?'地和':'天和':y);
  if(!ri)ex=ex.filter(y=>!/立直|一发/.test(y));else if(!ex.some(y=>/立直/.test(y)))ex.unshift('立直');const r=handY({...o,...q,ex,dora:w.dora||0},rule);return r&&!r.no?r:null}
/* 一局里的几手和牌，从场况 a、规则 ra 换到场况 b、规则 rb：照牌算的按牌重算，只点了役种的按新规则重算番数。o 是换之前的这一局。
   原来就对不上的（手动改过）不动。返回 [改好的一局, 怎么变的]：'' 没变，'w' 换了风，'r' 换了规则，'n' 换了以后没有役，原样留着让人去改 */
function tlMove(r,o,a,ra,b,rb,n){let m='';if(!r.w)return[r,m];const w=r.w.map((w,j)=>{const v=o.w?.[j];if(!v)return w;
    if(!w.tl||!tlP(w.tl)){const h=w.yaku?.length&&yakuHan(w,ra)==w.han?yakuHan(w,rb):w.han;if(h==w.han)return w;m||='r';return{...w,han:h}}
    const p=tlCx(a,o,v.p,n),c=tlCx(b,r,w.p,n);if(!tlOk(v,p,ra)||tlOk(w,c,rb))return w;const x=tlRe(w,c,rb,(r.riichi||[]).includes(w.p));if(!x){m='n';return w}if(m!='n')m=p.sw!=c.sw||p.rw!=c.rw?'w':m||'r';
    const{dora,open,...y}=w;return{...y,yaku:x.yaku,han:x.han,fu:x.fu,...(x.dora?{dora:x.dora}:{}),...(x.open?{open:true}:{})}});return[w.some((x,j)=>x!=r.w[j])?{...r,w}:r,m]}
/* 改了前面某一局、改了开头、座位或规则，后面几局的庄和场可能跟着变，一局一局换过去。a 是改之前的，b 是改好的，两边的局一一对应，at 是正在改的那一局。返回改好的对局和变了的几局 [第几局, 怎么变的] */
function tlFix(a,b,at){const ch=[];if(!(b.rounds||[]).some(r=>r.w?.some(w=>w.tl||w.yaku?.length)))return{g:b,ch};const H=replay(a).h,rounds=[];
  b.rounds.forEach((r,i)=>{const o=a.rounds[i];if(i==at||!o?.w||!r.w)return rounds.push(r);const[q,m]=tlMove(r,o,H[i].b,a.rule,replay({...b,rounds}).st,b.rule,b.mode);rounds.push(q);if(m)ch.push([i,m])});return{g:{...b,rounds},ch}}
// 差一张和牌时，听哪些牌（自己已经用掉四张的不算）
const waitH=o=>TN.map((_,t)=>t).filter(t=>!(o.n==3&&t>0&&t<8)&&handY({...o,w:t},{}));

/* ---------- 把别处记的战绩认出来：一行一场 ----------
   认三种写法：先一行名字、下面每行各人的数（Excel 常见）；每行“名字 数”成对写（备忘录、聊天记录常见）；这里“复制成表格”的原样贴回来。
   拿不准就说没认出来，不猜：悄悄存错一场，比少存一场麻烦得多。roster 是名单里已有的名字。
   返回 [{n 行号, s 原文, names, v, p 同一场写着的得分, day [年,月,日], hm [时,分], len, nd 表里这一行没写日期，up 它上面没认出来的行, seat 座位是不是知道, miss 四个人的表里空着一家, err}] */
const OLD_LAB=/^(日期|日付|星期几?|礼拜|曜日|周几|week(day)?|年月日|月日|时间|時間|时刻|日子|场次|場次|场数|場数|局数|回数|对局|対局|序号|编号|类型|规则|ルール|备注|備考|メモ|地点|场地|会場|date|time|day|game|round|memo|note|no\.?|#)$/i,OLD_DC=/^(日期|日付|年月日|月日|时间|時間|date|day)$/i,
  OLD_SUM=/^(本[月周週日年季场場]|今[年日天]|全[年部]|[当當][日天月]|[上下]半年|\d{1,2}月|第?[一二三四1-4]季度?|最[终終]|[总總総]|共)*([合小][计計]|[总總総]([计計分和]|得分|积分|積分|成绩|成績)?|[累共][计計]|[累总總総][积積]|トータル|通算|平均|均分|排名|[顺順]位|[検检][查査]|结余|最[终終]|[计計]|total|sum|avg|average)(得分|分[数數]|点[数數]|[点點分]|pts?)?$/i,
  OLD_WK=/(周|星期|礼拜)[一二三四五六日天]$|[月火水木金土日]曜日?$/,OLD_POS=/^(第?[1-4一二三四][位着]|[东南西北東]家|起家|[庄莊]家|トップ|ラス|第?\d{1,3}[场場回局]|第[一二三四五六七八九十]+[场場回局])$/,OLD_OFF=/^(-+|\/|无|没来|没打|休)$/,OLD_MD=/^\d{1,2}[-\/.月]\d{1,2}[日号]?$/;
const oldNum=s=>/^[+-]?\d+(\.\d+)?$/.test(s)?+s:null,oldHm=s=>{const m=/^(\d{1,2}):(\d{2})(:\d{2})?$/.exec(s);return m&&+m[1]<24&&+m[2]<60?[+m[1],+m[2]]:null};
function oldDay(s,now){
  s=s.replace(OLD_WK,'');let m,y,o,d;
  if((m=/^(\d{4}|\d{2})[-\/.年](\d{1,2})[-\/.月](\d{1,2})[日号]?$/.exec(s))&&(m[1].length==4||+m[1]>12))[y,o,d]=[+m[1],+m[2],+m[3]];
  else if(m=/^(\d{1,2})\/(\d{1,2})\/(\d{4}|\d{2})$/.exec(s))[o,d,y]=[+m[1],+m[2],+m[3]];
  else if(m=/^(20\d\d)(\d\d)(\d\d)$/.exec(s))[y,o,d]=[+m[1],+m[2],+m[3]];
  else if(m=/^(\d{1,2})[-\/.月](\d{1,2})[日号]?$/.exec(s)){[o,d]=[+m[1],+m[2]];y=new Date(now).getFullYear();if(+new Date(y,o-1,d)>now)y--;if(o==2&&d==29)while(y%4)y--}
  else return null;
  if(y<100)y+=2000;const t=new Date(y,o-1,d);return t.getMonth()==o-1&&t.getDate()==d?[y,o,d]:null;
}
// 日期没写年份的：一份记录多半从早往晚（或者从晚往早）一路写下来，月份忽然跳开大半年，就是跨了年。ds 里 d 是日期，g 是年份没写、先按最近一次猜的
function oldYears(ds,now){
  if(!ds.some(x=>x.g))return;const J=155,n=ds.length,md=i=>ds[i].d[1]*31+ds[i].d[2],at=(Y,i)=>+new Date(Y[i],ds[i].d[1]-1,ds[i].d[2]);let up=0;
  for(let i=1;i<n;i++){const k=md(i)-md(i-1);if(Math.abs(k)<J)up+=Math.sign(k)}
  const run=dir=>{const step=i=>{const k=md(i)-md(i-1);return dir>0?(k<-J?1:0):k>J?-1:0},a=ds.findIndex(x=>!x.g),s=Math.max(a,0),Y=Array(n);Y[s]=ds[s].d[0];
    for(let i=s+1;i<n;i++)Y[i]=ds[i].g?Y[i-1]+step(i):ds[i].d[0];for(let i=s-1;i>=0;i--)Y[i]=Y[i+1]-step(i+1);
    if(a<0){const b=Math.min(...ds.map((x,i)=>x.d[0]-Y[i]));return Y.map(y=>y+b)}return Y.map((y,i)=>ds[i].g?Math.min(y,ds[i].d[0]):y)};
  const old=Y=>Math.min(...Y.map((_,i)=>at(Y,i))),Y=up?run(up):[run(1),run(-1)].sort((p,q)=>old(q)-old(p))[0];
  ds.forEach((x,i)=>{if(x.g&&new Date(at(Y,i)).getDate()==x.d[2])x.d[0]=Y[i]});
}
// 45,000 去掉逗号；450,300,150,100 这种是四个数，不动
const oldTh=s=>s.replace(/[+-]?\d[\d,]*\d/g,m=>/^[+-]?\d{1,3}(,\d{3})+$/.test(m)&&Math.abs(+m.replace(/,/g,''))<1e6?m.replace(/,/g,''):m);
const oldCell=s=>{s=oldTh(s.replace(/^\s*"|"\s*$/g,'').replace(/^'/,'').trim());return s.replace(/^([+-]?\d+(\.\d+)?)\s*(点|分|pts?)$/i,'$1').replace(/\s*\(([东南西北東]家?|[1-4][位着]|起家|[庄莊]家?)\)$/,'')};
const oldCsv=l=>{const o=[];let c='',q=false;for(const x of l)if(x=='"')q=!q;else if(x==','&&!q){o.push(c);c=''}else c+=x;return[...o,c].map(oldCell)};
// 先把写法统一：全角、各种负号、带圈的数、下午几点、括号里的星期、几万几千
function oldText(t){const M='jan feb mar apr may jun jul aug sep oct nov dec'.split(' '),h24=(w,h)=>/上午|早|凌晨|am/i.test(w)?h%12:h<(w=='中午'?11:12)?+h+12:+h;
  return String(t).replace(/[\u2460-\u2473]/g,' ').normalize('NFKC').replace(/[−–—▲△]\s*/g,'-').replace(/\r\n?/g,'\n').replace(/±\s*0/g,'0')
    .replace(/(\d{4}-\d{1,2}-\d{1,2})T(\d\d:\d\d)[\d:.]*Z?/g,'$1 $2').replace(/\b(\d{1,2})-(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?:-(\d{4}|\d\d))?\b/gi,(_,d,m,y)=>`${y?y+'/':''}${M.indexOf(m.toLowerCase())+1}/${d}`)
    .replace(/(上午|早上|凌晨|中午|下午|傍晚|晚上|\b[ap]m)\s*(\d{1,2})(?=:\d\d)/gi,(_,w,h)=>' '+h24(w,h)).replace(/(\d{1,2})(:\d\d)(?::\d\d)?\s*([ap]m)\b/gi,(_,h,m,w)=>h24(w,h)+m)
    .replace(/([\d日号])[ \t]*\((?:周|星期|礼拜)?(?:[一二三四五六日天月火水木金土]|mon|tue|wed|thu|fri|sat|sun)[a-z]*(?:曜日?)?\)/gi,'$1 ').replace(/([\/.月-]\d{1,2}[日号]?)(?:凌晨|早上?|上午|中午|下午|傍晚|晚上?|夜里?)(?=[\s,、]|$)/gm,'$1')
    .replace(/[\d.]+[k千万萬w]?/gi,(m,at,s)=>{const x=/^(\d{1,6}(?:\.\d{1,4})?)([^\d.])$/.exec(m);return x&&!/[\w.\-\u4e00-\u9fff]/.test(s[at+m.length]||'')?String(+(x[1]*(/[k千]/i.test(x[2])?1e3:1e4)).toFixed(2)):m})}
function oldRows(text,now,roster=[]){
  const T=oldText(text),tab=T.includes('\t'),L=T.split('\n'),out=[],D=x=>oldDay(x,now),isN=x=>oldNum(x)!=null,lab=x=>x.split('/').every(y=>OLD_LAB.test(y));
  const known=x=>!isN(x)&&!oldHm(x)&&!D(x)&&!lab(x)&&!OLD_SUM.test(x)&&!OLD_OFF.test(x);
  const words=l=>{const bare=l.replace(/\([^()\d]*\)/g,' ');if((bare.match(/[^\s\d.,、;|:=+\-()[\]"\/]+/g)||[]).length>2)l=bare; // 名字后面括号里的“东”“请客”不是人
    const sg=(l.match(/(^|[^\d.,])[+-]\d|\d[\d,]\d\d/g)||[]).length>1; // 别人都写成 小林+35，那“阿哲0”就是 0 分
    return oldTh(l.replace(/([^\d.,\s])0\(([+-][\d.]+)\)/g,'$1 0 $2').replace(/[()[\]"]/g,' ')).split(/[\s,、;|]+/).flatMap(w=>w.includes('/')&&!D(w)?w.split('/'):[w]).flatMap((w,j,W)=>{
      w=w.replace(/[:=]$/,'').replace(/^([+-]?\d+(\.\d+)?)(点|分|pts?)$/i,'$1');if(!w||isN(w)||oldHm(w)||D(w))return w?[w]:[];
      const c=/^(.+?)[:=]([+-]?\d+(?:\.\d+)?)(点|分|pts?)?$/i.exec(w)||/^(.*?[^\d.+-])([+-]?\d+(?:\.\d+)?)(点|分|pts?)?$/i.exec(w)||/^(.*\D\d{1,2})([+-]\d+(?:\.\d+)?)$/.exec(w);
      return c&&(w[c[1].length]==':'||w[c[1].length]=='='||/^[+-]|\.|\d{3}/.test(c[2])||sg&&c[2]=='0'&&!isN(W[j+1]||''))?[c[1],c[2]]:[w]}).filter(w=>w&&!OLD_POS.test(w))};
  // 用逗号隔开的表：至少有一行是三个以上、不带数的格子
  const csv=!tab&&L.some(l=>{const c=l.split(',').map(x=>x.trim()).filter(Boolean);return c.length>2&&c.every(x=>{const w=words(x);return w.length==1&&!isN(w[0])})});
  let head=null,own=null,cur=null,day=null;const ds=[],seen=new Set(roster),setDay=x=>{day=D(x);ds.push({d:day,g:OLD_MD.test(x.replace(OLD_WK,''))})};
  const flush=()=>{if(cur){const n=cur.type=='三麻'?3:4;if(cur.names.length!=n)cur.err=`这一场有 ${cur.names.length} 家`;else if(cur.names.some(x=>!x)||cur.v.includes(null))cur.err='有的名字或点数空着';else if(new Set(cur.names).size<n)cur.err='同一个人写了两次';if(cur.p.includes(null))delete cur.p;delete cur.type;delete cur.k;out.push(cur);cur=null}};
  L.forEach((l,i)=>{
    if(!l.trim())return;const row={n:i+1,s:l.trim()},P=tab?l.split('\t').map(oldCell):csv&&l.includes(',')?oldCsv(l):null;
    if(P&&P.includes('雀士')&&P.includes('点数')){own=Object.fromEntries(P.map((c,j)=>[c,j]));return}
    if(own&&P&&P.length>own.点数){const g=k=>P[own[k]]||'',k=g('时间')+g('类型');if(g('类型')=='任务麻将')return;if(cur?.k!=k)flush();const[a,b]=g('时间').split(/\s+/);cur||={...row,k,type:g('类型'),names:[],v:[],p:[],w:[],day:D(a),hm:oldHm(b||''),len:g('局数')=='东风'?'east':'south'};cur.names.push(g('雀士'));cur.v.push(oldNum(g('点数')));cur.p.push(oldNum(g('得分')));cur.w.push('东南西北'.indexOf(g('座位')||'?'));if(cur.names.length==(cur.type=='三麻'?3:4))flush();return}
    let q=words(l);if(!q.length)return;let cells=P&&P.filter(Boolean).flatMap(c=>{const w=c.split(/\s+/);return w.length>1&&w.every(x=>D(x)||oldHm(x)||OLD_POS.test(x)||!x.replace(OLD_WK,''))?w:[c]});
    const nums=q.filter(isN).length,amb=x=>/^\d{1,2}\.\d{1,2}$/.test(x),hi=(cells||q).findIndex(x=>oldHm(x)),hx=hi<0?null:oldHm((cells||q)[hi]);if(hx)row.hm=hx;
    // 日期只在开头找。12.1 这种也可能是得分：表格里看它是不是在名字那几列，别的写法看数是不是刚好多出一个
    const c0=P&&head?.c?.[0]?.[1],full=P?P.filter(Boolean).length:0,free=!head||(c0!=null?P.findIndex(Boolean)<c0||c0==0&&full==head.c.length+1:nums>head.w.length);
    const lead=P&&head?.dc!=null&&P[head.dc]?.split(/\s+/).find(x=>D(x))||(cells||q).slice(0,3).find((x,j)=>D(x)&&(!isN(x)||(!amb(x)||j==0&&free)&&(/^20\d{6}$/.test(x)||amb(x))));if(lead){setDay(lead);const k=q.indexOf(lead);if(k>=0)q.splice(k,1)}
    else if(c0!=null&&nums){ // 日期那一格写了字却没认出来，不能当成和上一行同一天
      const x=(head.dc!=null?[P[head.dc]]:P.slice(0,c0)).find(x=>x&&(head.dc!=null||/\d/.test(x))),m=/^(\d{1,2})(\d\d)$/.exec(x||'');
      if(m&&head.dc!=null&&D(m[1]+'/'+m[2])){setDay(m[1]+'/'+m[2]);q.splice(q.indexOf(x),1);cells=cells.filter(c=>c!=x)}
      else if(x&&!x.split(/\s+/).every(y=>oldHm(y)||OLD_POS.test(y)||OLD_SUM.test(y)||!y.replace(OLD_WK,'')||/^("|〃|″|々|同上|-+)$/.test(y)||head.dc==null&&/^\d{1,4}$/.test(y)))row.err=`日期“${x}”没认出来`}
    row.day=day;q=q.filter(x=>!oldHm(x)&&x.replace(OLD_WK,''));const N=q.filter(known),k0=q.findIndex(isN);
    if(k0<0){ // 一行名字。和前面的、名单里的一个都对不上，多半是夹在中间的一句话
      if(N.length<3||P&&full<3||N.some(x=>/[。!?~…]/.test(x)))return;if(N.some(x=>/\d{3}|[+-]\d|\d[kw万千]/i.test(x))){row.err='没认出名字和点数';out.push(row);return}
      const odd=head?.k>0&&!N.some(x=>seen.has(x)),dc=P?P.findIndex(x=>OLD_DC.test(x)):-1;head={w:N,c:P?P.map((c,j)=>[c,j]).filter(([c])=>c&&known(c)):null,dc:dc<0?null:dc,lead:P?0:q.indexOf(N[0]),k:0,odd,n:i+1};if(!odd)N.forEach(x=>seen.add(x));return}
    let R=cells?cells.filter(x=>x!=lead&&!oldHm(x)&&!OLD_POS.test(x)):q;const pr=[],lb=q.slice(0,k0);R=R.filter((x,j)=>!(j&&/^[东南西北東庄]$/.test(x)&&known(R[j-1])&&isN(R[j+1])));
    for(let j=0;j<R.length-1;j++)if(known(R[j])&&isN(R[j+1])){pr.push([R[j],oldNum(R[j+1]),oldNum(R[j+2])]);j++}
    if((pr.length>2?lb:q).some(x=>OLD_SUM.test(x))||OLD_SUM.test(lb.join('')))return;
    let G=null;if(row.err){row.names=head.c.map(x=>x[0]);row.v=head.c.map(([,j])=>oldNum(P[j]||''))}else if(pr.length>2){G=pr;const p=pr.map(x=>x[2]);if(!p.includes(null)&&oldZ(p)&&!oldZ(pr.map(x=>x[1])))row.p=p}
    else if(!head)row.err='没认出名字和点数';
    else if(head.odd)row.err=`第 ${head.n} 行像是换了一组名字，和前面都不一样。真换了人就分开贴`;
    else if(P&&head.c){const off=c0==0&&lead&&D((P[0]||'').split(/\s+/)[0])?1:0;G=head.c.map(([c,j])=>[c,P[j+off]||'']);const e=G.filter(x=>!x[1]);if(G.length==4&&e.length==1)row.miss=true;G=G.filter(([,x])=>x&&!OLD_OFF.test(x));const x=G.find(([,x])=>!isN(x));if(x){row.err=`“${x[1]}”不是数`;row.names=G.map(x=>x[0]);row.v=G.map(x=>oldNum(x[1]));G=null}else G=G.map(([c,x])=>[c,oldNum(x)])}
    else{let v=q.map(oldNum);if(v.includes(null))row.err='没认出名字和点数';else{if(v.length==head.w.length+1&&(head.lead||Number.isInteger(v[0])&&Math.abs(v[0])<100&&v[0]==Math.min(...v.map(Math.abs))))v=v.slice(1);if(v.length!=head.w.length)row.err=`有 ${v.length} 个数，名字有 ${head.w.length} 个`;else G=head.w.map((c,j)=>[c,v[j]])}}
    if(G){if(!G.length)return;if(head)head.k++;if(pr.length<3&&!lead&&!hx){row.nd=1;const up=out.filter(x=>x.err&&/\d/.test(x.s));if(up.length)row.up=up}row.names=G.map(x=>x[0]);row.v=G.map(x=>x[1]);if(G.length<3||G.length>4)row.err=G.length<3?`只有 ${G.length} 个数`:`有 ${G.length} 个人的数，一场是三家或四家`;else if(new Set(row.names).size<G.length)row.err='同一个人写了两次';
}
    out.push(row)});
  flush();oldYears(ds,now);for(const r of out)if(r.w){if(!r.err&&r.w.every(x=>x>=0)&&new Set(r.w).size==r.w.length){const o=r.w.map((_,j)=>j).sort((a,b)=>r.w[a]-r.w[b]);r.names=o.map(j=>r.names[j]);r.v=o.map(j=>r.v[j]);if(r.p)r.p=o.map(j=>r.p[j]);r.seat=true}delete r.w}
  return out;
}
// 加起来是 0 的，写的是得分（或者和起始点数的差）。几家同分平分马点时除不尽，各舍一点，合计会差 0.1
const oldZ=v=>{const m=Math.max(...v.map(x=>v.filter(y=>y==x).length));return v.some(x=>x)&&Math.abs(v.reduce((a,b)=>a+b,0))<(m>1&&v.some(x=>x%1)?.05*m+.01:.05)};
/* 这几个数按这套规则是什么：点数（完整的、以百点为单位的、以千点为单位的），比起始点数多了少了多少，或者带马点的得分。得分按规则倒推出点数，再算一遍要和写的一样。
   少几根立直棒算作供托，归一位。认不出就说差在哪 */
function oldFit(v,r){
  const n=v.length,T=r.start*n,s=v.reduce((a,b)=>a+b,0),mx=Math.max(...v.map(Math.abs)),nf=x=>x.toLocaleString('en-US'),far=f=>f.some(x=>x>2e5||x< -1e5);
  if(v.includes(null))return{err:'有的点数不是数'};if(v.every(x=>!x))return{err:'几家都是 0，像是还没填'};
  for(const k of[1,100,1000]){const f=v.map(x=>Math.round(x*k)),q=T-f.reduce((a,b)=>a+b,0);if(f.every(x=>x%100==0)&&q>=0&&q<=4000&&q%1000==0){if(q)f[f.indexOf(Math.max(...f))]+=q;return far(f)?{err:'点数大得不像一场'}:{final:f,gap:q}}}
  if(oldZ(v)&&mx>=150)for(const k of[1,100]){const f=v.map(x=>Math.round(x*k)+r.start);if(mx*k>=1000&&f.every(x=>x%100==0)&&!far(f))return{final:f,gap:0}}
  if(oldZ(v)){const u=r.uma.map((x,i)=>x+(i?0:(r.ret-r.start)*n/1000)),o=v.map((_,i)=>i).sort((a,b)=>v[b]-v[a]||a-b),f=[],av=l=>l.reduce((a,x)=>a+x,0)/l.length;o.forEach((i,j)=>f[j]=Math.round((v[i]-(r.tie=='split'?av(u.filter((_,m)=>v[o[m]]==v[i])):u[j]))*10)*100+r.ret);
    return far(f)?{err:'点数大得不像一场'}:f.reduce((a,b)=>a+b,0)==T&&settle(f,r).pt.every((x,j)=>Math.abs(x-v[o[j]])<.06)?{final:f,o,pt:true}:{err:'得分和马点对不上'}}
  if(mx<200&&(s<T/2000||v.some(x=>x<-40)))return{err:`得分加起来是 ${r01(s)}，应该是 0`};
  const k=mx>=2000?1:mx>=150?100:1000,d=T-Math.round(s*k);return{err:v.some(x=>Math.round(x*k)%100)?'点数要是 100 的整数倍':`合计 ${nf(Math.round(s*k))}，${d>0?'少':'多'} ${nf(Math.abs(d))}`};
}
/* 按这套规则，哪几行不是单独的一场：上一行写点数、这一行写同一场的得分；没写“合计”的合计。
   返回每行一个标记：'' 单独一场，'dup' 和旁边那行是同一场，别的是说明 */
function oldMarks(rows,r){
  const F=rows.map(x=>x.err?null:oldFit(x.v,r)),P=rows.map((x,i)=>!F[i]||F[i].err?null:F[i].pt?x.v:settle(F[i].final,r).pt),mk=rows.map(()=>''),B=[],near=(a,b)=>a.names.length==b.names.length&&a.names.every(x=>b.names.includes(x)),to=(a,b,v)=>a.names.map(x=>v[b.names.indexOf(x)]);
  rows.forEach((x,i)=>{if(x.err)return;const a=rows[i-1],z=oldZ(x.v)&&!!(F[i].pt||F[i].err);
    if(a&&!a.err&&!mk[i-1]&&near(x,a)&&x.day+''==a.day+''&&!(x.hm&&a.hm&&x.hm+''!=a.hm+'')){const za=!!F[i-1].pt,y=to(x,a,a.v);
      if(y.every((q,j)=>q==x.v[j]))return void(mk[i]='dup');
      if(z!=za&&(z?P[i-1]:P[i])){const[p,q]=z?[x.v,to(x,a,P[i-1])]:[y,P[i]],same=p.every((c,j)=>Math.abs(c-q[j])<.06),v=z?y:x.v,ord=p.every((c,j)=>p.every((d,m)=>(c-d)*(v[j]-v[m])>=0));
        if(same)return void(mk[z?i:i-1]='dup');if(z&&ord)return void(mk[i]='像是上一行那场的得分，但和规则算出来的不一样')}}
    if(!oldZ(x.v))return;
    /* 从这一行往上一场一场加，加到和这一行一样，它就是合计。中间有写错的行，错几行就许几列对不上；有一格没认出来的，那一列不比。
       点数的表里没写日期的一行得分，上面不止一场，也是合计。实在没法比的，只有最后一行当合计，不猜 */
    const t=Object.create(null),u=Object.create(null),add=(t,o,v)=>o.names.forEach((n,m)=>t[n]=v[m]==null||t[n]===null?null:(t[n]||0)+v[m]),big=v=>Math.max(...v.map(Math.abs))>=150&&!oldZ(v);let k=0,e=0,pts=true,no=false;
    for(const o of x.up?[...rows.slice(0,i),...x.up].sort((a,b)=>b.n-a.n):rows.slice(0,i).reverse()){const j=o.err?-1:rows.indexOf(o);if(mk[j])continue;k++;if(!o.v){no=true;break}if(F[j]?.err)e++;if(!big(o.v))pts=false;
      add(u,o,o.v);add(t,o,P[j]||(!big(o.v)?o.v:j<0?o.v.map(()=>null):B[j]||=(m=>settle(o.v.map(y=>y*m),r).pt)(Math.max(...o.v)>=2000?1:100)));
      if(k>1&&[t,u].some(t=>{const K=x.names.filter(n=>t[n]!==null),h=K.filter(n=>Math.abs((t[n]||0)-x.v[x.names.indexOf(n)])<.06).length;return h==x.names.length||x.nd&&h>1&&K.length-h<=e&&(e>0||K.length<x.names.length)}))return void(mk[i]=e||x.up?'像是合计。真是一场，就在这一行前面写上日期':'和上面几场加起来一样，像是合计')}
    if(x.nd&&k>1&&(pts&&!no||i==rows.length-1&&(no||x.names.filter(n=>u[n]!==null).length<2)))mk[i]='像是合计。真是一场，就在这一行前面写上日期'});
  return mk;
}
