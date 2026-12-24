// 核对图鉴例牌：张数、每种不超过四张、能和牌，并用独立写的判役程序确认“只有”该有的役。node test/yaku.js -v 会逐条列出
const fs=require('fs'),h=fs.readFileSync(__dirname+'/../dist/index.html','utf8'),core=h.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const {YK}=new Function(core+';return{YK}')(),EXH=new Function('return '+h.match(/const EXH=(\{[\s\S]*?\});\n/)[1])(),V=process.argv.includes('-v');
const parse=t=>{const o=[];let b=[];for(const c of t.replace(/[*_]/g,''))if(/\d/.test(c))b.push(c);else if(/[mps]/.test(c)){if(!b.length)throw t;o.push(...b.map(d=>d+c));b=[]}else if('ESWNPFC'.includes(c))o.push(c);else throw t+' 里有不认识的 '+c;if(b.length)throw t;return o};
const YAO=[...'mps'].flatMap(s=>['1'+s,'9'+s]).concat([...'ESWNPFC']),z=t=>t.length==1,yao=t=>YAO.includes(t),nx=(t,i)=>+t[0]+i+t[1];
// 把门内的牌拆成面子加雀头的所有拆法
function split(l,out=[],got=[],pair=null){if(!l.length){if(pair)out.push({sets:got,pair});return out}const t=l[0],drop=(a,...x)=>{a=[...a];for(const q of x){const i=a.indexOf(q);if(i<0)return null;a.splice(i,1)}return a};let r;
 if(!pair&&(r=drop(l,t,t)))split(r,out,got,t);if(r=drop(l,t,t,t))split(r,out,[...got,{k:'k',t,ts:[t,t,t]}],pair);
 if(!z(t)&&+t[0]<8&&(r=drop(l,t,nx(t,1),nx(t,2))))split(r,out,[...got,{k:'s',t,ts:[t,nx(t,1),nx(t,2)]}],pair);return out}
const ord=a=>[...a].sort((x,y)=>(z(x)-z(y))||(z(x)?'ESWNPFC'.indexOf(x)-'ESWNPFC'.indexOf(y):x[1]<y[1]?-1:x[1]>y[1]?1:x[0]-y[0]));
function judge(hand,melds,w,name,tsumo){ // 返回番数最高的解释
 const all=[...hand,w,...melds.flatMap(m=>m.ts)],open=melds.some(m=>!m.an),fl=[],ym=[],best=[];
 if(['立直','一发'].includes(name))fl.push('立直');if(name=='一发')fl.push('一发');if(['两立直','岭上开花','抢杠','海底摸月','河底捞鱼'].includes(name))fl.push(name);
 if(['天和','地和'].includes(name))ym.push(name);
 const suits=new Set(all.filter(t=>!z(t)).map(t=>t[1])),hz=all.some(z),conc=ord([...hand,w]);
 const every=(y,yk)=>{if(all.every(z))yk.push('字一色');else if(all.every(t=>!z(t)&&yao(t)))yk.push('清老头');if(all.every(t=>['2s','3s','4s','6s','8s','F'].includes(t)))yk.push('绿一色');
  if(all.every(t=>!yao(t)))y.push('断幺九');if(all.every(yao)&&hz&&suits.size)y.push('混老头');if(suits.size==1)y.push(hz?'混一色':'清一色');if(tsumo&&!open)y.push('门前清自摸和')};
 if(!melds.length&&new Set(conc).size==13&&conc.every(yao))return[new Set(hand).size==13?'国士无双十三面':'国士无双'];
 if(!melds.length&&new Set(conc).size==7&&conc.every(t=>conc.filter(q=>q==t).length==2)){const y=[...fl,'七对子'],k=[...ym];every(y,k);best.push(k.length?k:y)}
 for(const d of split(conc)){const S=[...d.sets.map(s=>({...s,c:1})),...melds.map(m=>({...m,c:m.an}))];if(S.length!=4)continue;
  // 和牌张可能属于不同的面子，逐个试
  const at=[...d.sets.map((s,i)=>s.ts.includes(w)?i:-1).filter(i=>i>=0),...(d.pair==w?[-1]:[])];
  for(const a of at){const y=[...fl],k=[...ym],s=S.filter(x=>x.k=='s'),t=S.filter(x=>x.k!='s'),an=t.filter(x=>x.c&&!(S.indexOf(x)==a&&!tsumo)).length,T=t.map(x=>x.t),win=S[a];
   const wn=T.filter(x=>'ESWN'.includes(x)),dr=T.filter(x=>'PFC'.includes(x));every(y,k);
   if(an==4)k.push(a==-1?'四暗刻单骑':'四暗刻');if(dr.length==3)k.push('大三元');if(wn.length==4)k.push('大四喜');if(wn.length==3&&'ESWN'.includes(d.pair))k.push('小四喜');if(t.filter(x=>x.k=='g').length==4)k.push('四杠子');
   if(!melds.length&&suits.size==1&&!hz){const c=n=>conc.filter(q=>+q[0]==n).length;if([1,2,3,4,5,6,7,8,9].every(n=>c(n)>=(n==1||n==9?3:1))){const i=conc.indexOf(w);k.push(conc.filter((_,j)=>j!=i).map(t=>t[0]).join('')=='1112345678999'?'纯正九莲宝灯':'九莲宝灯')}}
   if(k.length){best.push(k);continue}
   if(T.includes('E'))y.push('场风');if(T.includes('S'))y.push('自风');if(T.includes('P'))y.push('白');if(T.includes('F'))y.push('发');if(T.includes('C'))y.push('中');if(dr.length==2&&'PFC'.includes(d.pair))y.push('小三元');
   if(!open&&s.length==4&&!'ESPFC'.includes(d.pair)&&win&&(win.ts[0]==w&&win.ts[2][0]!='9'||win.ts[2]==w&&win.ts[0][0]!='1'))y.push('平和');
   if(!open){const n=s.map(x=>x.t).sort(),p=[];for(let i=0;i<n.length;i++)if(n[i]==n[i+1]){p.push(n[i]);i++}if(p.length)y.push(p.length==2?'二杯口':'一杯口')}
   const three=(l,f)=>l.some(x=>!z(x)&&[...'mps'].every(q=>l.includes(x[0]+q)));if(three(s.map(x=>x.t)))y.push('三色同顺');if(three(T))y.push('三色同刻');
   if([...'mps'].some(q=>['1','4','7'].every(n=>s.some(x=>x.t==n+q))))y.push('一气通贯');
   if(t.length==4)y.push('对对和');if(an==3)y.push('三暗刻');if(t.filter(x=>x.k=='g').length==3)y.push('三杠子');
   if(s.length&&[...S.map(x=>x.ts),[d.pair]].every(x=>x.some(yao)))y.push(hz?'混全带幺九':'纯全带幺九');best.push(y)}}
 const han=l=>l.reduce((a,n)=>a+YK.find(y=>y[0]==n)[open?2:1],0);return best.sort((a,b)=>han(b)-han(a))[0]}
