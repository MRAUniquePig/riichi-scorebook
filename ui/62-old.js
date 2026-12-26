/* ---------- 以前的战绩：从表格、备忘录里贴进来 ---------- */
const old0=()=>({t:'',d:day(Date.now()-CUT),len:'south',r4:'',r3:''});
// 认一遍。每种人数各挑一套规则：选过就用选的；没选就挑对得上最多的，一样多时挑倒推出来负分最少的，再一样就用现在的规则
const oldPt=(r,u,f)=>!r.p||settle(f.final,u).pt.every((x,i)=>Math.abs(x-r.p[i])<.06); // 点数、得分都写了的，两样都要对得上
let oldC=null;function oldRead(){const o=S.old||old0(),k=JSON.stringify([o,rule(4),rule(3),players.map(p=>p.name)]);if(oldC?.k==k)return oldC;const now=Date.now(),rows=oldRows(o.t,now,players.map(p=>p.name)),R={},dup=new Set;
  for(const n of[4,3]){const l=rows.filter(r=>!r.err&&r.v.length==n),c=[rule(n),...PRE[n]],w=c.map(u=>{const m=oldMarks(l,u);let a=0,b=0;l.forEach((x,i)=>{const f=oldFit(x.v,u);if(f.err)return;if(!m[i]||m[i]=='dup')a+=oldPt(x,u,f)?1:.5;if(m[i]=='dup')a++;if(f.pt&&f.final.some(q=>q<0))b++});return[a,b,m]}),i=o['r'+n]!==''?+o['r'+n]:w.reduce((q,x,j)=>x[0]>w[q][0]||x[0]==w[q][0]&&x[1]<w[q][1]?j:q,0);if(l.length){R[n]={r:c[i],i,c};l.forEach((x,j)=>{const m=w[i][2][j];if(m=='dup')dup.add(x);else if(m)x.err=m})}}
  const gs=[],bad=[];let np=0;for(const r of rows){if(dup.has(r))continue;let u=r.err?0:R[r.v.length].r;if(r.p){const f=oldFit(r.v,u);if(!f.err&&!oldPt(r,u,f)){const q=R[r.v.length].c.find(q=>{const f=oldFit(r.v,q);return!f.err&&oldPt(r,q,f)});if(q)u=q;else np++}}const f=r.err?r:oldFit(r.v,u);if(f.err){bad.push({...r,err:!r.err&&r.v.length==3&&rows.some(x=>x.v?.length==4)?`只有三家，按三麻算，${f.err}`:f.err});continue}const od=f.o||r.v.map((_,i)=>i);gs.push({names:od.map(i=>r.names[i]),v:od.map(i=>r.v[i]),final:f.final,gap:f.gap,pt:f.pt,rule:u,mode:r.v.length,len:r.len||o.len,seat:r.seat&&!f.pt,day:r.day,hm:r.hm,n:r.n,miss:r.miss})}
  // 写了时刻的照写的；只有日期的从下午一点往后排，一晚的牌局留在同一天
  const [y,m,d]=o.d.split('-').map(Number),cnt=Object.create(null),dk=g=>(g.day||[y,m,d]).join();for(const g of gs)if(!g.hm)cnt[dk(g)]=(cnt[dk(g)]||0)+1;const at=Object.create(null);
  gs.forEach((g,i)=>{const[Y,M,D]=g.day||[y,m,d],k=dk(g);let t;if(g.hm)t=+new Date(Y,M-1,D,...g.hm);else{const j=at[k]=(at[k]??-1)+1;t=+new Date(Y,M-1,D,13)+j*Math.min(45,900/cnt[k])*6e4}g.ts=Math.min(t,now-(gs.length-i)*1e3)});
  const nm2=[...new Set(gs.flatMap(g=>g.names.map(nameIn)))],nw=nm2.filter(x=>!players.some(p=>p.name==x));
  return oldC={k,rows,gs,bad,R,nw,nd:gs.some(g=>!g.day),nl:rows.some(r=>!r.err&&!r.len),dup:dup.size,np}}
