/* ---------- 这一场之后：排行上谁超过了谁、谁破了自己的纪录 ----------
   只看这一场和它以前的，翻旧账时说的也是当时的事。没有新鲜的就什么都不显示 */
// 总得分的名次往上走了，进了前三，或者一次升两名以上。分成几拨人打的，只在这一拨里比。old 是以前的，add 是新打的这几场（人数一样）
function rkUp(n,old,add){const C=circles(n),ids=[...new Set(add.flatMap(g=>g.seats))],c=C.find(l=>ids.every(x=>l.includes(x)));if(C.length&&!c)return null;
  const Q=Object.create(null),N=Object.create(null);let m=0;for(const x of old)if(!x.task&&x.mode==n&&(!c||x.seats.every(y=>c.includes(y)))){const r=settle(x.final,x.rule);m++;x.seats.forEach((id,i)=>{Q[id]=(Q[id]||0)+r.pt[i];N[id]=(N[id]||0)+1})}if(m<5)return null;
  const Z={...Q};for(const g of add){const r=settle(g.final,g.rule);g.seats.forEach((id,i)=>Z[id]=(Z[id]||0)+r.pt[i])}const u=ids.filter(id=>N[id]>2).map(id=>({id,a:1+Object.keys(Q).filter(x=>r01(Q[x])>r01(Q[id])).length,b:1+Object.keys(Z).filter(x=>x!=id&&r01(Z[x])>=r01(Z[id])).length})) // 只是追平的不算升
   .filter(x=>x.b<x.a&&(x.b<4||x.a-x.b>1)).sort((x,y)=>x.b-y.b)[0];if(!u)return null;
  const o=Object.keys(Q).filter(x=>x!=u.id&&r01(Q[x])>r01(Q[u.id])&&r01(Z[x])<r01(Z[u.id])).sort((x,y)=>Z[y]-Z[x]);return{k:1,id:[u.id],t:u.b==1?'总得分升到第一':`总得分升到第 ${u.b}`,d:`${c?`这 ${c.length} 个人里，`:''}超过了 ${o.slice(0,2).map(nm).join('、')}${o.length>2?`等 ${o.length} 人`:''}`,v:sg(r01(Z[u.id]))}}