const bad=[],names=YK.map(y=>y[0]);if(names.join()!=Object.keys(EXH).join())bad.push('例牌和役种表的名单或顺序对不上：'+names.filter(n=>!EXH[n])+' / '+Object.keys(EXH).filter(n=>!names.includes(n)));
for(const[n,[hd,md,w,cap,cond,also='']]of Object.entries(EXH)){const err=x=>bad.push(n+'：'+x);try{
 const hand=parse(hd),W=parse(w),melds=md.split(' ').filter(Boolean).map(m=>{const ts=parse(m),an=m[0]=='_',st=(m.match(/\*/g)||[]).length;if(st!=(an?0:1))err(m+' 应该'+(an?'没有':'正好有一张')+'横放的牌');
  const same=ts.every(t=>t==ts[0]),so=ord(ts),seq=!same&&ts.length==3&&!z(ts[0])&&so[1]==nx(so[0],1)&&so[2]==nx(so[0],2);if(!seq&&!(same&&(ts.length==3||ts.length==4)))err(m+' 不是合法的副露');if(seq&&m[1]!='*')err(m+' 吃来的牌要放最左');if(an&&ts.length!=4)err(m+' 暗杠要四张');
  return{k:seq?'s':ts.length==4?'g':'k',t:so[0],ts:so,an}});
 const kan=melds.filter(m=>m.k=='g').length,all=[...hand,...W,...melds.flatMap(m=>m.ts)];if(W.length!=1)err('和牌张要正好一张');if(all.length!=14+kan)err(`${all.length} 张，应该是 ${14+kan} 张`);
 for(const t of new Set(all)){const c=all.filter(x=>x==t).length;if(c>4)err(t+' 有 '+c+' 张')}if(ord(hand).join()!=hand.join())err('手牌没有理好：'+hand);
 const y=YK.find(y=>y[0]==n);if(melds.some(m=>!m.an)&&!y[2])err('门清限定的役却有副露');const tsumo=['自摸','岭上牌','配牌','第一摸'].includes(cap)||n=='海底摸月';
 const got=judge(hand,melds,W[0],n,tsumo);if(!got){err('不能和牌');continue}const want=[n,...also.split(' ').filter(Boolean)].sort().join('、');if([...got].sort().join('、')!=want)err(`判出的役是 ${got.join('、')}，应该只有 ${want}`);
 if(n=='抢杠'&&all.filter(t=>t==W[0]).length!=1)err('被抢的那张别人有四张，自己手里不能有');if(!cond||!cap)err('缺说明');
 if(V)console.log(n.padEnd(7,'　'),String(all.length).padStart(2)+'张',hd,md&&'｜'+md,'＋'+w,'→',got.join('、'))}catch(e){err(e)}}