function oldP(){const o=S.old||old0();if(!o.t.trim())return`<div class="olx"><p>一行一场。认得下面这些写法，点数、得分都行：</p><pre>日期   小林   阿哲   老周   Mia
12/1  45000  30000  15000  10000
12/1  28000  41000   9000  22000</pre><pre>12月1日 小林+35 阿哲+10 老周-15 Mia-30</pre></div>`;
  const{gs,bad,R,nw,nd,nl,dup,np}=oldRead(),li=g=>{const s=settle(g.final,g.rule);return`<li><small>${dn(dkey(g.ts)).split(' ')[0].replace('年','年<br>')}</small><span>${s.order.map(i=>`<i><em>${esc(nameIn(g.names[i]))}</em><b class="n ${cls(s.pt[i])}">${sg(s.pt[i])}</b><small class="n">${nf(g.final[i])}</small></i>`).join('')}</span></li>`},cut=gs.length>6?4:6,tie=gs.filter(g=>!g.pt&&!g.seat&&g.rule.tie=='seat'&&new Set(g.final).size<g.mode).length,n4=gs.filter(g=>g.mode==4).length,ks=[...new Set(gs.map(g=>dkey(g.ts)))].sort(),pt=gs.some(g=>g.pt),sum=gs.filter(g=>g.gap).length;
  if(!gs.length&&!bad.length)return'<p>还没认出对局。每行写一场，要有名字和数字。</p>';
  const all=!gs.length&&[4,3].filter(n=>R[n]).map(n=>`${n==4?'四麻':'三麻'}现在是每人 ${nf(rule(n).start)} 点`).join('，');
  return`${gs.length?`<p class="olh"><b>认出 ${gs.length} 场</b><span>${[n4&&n4<gs.length?`四麻 ${n4}，三麻 ${gs.length-n4}`:n4?'四麻':'三麻',ks.length>1?`${dn(ks[0]).split(' ')[0]}到${dn(ks.at(-1)).split(' ')[0]}`:dn(ks[0])].join('，')}</span></p>`:''}
  ${bad.length?`<div class="olb"><p><b>${bad.length} 行没认出来，不会存</b></p><ul>${bad.slice(0,5).map(r=>`<li><span>第 ${r.n} 行　${esc(r.s.replace(/\s+/g,' ').slice(0,40))}</span><em>${esc(r.err)}</em></li>`).join('')}</ul>${bad.length>5?`<p class="dim sm">还有 ${bad.length-5} 行。</p>`:''}${all?`<p class="dim sm">${all}。规则不一样的话，先去<a class="ln" href="#rules">设置</a>里改，再回来贴。</p>`:''}</div>`:''}
  ${gs.length?`<ul class="oll">${gs.slice(0,cut).map(li).join('')}</ul>${gs.length>cut?`<details class="olm"><summary>看另外 ${gs.length-cut} 场</summary><ul class="oll">${gs.slice(cut,304).map(li).join('')}</ul>${gs.length>304?`<p class="dim sm">只列出前 300 场。</p>`:''}</details>`:''}
  ${nw.length?`<p class="olw">${players.length?'名单里没有、会新加的人：':'会加进名单的人：'}<b>${nw.map(esc).join('、')}</b>${players.length?'。名字写法要和名单里一样，才算同一个人。':''}</p>`:''}
  ${(l=>l.length?`<p class="dim sm">${l.join('')}</p>`:'')([sum&&`有 ${sum} 场的合计少几千点，当作剩下的供托，加给了一位。`,gs.some(g=>g.miss)&&`有 ${gs.filter(g=>g.miss).length} 场空着一家，按三麻算。正好 0 分的请写上 0。`,dup&&`有 ${dup} 行和旁边那行是同一场，没有重复算。`,tie&&`有 ${tie} 场有人同分，先后按写名字的顺序排。`,np&&`有 ${np} 场写的得分和这几套规则都对不上，按点数重新算了。`].filter(Boolean))}
  <div class="olf">${[4,3].filter(n=>gs.some(g=>g.mode==n)).map(n=>`<label class="f">${n==4?'四麻':'三麻'}规则<select data-c="oldr" data-i="${n}">${opts(R[n].c.map((r,i)=>[i,i?r.name:'现在的规则']).filter(([i])=>!i||!same(R[n].c[i],R[n].c[0])),R[n].i)}</select></label>`).join('')}${nd?`<label class="f">没写日期的算在<input type="date" data-c="oldd" max="${day(Date.now())}" value="${esc(o.d)}"></label>`:''}${nl?`<label class="f">局数<select data-c="oldl">${opts([['south','半庄'],['east','东风']],o.len)}</select></label>`:''}</div>
  ${pt?'<p class="dim sm">写的是得分，点数按上面选的规则倒推。规则选错了，得分不变，点数会差。</p>':''}<button class="go" data-a="oldgo" style="width:100%;min-height:52px">存进 ${gs.length} 场</button>`:''}`}
