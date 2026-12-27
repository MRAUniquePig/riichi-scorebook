// 核对战绩统计（core.js 的 stats、bests）：随机打很多场，用另一种写法从头数一遍。node test/stat.js 种子
const fs=require('fs');const c=fs.readFileSync(__dirname+'/../dist/index.html','utf8').match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const {stats,bests,settle,defRule,PRE,okRound}=new Function(c+';return{stats,bests,settle,defRule,PRE,okRound}')();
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
if(bad)process.exit(1);console.log(`统计 ok：${NG} 场 ${NR} 局，每个人的每一项都和另一种算法一致`)