// 互斥表：随机摆出大量和牌，能同时成立的两个役不能写成互斥；普通手役里从没同时出现过的，也要在表里
const {EX,clash}=new Function(core+';return{EX,clash}')(),ek=(a,b)=>[a,b].sort().join('×'),exs=new Set(EX.map(e=>ek(...e))),seen=new Set();let seed=7;const R=n=>(seed=(seed*48271)%2147483647)%n;let made=0;
const ts=[...'mps'].flatMap(s=>[...'123456789'].map(n=>n+s)).concat([...'ESWNPFC']);
for(let q=0;q<160000;q++){const pool=[ts,ts.filter(t=>!yao(t)),YAO,ts.filter(t=>z(t)||t[1]=='m'),ts.filter(t=>t[1]=='m'),ts.filter(t=>!z(t)&&'123789'.includes(t[0])),[...'PFC','1m','2m','3m','7p','8p','9p']][R(7)],cnt={},sets=[],bias=R(5);let ok=true,last=null;const use=(t,k)=>{cnt[t]=(cnt[t]||0)+k;if(cnt[t]>4)ok=false};
 if(R(12)==0){const p=new Set();while(p.size<7&&pool.length>6)p.add(pool[R(pool.length)]);if(p.size<7)continue;const l=[...p].flatMap(t=>[t,t]),w=l.pop(),y=judge(l,[],w,'x',R(2)==1);if(y&&!isY(y)){made++;pairs(y)}continue}
 for(let i=0;i<4;i++){let t=pool[R(pool.length)];if(last&&R(5)<bias){t=last;if(!z(t)&&R(2))t=t[0]+'mps'[R(3)];else if(!z(t)&&R(2))t=(+t[0]+2)%9+1+t[1]}const sq=!z(t)&&+t[0]<8&&R(5)!=bias;const l=sq?[t,nx(t,1),nx(t,2)]:[t,t,t];l.forEach(x=>use(x,1));last=t;const m=R(4);sets.push({k:sq?'s':'k',t,ts:l,m})}
 const pr=pool[R(pool.length)];use(pr,2);if(!ok)continue;const melds=[],hd=[pr,pr];for(const s of sets){if(s.m==0||(s.k=='k'&&s.m==1&&!cnt4(cnt,s.t))){const g=s.k=='k'&&s.m==1;if(g){cnt[s.t]++;melds.push({k:'g',t:s.t,ts:[s.t,s.t,s.t,s.t],an:R(2)==1})}else melds.push({k:s.k,t:s.t,ts:s.ts,an:false})}else hd.push(...s.ts)}
 const w=hd.splice(R(hd.length),1)[0],y=judge(hd,melds,w,'x',R(2)==1);if(y&&!isY(y)){made++;pairs(y)}}
function cnt4(c,t){return c[t]>3}function isY(l){return l.some(n=>YK.find(y=>y[0]==n)[1]>12)}function pairs(l){for(const a of l)for(const b of l)if(a<b)seen.add(ek(a,b))}
for(const p of exs)if(seen.has(p))bad.push('互斥写错了，其实能同时成立：'+p);
const reg=YK.filter(y=>y[1]<13&&!['立直','两立直','一发','岭上开花','抢杠','海底摸月','河底捞鱼'].includes(y[0])).map(y=>y[0]);for(const a of reg)for(const b of reg)if(a<b&&!seen.has(ek(a,b))&&!exs.has(ek(a,b)))bad.push('没见过同时成立，也没写互斥：'+ek(a,b));
// 役满之间能叠加的就这些，别的都要互斥。天和、地和、四杠子随机很难碰到，名单另用穷举程序核对过
const YS=new Set('字一色×小四喜 字一色×大四喜 字一色×大三元 四杠子×字一色 四杠子×大三元 四杠子×小四喜 四杠子×大四喜 四杠子×清老头 四杠子×绿一色 四杠子×四暗刻 四杠子×四暗刻单骑'.split(' ').concat(['四暗刻','四暗刻单骑','天和','地和'].flatMap(a=>'字一色 大三元 小四喜 大四喜 清老头 绿一色'.split(' ').map(b=>a+'×'+b)),['天和','地和'].flatMap(a=>'国士无双 国士无双十三面 四暗刻 四暗刻单骑 九莲宝灯 纯正九莲宝灯'.split(' ').map(b=>a+'×'+b))).map(k=>ek(...k.split('×')))),ym=YK.filter(y=>y[1]>12).map(y=>y[0]);
for(const a of ym)for(const b of ym)if(a<b&&YS.has(ek(a,b))==exs.has(ek(a,b)))bad.push('役满互斥不对：'+ek(a,b));
if(clash('岭上开花','七对子',3)||clash('岭上开花','平和',3)||!clash('岭上开花','七对子',4)||!clash('岭上开花','一发',3)||!clash('抢杠','二杯口',4))bad.push('三麻拔北的岭上开花、抢杠的互斥不对');
if(V)console.log(`随机和牌 ${made} 副，见过 ${seen.size} 种组合`);if(made<4e4)bad.push('随机和牌太少');
if(bad.length){console.error(bad.join('\n'));process.exit(1)}console.log(`例牌 ok：${names.length} 个役，张数、牌形和役都对`);
