// 核对战绩统计（core.js 的 stats、bests）：随机打很多场，用另一种写法从头数一遍。node test/stat.js 种子
const fs=require('fs');const c=fs.readFileSync(__dirname+'/../dist/index.html','utf8').match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const {stats,bests,settle,defRule,PRE,okRound,replay,endSc}=new Function(c+';return{stats,bests,settle,defRule,PRE,okRound,replay,endSc}')();
let sd=+process.argv[2]||5;const R=()=>(sd=sd*48271%2147483647)/2147483647,X=n=>Math.floor(R()*n),pick=a=>a[X(a.length)],sh=a=>a.map(x=>[R(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const c100=x=>Math.ceil(x/100)*100,bs=(h,f)=>h>=13?8000*Math.floor(h/13):h>=11?6000:h>=8?4000:h>=6?3000:h>=5?2000:Math.min(2000,f*2**(h+2));
let bad=0,NG=0,NR=0;const ne=(k,a,b)=>{if(JSON.stringify(a)!=JSON.stringify(b)&&!(typeof a=='number'&&Math.abs(a-b)<.06)&&bad++<12)console.log(k,a,b)};
for(let T=0;T<250;T++){const n=T%4==3?3:4,rule={...defRule(n),kiri:false},ids=['a','b','c','d','e','f'].slice(0,n+2),gs=[],W=[],L=[],H=[];
  for(let q=0;q<12;q++){const seats=sh(ids).slice(0,n),rounds=[];let sc=Array(n).fill(rule.start),k=0,hb=0,st=0;const id='g'+q;
    for(let i=0,m=1+X(10);i<m&&k<4*n;i++){const D=k%n,ri=sh([...Array(n).keys()]).slice(0,X(3)),t=pick(['ron','ron','tsumo','draw','abort','chombo','ron']);let r={type:t,riichi:ri};const before=[...sc];
      const w=p=>{const h=pick([1,2,3,4,5,6,8,11,13]);return{p,han:h,fu:pick([30,40,50]),yaku:sh(['立直','断幺九','平和','中']).slice(0,X(3))}};
      if(t=='chombo'){r.riichi=[];r.p=X(n);for(let p=0;p<n;p++)if(p!=r.p){const x=r.p==D||p==D?4000:2000;sc[r.p]-=x;sc[p]+=x}}
      else{ri.forEach(p=>{sc[p]-=1000;st++});
        if(t=='ron'){const o=sh([...Array(n).keys()]);r.loser=o[0];r.w=o.slice(1,R()<.2?3:2).map(w);const od=[...r.w].sort((a,b)=>((a.p-r.loser+n)%n)-((b.p-r.loser+n)%n));od.forEach((x,j)=>{const p=c100(bs(x.han,x.fu)*(x.p==D?6:4));const z=p+(j?0:(n-1)*100*hb);sc[r.loser]-=z;sc[x.p]+=z;W.push({g:id,id:seats[x.p],pts:p,han:x.han,ts:false,from:seats[r.loser],yaku:x.yaku,ri:ri.includes(x.p),q})});sc[od[0].p]+=st*1000;st=0;L.push({id:seats[r.loser],pts:od.reduce((a,x)=>a+c100(bs(x.han,x.fu)*(x.p==D?6:4)),0)});if(r.w.some(x=>x.p==D))hb++;else{hb=0;k++}}
        else if(t=='tsumo'){const x=w(X(n));r.w=[x];let tot=0;for(let p=0;p<n;p++)if(p!=x.p){const z=c100(bs(x.han,x.fu)*(x.p==D||p==D?2:1));tot+=z;sc[p]-=z+100*hb;sc[x.p]+=z+100*hb}sc[x.p]+=st*1000;st=0;W.push({g:id,id:seats[x.p],pts:tot,han:x.han,ts:true,yaku:x.yaku,ri:ri.includes(x.p),q});if(x.p==D)hb++;else{hb=0;k++}}
        else if(t=='draw'){const te=[...new Set([...ri,...sh([...Array(n).keys()]).slice(0,X(n+1))])];r.tenpai=te;const m=te.length;if(m&&m<n)for(let p=0;p<n;p++)sc[p]+=te.includes(p)?(n-1)*1000/m:-(n-1)*1000/(n-m);hb++;if(!te.includes(D))k++}
        else hb++;
        seats.forEach((s,p)=>H.push({id:s,ri:ri.includes(p),draw:t=='draw',ten:t=='draw'&&r.tenpai.includes(p)}))}
      if(!okRound(r,n))throw Error('坏局 '+JSON.stringify(r));rounds.push(r);NR++}
    const top=sc.indexOf(Math.max(...sc));sc[top]+=st*1000;gs.push({id,ts:q,mode:n,len:'south',status:'done',rule,seats,rounds,final:sc});NG++}
  const S=stats(gs);for(const p of S){const w=W.filter(x=>x.id==p.id),l=L.filter(x=>x.id==p.id),h=H.filter(x=>x.id==p.id),my=gs.filter(g=>g.seats.includes(p.id)),sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
    const rk=g=>{const i=g.seats.indexOf(p.id);return 1+g.final.filter((x,j)=>x>g.final[i]||x==g.final[i]&&j<i).length},pt=g=>{const r=rk(g),i=g.seats.indexOf(p.id);return(g.final[i]-rule.ret)/1000+rule.uma[r-1]+(r==1?(rule.ret-rule.start)*n/1000:0)};
    ne('场数',p.n,my.length);ne('得分',p.pt,sum(my,pt));ne('顺位和',p.rs,sum(my,rk));ne('顺位',p.r.slice(0,n),[...Array(n)].map((_,i)=>my.filter(g=>rk(g)==i+1).length));ne('最高',p.hi,Math.max(...my.map(g=>g.final[g.seats.indexOf(p.id)])));ne('被飞',p.bust,my.filter(g=>g.final[g.seats.indexOf(p.id)]<0).length);
    ne('局数',p.hands,h.length);ne('和',p.win,w.length);ne('自摸',p.ts,w.filter(x=>x.ts).length);ne('铳',p.deal,l.length);ne('立直',p.ri,h.filter(x=>x.ri).length);ne('立直后和',p.riw,w.filter(x=>x.ri).length);ne('打点',p.wp,sum(w,x=>x.pts));ne('铳点',p.dp,sum(l,x=>x.pts));ne('流局',p.draws,h.filter(x=>x.draw).length);ne('听',p.ten,h.filter(x=>x.ten).length);ne('役满',p.ykm,w.filter(x=>x.han>=13).length);ne('最大',p.best,Math.max(0,...w.map(x=>x.pts)));
    for(const y of['立直','断幺九','平和','中'])ne('役'+y,p.yk[y]||0,w.filter(x=>x.yaku.includes(y)).length);
    for(const o in p.opp){const q=p.opp[o],b=my.filter(g=>g.seats.includes(o));ne('同桌',q.n,b.length);ne('放给我',[q.g,q.gp],[W.filter(x=>x.id==p.id&&x.from==o).length,sum(W.filter(x=>x.id==p.id&&x.from==o),x=>x.pts)]);ne('我放给',[q.l,q.lp],[W.filter(x=>x.id==o&&x.from==p.id).length,sum(W.filter(x=>x.id==o&&x.from==p.id),x=>x.pts)])}}
  const B=bests(gs),hi=Math.max(...gs.flatMap(g=>g.final)),lo=Math.min(...gs.flatMap(g=>g.final));ne('最高点',B.hi?.v,hi);ne('最低点',B.lo.v,lo);ne('最大和',B.hand?.v||0,Math.max(0,...W.map(x=>x.pts)));ne('役满数',B.ym.length,W.filter(x=>x.han>=13).length)}
// 第二份：各套规则（同分平分、返点高于起点、切上满贯）、包牌、流局满贯、手动调整、接着记、旧账 ns、终局改过；个人的最低点数、起家位置、同桌对比、累计，和“之最”算到谁头上
{const bs=(h,f,k)=>h>=13?8000*Math.floor(h/13):h>=11?6000:h>=8?4000:h>=6?3000:h>=5?2000:k&&(h==4&&f==30||h==3&&f==60)?2000:Math.min(2000,f*2**(h+2)),c=x=>Math.ceil(x/100)*100;

const rules={4:[],3:[]};for(const n of[4,3]){const P=PRE[n]||{};for(const k in P)rules[n].push({...defRule(n),...P[k]});rules[n].push({...defRule(n),tie:'split'},{...defRule(n),kiri:true},{...defRule(n),tie:'split',ret:defRule(n).start+5000})}
for(let T=0;T<250;T++){const n=T%3==2?3:4,ids=['a','b','c','d','e','f'].slice(0,n+2),gs=[],rs=rules[n],E={};
 for(const i of ids)E[i]={n:0,pt:0,rs:0,r:[0,0,0,0],lo:1e9,hi:-1e9,cum:[0],seat:[0,1,2,3].map(()=>({n:0,rs:0,pt:0})),opp:{},hands:0,win:0,deal:0,dp:0,wp:0,ten:0,draws:0,ykm:0,ri:0,riw:0};
 const run={},BG=[],B={hi:null,lo:null,w:null,a:null,back:null,hand:null,ym:[]};const up=(k,v,x)=>{if(v>0&&(!B[k]||v>B[k].v))B[k]={v,...x}};
 for(let q=0;q<9;q++){const rule=pick(rs),seats=sh(ids).slice(0,n),g={id:'g'+q,ts:q,mode:n,len:'south',status:'done',rule,seats,rounds:[],final:null,note:''};const ns=R()<.15;
  const m=ns||R()<.1?0:1+X(9);for(let i=0;i<m;i++){const D=null;const t=i==0&&R()<.15?'adj':pick(['ron','ron','ron','tsumo','tsumo','draw','abort','chombo','adj']);const ri=t=='adj'||t=='chombo'?[]:sh([...Array(n).keys()]).slice(0,X(3));let r={type:t,riichi:ri,note:''};
   const w=(p,l)=>{if(R()<.25){const o=sh([...Array(n).keys()].filter(x=>x!=p))[0];return{p,han:13,fu:30,yaku:['大三元'],open:true,pao:o}}const h=pick([1,2,3,4,4,3,5,6,8,11,13,26]);return{p,han:h,fu:pick([30,40,60]),yaku:sh(['立直','断幺九']).slice(0,X(3))}};
   if(t=='chombo')r.p=X(n);else if(t=='adj'){const a=X(n),b=(a+1)%n;r.d=Array(n).fill(0);r.d[a]=1000*X(9);r.d[b]=-r.d[a];if(R()<.5)r.to={k:X(2*n),honba:X(3),sticks:X(3)}}
   else if(t=='ron'){const o=sh([...Array(n).keys()]);r.loser=o[0];r.w=o.slice(1,R()<.2?3:2).map(p=>w(p))}else if(t=='tsumo')r.w=[w(X(n))];else if(t=='draw'){r.tenpai=[...new Set([...ri,...sh([...Array(n).keys()]).slice(0,X(n+1))])];if(R()<.3)r.nagashi=sh([...Array(n).keys()]).slice(0,1+X(2))}
   if(!okRound(r,n))throw Error(JSON.stringify(r));g.rounds.push(r)}
  const rp=replay(g);g.final=m?endSc(g):Array(n).fill(rule.start);if(!m||R()<.2){const a=X(n),b=(a+1+X(n-1))%n,x=1000*X(20);g.final=[...g.final];g.final[a]+=x;g.final[b]-=x}
  if(R()<.3&&n==4){g.final=[...g.final];const s=g.final[0]+g.final[1];g.final[0]=g.final[1]=Math.round(s/200)*100;} // 造同分
  if(ns&&!m)g.ns=true;gs.push(g);NG++;NR+=m;
  // 自己算
  const f=g.final,pos=i=>f.filter((x,j)=>x>f[i]||x==f[i]&&j<i).length,U=rule.uma.map((x,j)=>x+(j?0:(rule.ret-rule.start)*n/1000));
  const pt=i=>{let u;if(rule.tie=='split'){const same=[...Array(n).keys()].filter(j=>f[j]==f[i]).map(pos);u=same.reduce((a,j)=>a+U[j],0)/same.length}else u=U[pos(i)];const v=(f[i]-rule.ret)/1000+u;return Math.sign(v)*Math.round(Math.abs(v)*10+1e-6)/10};
  const PT=seats.map((_,i)=>pt(i)),RK=seats.map((_,i)=>pos(i)+1);
  seats.forEach((id,i)=>{const e=E[id];e.n++;e.pt+=PT[i];e.cum.push(e.pt);e.rs+=RK[i];e.r[RK[i]-1]++;e.lo=Math.min(e.lo,f[i]);e.hi=Math.max(e.hi,f[i]);if(!g.ns){e.seat[i].n++;e.seat[i].rs+=RK[i];e.seat[i].pt+=PT[i]}
   seats.forEach((o,j)=>{if(i==j)return;const O=e.opp[o]??={n:0,up:0,d:0,g:0,gp:0,l:0,lp:0};O.n++;O.up+=RK[i]<RK[j];O.d+=PT[i]-PT[j]});
   const x={id,g:g.id};up('hi',f[i],x);if(!B.lo||f[i]<B.lo.v)B.lo={v:f[i],...x};const u=run[id]??=[0,0];u[0]=RK[i]==1?u[0]+1:0;u[1]=RK[i]<n?u[1]+1:0;up('w',u[0],x);up('a',u[1],x)});
  const w1=RK.indexOf(1),L=rp.h.at(-1)?.st.sc,same1=L&&L.every((x,j)=>j==w1||x<L[w1]||x==L[w1]&&j>w1);
  rp.h.forEach(h=>{const r=h.r,D=h.b.k%n;if(same1)up('back',Math.max(...h.st.sc)-h.st.sc[w1],{id:seats[w1],g:g.id});if(['adj','chombo'].includes(r.type))return;
   seats.forEach((id,i)=>{const e=E[id];e.hands++;if((r.riichi||[]).includes(i)){e.ri++;if(r.w?.some(w=>w.p==i))e.riw++}if(r.type=='draw'){e.draws++;if(r.tenpai.includes(i))e.ten++}});
   const o=[...(r.w||[])];if(r.type=='ron')o.sort((a,b)=>(a.p-r.loser+n)%n-(b.p-r.loser+n)%n);
   for(const w of o){const b=bs(w.han,w.fu,rule.kiri);let v,lost=0;if(r.type=='ron'){v=c(b*(w.p==D?6:4));const pao=w.pao!=null&&w.pao!=r.loser;lost=pao?v/2:v;const a=seats[r.loser],z=seats[w.p];E[a].dp+=lost;E[a].opp[z].l++;E[a].opp[z].lp+=lost;E[z].opp[a].g++;E[z].opp[a].gp+=lost}
     else{v=0;for(let p=0;p<n;p++)if(p!=w.p)v+=c(b*(w.p==D||p==D?2:1))}
     const e=E[seats[w.p]];e.win++;e.wp+=v;if(w.han>=13){e.ykm++;B.ym.unshift({id:seats[w.p],g:g.id,v})}else if(w.han>4||w.han==4&&w.fu>30||w.han==3&&w.fu>60||g.rule.kiri&&(w.han==4&&w.fu==30||w.han==3&&w.fu==60))BG.push([seats[w.p],g.id,v,BG.length]);up('hand',v,{id:seats[w.p],g:g.id})}
   if(r.type=='ron')E[seats[r.loser]].deal++})}
 const S=stats(gs);for(const p of S){const e=E[p.id];for(const k of['n','pt','rs','lo','hi','hands','win','deal','dp','wp','ten','draws','ykm','ri','riw'])ne(k,p[k],e[k]);ne('r',p.r,e.r);ne('cum',p.cum.at(-1),e.cum.at(-1));ne('cumN',p.cum.length,e.cum.length);p.seat.forEach((q,i)=>{for(const k of['n','rs','pt'])ne('seat.'+k,q[k],e.seat[i][k])});ne('oppN',Object.keys(p.opp).sort(),Object.keys(e.opp).sort());for(const o in e.opp)for(const k in e.opp[o])ne('opp.'+k,p.opp[o]?.[k],e.opp[o][k])}
 ne('人',S.map(p=>p.id).sort(),ids.filter(i=>E[i].n));const b=bests(gs);for(const k of['hi','lo','w','a','back','hand'])ne('best.'+k,b[k]?[b[k].v,b[k].id,b[k].g]:0,B[k]?[B[k].v,B[k].id,B[k].g]:0);ne('ym',b.ym.map(y=>[y.id,y.g,y.v]),B.ym.map(y=>[y.id,y.g,y.v]));BG.sort((a,b)=>b[2]-a[2]||b[3]-a[3]);const tp=B.ym.map(y=>[y.id,y.g,y.v]);for(const x of BG)if(tp.length<5)tp.push(x.slice(0,3));ne('大牌',b.top.map(y=>[y.id,y.g,y.v]),tp)}
}
if(bad)process.exit(1);console.log(`统计 ok：${NG} 场 ${NR} 局，每个人的每一项都和另一种算法一致`)