const BIGY=new Set(['三色同刻','三杠子','小三元','混老头']);let AFT={};
function aftL(g){if(AFT.g==games&&AFT.p==players&&AFT.k==g.id)return AFT.l;const n=g.mode,D=done(),at=D.indexOf(D.find(x=>x.id==g.id)),old=D.slice(0,Math.max(0,at)),out=[];AFT={g:games,p:players,k:g.id,l:out};if(at<0||g.task)return out;
  const s=settle(g.final,g.rule),P=Object.create(null);
  for(const x of old){if(x.task||x.mode!=n)continue;const r=settle(x.final,x.rule);x.seats.forEach((id,i)=>{const p=P[id]??={n:0,hi:-1e9,w:0,a:0,am:0,f:0};p.n++;p.hi=Math.max(p.hi,x.final[i]);p.w=r.rank[i]==1?p.w+1:0;if(r.rank[i]<n)p.a++;else{p.am=Math.max(p.am,p.a);p.a=0}if(r.rank[i]==1)p.f++})}
  const seat=g.seats.map((id,i)=>({id,i,p:P[id]||{n:0,hi:-1e9,w:0,a:0,am:0,f:0}})),up=rkUp(n,old,[g]);if(up)out.push(up);
  for(const{id,i,p}of seat){if(p.n>4&&g.final[i]>p.hi)out.push({k:4,id:[id],t:'个人最高点数',d:`原来是 ${nf(p.hi)}`,v:nf(g.final[i])});
    if(s.rank[i]==1){if(p.w>1)out.push({k:2,id:[id],t:'连续一位',v:p.w+1,u:'场'});else if(p.n>4&&!p.f)out.push({k:2,id:[id],t:'第一次拿到一位',d:`打到第 ${p.n+1} 场`})}
    // 稳的人场场都在避四，只在刚超过以前最长的一次，或者满 10、15、20 场时说
    if(s.rank[i]<n&&p.a>6){const o=Math.max(p.am,...Object.keys(P).filter(x=>x!=id).map(x=>Math.max(P[x].a,P[x].am))),v=p.a+1,top=p.a==o;if(top||v>9&&v%5==0)out.push({k:5,id:[id],t:n==4?'连续避四':'连续避三',d:top?`以前最长是 ${o} 场`:'',v,u:'场'})}}
  const full=k=>k==50||k>0&&k%100==0,y50=seat.filter(({p})=>full(p.n+1));for(const k of new Set(y50.map(x=>x.p.n+1)))out.push({k:3,id:y50.filter(x=>x.p.n+1==k).map(x=>x.id),t:`打满 ${k} 场`});
  // 头一次有人和出的大役：前面至少五场记过役种才算
  if(g.rounds?.length){const seen=new Set();let k=0;for(const x of old){let y=0;for(const r of x.rounds||[])for(const w of r.w||[])for(const t of w.yaku||[])seen.add(t),y=1;k+=y}
    if(k>4){let b;replay(g).h.forEach(x=>{for(const w of x.wins)for(const t of w.w.yaku||[]){const h=YK.find(y=>y[0]==t)?.[1]||0;if((h>2||BIGY.has(t))&&!seen.has(t)&&(!b||h>b.h))b={t,h,id:g.seats[w.p],k:kn(x.b,n)}}});if(b)out.push({k:0,id:[b.id],y:b.t,t:`和出${b.t}`,d:`${b.k}，以前没有人和出过`})}}
  // 稀罕的在前；连续避四最多留一条，留最长的
  const a=out.filter(x=>x.k==5).sort((x,y)=>y.v-x.v)[0];return AFT.l=out.filter(x=>x.k<5||x==a).sort((x,y)=>x.k-y.k).slice(0,5)}
const aftV=g=>{const l=isGu(g)?[]:aftL(g);return l.length?`<section class="card"><h2>这一场之后</h2><ul class="aft">${l.map(x=>`<li><p><b>${x.id.map(i=>esc(nm(i))).join('、')}</b> <span class="nb">${esc(x.t)}</span>${x.d?`<small>${esc(x.d)}</small>`:''}</p>${x.v==null?'':`<b class="n">${x.v}${x.u?`<small>${x.u}</small>`:''}</b>`}</li>`).join('')}</ul></section>`:''};
// 当天打了两场以上：每个人今天到现在一共多少，桌上最常问的就是这个。任务麻将没有得分，不算进来
const dayV=g=>{if(isGu(g)||g.task)return'';const k=dkey(g.ts),gs=done().filter(x=>!x.task&&dkey(x.ts)==k),P=Object.create(null);if(gs.length<2)return'';for(const x of gs){const r=settle(x.final,x.rule);x.seats.forEach((p,i)=>P[p]=(P[p]||0)+r.pt[i])}
  const l=Object.keys(P).sort((a,b)=>P[b]-P[a]);return`<section class="card"><div class="h"><h2>${k==dkey(Date.now())?'今天':dn(k).split(' ')[0]} ${gs.length} 场</h2><span style="margin-right:-8px"><button class="tx" data-a="shotday" data-v="${k}">当天战绩图</button></span></div><dl class="tdy${l.length==4?' f4':''}">${l.map(p=>`<div><dt>${esc(nm(p))}</dt><dd class="n ${cls(r01(P[p]))}">${sg(r01(P[p]))}</dd></div>`).join('')}</dl></section>`};
// 刚打完的一场先看今天的合计，翻旧账时放在后面
const aftB=(g,mid='')=>{const d=dayV(g);return done().at(-1)?.id==g.id?d+mid+aftV(g):mid+aftV(g)+d};