const oldOut=()=>{const e=$('#oldp');if(e)e.innerHTML=oldP()};
const vOld=()=>[`<p class="crumb"><a href="#rules-b">备份</a></p><div class="hd"><div><h2>以前的战绩</h2><p>记在表格、备忘录、聊天记录里的，一次贴进来</p></div></div>`,
  `<section class="card one"><label class="f">把内容贴在这里<textarea id="oldt" data-c="old" rows="7" spellcheck="false" autocapitalize="off">${esc((S.old||old0()).t)}</textarea></label><div id="oldp" aria-live="polite">${oldP()}</div></section>`];
let oldU=null; // 刚贴进来的这一批，可以整批撤销
async function oldPut(){const{gs}=oldRead();if(!gs.length)return;const m=[...new Set(gs.flatMap(g=>g.names.map(nameIn)))].map((name,i)=>({id:uid()+'p'+i,name,ts:Date.now()+i})),b=uid(),had=new Set(players.map(p=>p.id));
    const l=gs.map((g,i)=>({id:b+'g'+i,mode:g.mode,len:g.len,rule:g.rule,seats:g.names.map(x=>m.find(p=>p.name==nameIn(x)).id),rounds:[],final:g.final,ts:g.ts,status:'done',note:'',...(g.seat?{}:{ns:true}),...(g.hm?{}:{nt:true})}));
    if(!await restore(JSON.stringify({players:m,games:l})))return;const c=l.filter(g=>games.some(q=>q.id==g.id));if(!c.length)return toast('这些场次本来就有了');
    oldU={g:c.map(g=>g.id),p:players.filter(p=>!had.has(p.id)).map(p=>p.id)};S.old=null;toast(`存进了 ${c.length} 场${c.length<l.length?`，另外 ${l.length-c.length} 场本来就有`:''}`,['unold','撤销',''],20000);
    // 旧账多半是几个月前的：跳到刚存的那一天，不然停在最上面还是最近几天，以为没存上
    const k=dkey(Math.max(...c.map(g=>g.ts))),i=byDay(done()).reverse().findIndex(x=>x[0]==k);S.fp='';S.mo=i<S.more?'':k.slice(0,7);location.hash='log';
    setTimeout(()=>{const e=i&&$(`#glist [data-d="${k}"]`);if(!e)return;e.scrollIntoView({block:'center',behavior:noMove()?'auto':'smooth'});e.classList.add('hit')},420)}
let oldB=0; // 正在存。联网时要等一会儿，连点两下不能存两份
const OA={oldgo:async()=>{if(oldB)return;const b=$('[data-a=oldgo]');oldB=1;if(b)b.disabled=true;try{await oldPut()}finally{oldB=0;if(b)b.disabled=false}},
  unold:async()=>{const u=oldU;if(!u)return;oldU=null;const run=async()=>{for(const id of u.g)if(games.some(g=>g.id==id)){await db.doc('games/'+id).delete();games=games.filter(g=>g.id!=id)}for(const id of u.p)if(!games.some(g=>g.seats.includes(id))&&players.some(p=>p.id==id)){await db.doc('players/'+id).delete();players=players.filter(p=>p.id!=id)}};
    try{await(db.hold?db.hold(run):run());toast('已撤销，刚才贴的都去掉了')}catch(e){toast(`没有撤销完。${why(e)}`)}}};
