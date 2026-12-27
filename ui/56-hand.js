/* ---------- 按牌算番：不认识役种也不要紧，把和的那手牌点出来，役、符、点数自动算 ---------- */
// bp 是正在摆的这一手：h 门内的牌，按点的先后，凑满时最后一张就是和的那张；m 吃碰杠；md 点下去算什么；ex 牌面上看不出的役；w 是面板上那一家，从“番符”页打开时没有
let bp=null;
const tN=t=>t<27?'一二三四五六七八九'[t%9]+'万筒索'[Math.floor(t/9)]:['东','南','西','北','白','发','中'][t-27],BM=[['h','手里'],['s','吃'],['k','碰'],['g','明杠'],['a','暗杠']];
const bpN=()=>bp.h.length+bp.m.length*3,bpC=()=>{const c=Array(34).fill(0);for(const t of bp.h)c[t]++;for(const x of bp.m)if(x.k=='s')for(const i of[0,1,2])c[x.t+i]++;else c[x.t]+=x.k=='k'?3:4;return c},
  bpR=()=>!!bp.w&&S.ri.includes(bp.w.p),bpE=()=>[...(bpR()&&!bp.ex.includes('两立直')?['立直']:[]),...bp.ex],
  bpO=()=>({h:bp.h,m:bp.m,ts:bp.ts,rw:bp.rw,sw:bp.sw,ex:bpE(),dora:bp.dora,n:bp.n});
// 按现在的点法，点这张牌以后是什么样；点不了就是 null。吃碰杠先看牌够不够，不够就把已经点在手里的那几张挪出来
function bpAdd(t,k=bp.md){const c=bpC(),N=bpN();if(k=='h')return N<14&&c[t]<4?{h:[...bp.h,t],m:bp.m}:null;
  const need=k=='s'?t<27&&t%9<7?[t,t+1,t+2]:null:Array(k=='k'?3:4).fill(t);if(!need||bp.m.length>3||bpR()&&k!='a')return null;
  const h=[...bp.h],mv=N+3>14;if(k=='s'){for(const x of need){if(mv||c[x]>3){const i=h.lastIndexOf(x);if(i<0)return null;h.splice(i,1)}}}
  else{const q=bp.h.filter(x=>x==t).length;if(mv||c[t]+need.length>4){if(!q||c[t]>q||mv&&q<3)return null;for(let i=0;i<Math.min(q,need.length);i++)h.splice(h.lastIndexOf(t),1)}}
  return h.length+bp.m.length*3+3>14?null:{h,m:[...bp.m,{k,t}]}}
// 一组吃碰杠：横放的那张画在左边或中间，暗杠扣两张
const mldL=({k,t})=>{const c=TN[t];return k=='a'?[['#',0],[c,0],[c,0],['#',0]]:k=='s'?[1,0,0].map((s,j)=>[TN[t+j],s]):k=='k'?[[c,0],[c,1],[c,0]]:[[c,0],[c,1],[c,0],[c,0]]},mldT=m=>mldL(m).map(xT).join('');
// 记下的那手牌摆成一排：手里的、和的那张、吃碰杠
function tlV(s,x=''){const q=tlP(s);if(!q)return'';const u=q.h.length+1+q.m.reduce((a,m)=>a+(m.k=='a'?4:m.k=='g'?4.34:3.34),0),l=[...q.h].sort((a,b)=>a-b);return`<div class="xh tlv ${x}" style="--u:${u.toFixed(2)};--g:${Math.ceil(u)+8+q.m.length*6}" role="img" aria-label="手牌 ${l.map(tN).join('')}，和${tN(q.w)}${q.m.map(m=>`，${{s:'吃',k:'碰',g:'明杠',a:'暗杠'}[m.k]}${tN(m.t)}`).join('')}">${q.h.length?`<span>${l.map(t=>T(TN[t])).join('')}</span>`:''}<span>${T(TN[q.w])}</span>${q.m.map(m=>`<span>${mldT(m)}</span>`).join('')}</div>`}
const bpT=(t,v,l,x='')=>`<button data-a="bp" data-v="${v}" aria-label="${l}" ${x}>${T(TN[t])}</button>`;
function bpDraw(){
  if(bp.w&&(!lg()||!S.hand||curW()!==bp.w))return $('#dlg').close(); // 开着的时候，这一桌在别处被作废或者结算了
  const d=$('#dlg'),a=document.activeElement,at=d.contains(a)&&a.dataset.a=='bp'?a.dataset.v:'',{w,ts,h,m,n,md,ex}=bp,N=bpN(),full=N==14,last=h.length-1,rl=w?lg().rule:rule(n),ri=bpR(),open=m.some(x=>x.k!='a');
  const wait=N==13?waitH(bpO()):[],r=bp.r=full?handY({...bpO(),h:h.slice(0,-1),w:h[last]},rl):null,ok=r&&!r.no,so=h.map((_,i)=>i).filter(i=>!full||i<last).sort((i,j)=>h[i]-h[j]);
  const meld=({k,t},i)=>`<button data-a="bp" data-v="m,${i}" aria-label="${{s:'吃',k:'碰',g:'明杠',a:'暗杠'}[k]}${tN(t)}，点一下拿掉"><span class="xh s">${mldT({k,t})}</span></button>`;
  const kan=m.some(x=>x.k=='g'||x.k=='a'),xs=[...(open?[]:ri?['两立直','一发']:['立直','两立直','一发']),...(ts?[...(kan||n==3?['岭上开花']:[]),'海底摸月',...(m.length||ri?[]:[bp.sw?'地和':'天和'])]:['抢杠','河底捞鱼'])],rz=ri||ex.some(x=>/立直/.test(x));
  const say=ok?'':full?r?`凑成了，但是没有役，不能和。${open||rz?'':'立直了的话，点上面的“立直”。'}`:'这样凑不成四组加一对。看看是不是点错了一张，或者漏标了杠':N==13?wait.length?`听${wait.map(tN).join('、')}。再点和的那张`:'这 13 张还没听牌，看看是不是点错了一张':N?`还差 ${14-N} 张，最后点和的那张`:'把和的那手牌点出来，最后点和的那张';
  d.setAttribute('aria-label','按牌算番');
  d.innerHTML=`<div class="fcd bpd ${w?m.length?'bpi bpj':'bpi':''}"><div class="h"><h2>算番</h2>${w?`<span class="dim sm">${esc(nm(lg().seats[w.p]))} ${ts?'自摸':'荣和'}，${WIND[bp.rw]}场${WIND[bp.sw]}家${ri?'，已立直':''}</span>`:`<div class="row bpw">${chip('bp','ts,0','荣和',!ts)}${chip('bp','ts,1','自摸',ts)}<button data-a="bp" data-v="rw,0" aria-label="场风，现在是${WIND[bp.rw]}，点一下换">${WIND[bp.rw]}场</button><button data-a="bp" data-v="sw,0" aria-label="自风，现在是${WIND[bp.sw]}，点一下换">${WIND[bp.sw]}家</button></div>`}</div>
  <div class="bps ${full?'fl':''}" role="group" aria-label="${full?'点真正和的那张，把它换到最右边':'已经点的牌，点一下拿掉'}">${so.map(i=>bpT(h[i],'r,'+i,tN(h[i])+(full?'，改成和的这张':'，拿掉'))).join('')}${full?`<span class="bpl">${bpT(h[last],'b,0',tN(h[last])+'，和的那张，点一下拿掉')}<small>和</small></span>`:Array.from({length:14-N},()=>'<i class="bpe"></i>').join('')}${N?`<small class="bph">${full?'和的不是右边这张？点一下真正和的那张':'点错了，点一下那张就拿掉'}</small>`:''}</div>
  ${m.length?`<div class="bpm" role="group" aria-label="吃碰杠">${m.map(meld).join('')}</div>`:''}
  <div class="seg bpt" role="group" aria-label="点下去的牌算">${BM.filter(([k])=>!(n==3&&k=='s')).map(([k,t])=>chip('bp','k,'+k,t,md==k,k!='h'&&(m.length>3||ri&&k!='a')?'disabled':'')).join('')}</div>
  <div class="bpk ${wait.length&&md=='h'?'wt':''}">${TN.map((c,t)=>n==3&&t>0&&t<8?'<i></i>':bpT(t,'a,'+t,(md=='h'?'':BM.find(x=>x[0]==md)[1])+tN(t)+(md=='s'&&t<27&&t%9<7?'到'+tN(t+2):'')+(wait.includes(t)?'，听这张':''),`class="${wait.includes(t)?'ok':''}" ${bpAdd(t)?'':'disabled'}`)).join('')}<button class="bk1" data-a="bp" data-v="b,0" aria-label="退一张" ${N?'':'disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h11v14H9l-6-7zM12 9.5l5 5m0-5-5 5"/></svg></button></div>
  <div class="wrap bpx">${xs.map(y=>chip('bp','x,'+y,y,ex.includes(y),y=='一发'&&!rz?'disabled':'')).join('')}</div>
  <div class="row dora bpr"><span class="aka">${T('0m')}<span>宝牌${n==3?'<small>和拔北</small>':''}</span></span><button data-a="bp" data-v="d,-1" aria-label="减一张宝牌" ${bp.dora?'':'disabled'}>−</button><b class="n">${bp.dora}</b><button data-a="bp" data-v="d,1" aria-label="加一张宝牌">+</button></div>
  <div class="fcf"><p aria-live="polite">${ok?`<small><b>${esc([...r.yaku,...(r.dora?['宝牌\u00a0'+r.dora]:[])].join('、'))}</b>${r.han<5&&r.fl?`${r.fl.map(([t,x])=>`${t}\u00a0${x}`).join('，')}`:''}</small><span><b class="n">${payTxt({...r,p:w?w.p:bp.sw},ts?'tsumo':'ron',w?bp.D:0,n,rl).replace('每家 ','').replace(' / ','/')}</b><em>${hlx(r,rl)}</em></span>`:`<small>${say}</small>`}</p><div class="row">${w?`<button class="go" data-a="bpg" ${ok?'':'disabled'}>${ok?`用 ${hlx(r,rl)}`:'用这个'}</button>`:''}<button data-a="bp" data-v="z,0" ${N?'':'disabled'}>清空</button><button data-a="dx">${w?'取消':'关闭'}</button></div></div></div>`;
  if(at)(d.querySelector(`[data-v="${at}"]:not(:disabled)`)||d.querySelector('.bpk button:not(:disabled)'))?.focus()}
const BA={
  bpo:v=>{const w=v?null:curW(),g=w&&lg();if(!v&&!w)return;const n=g?g.mode:mode(),st=g&&replay(cut(g,S.hand.at)).st,D=st?st.k%n:0,ts=w?S.hand.type=='tsumo':!!bp&&!bp.w&&bp.ts;
    // 算过的从记下的牌重新摆；摆到一半关掉的接着摆。面板上已经选了的立直、一发、海底、宝牌，以面板上的为准
    const q=w?.tl&&tlP(w.tl);if(q||!bp||bp.w!==w||bp.ts!=ts||bp.n!=n)bp={w,ts,n,h:q?[...q.h,q.w]:[],m:q?q.m:[],md:'h',ex:[],dora:q&&w.dora||0,rw:0,sw:0};if(w?.yaku?.length){bp.ex=w.yaku.filter(y=>SITY.includes(y));bp.dora=w.dora||0}if(g){bp.D=D;bp.rw=Math.floor(st.k/n)%4;bp.sw=(w.p-D+n)%n}if(bpR()){bp.m=bp.m.filter(x=>x.k=='a');bp.ex=bp.ex.filter(x=>x!='立直')}else if(!bp.ex.some(y=>/立直/.test(y)))bp.ex=bp.ex.filter(y=>y!='一发');bp.ex=bp.ex.map(y=>/^[天地]和$/.test(y)?bp.sw?'地和':'天和':y);
    bpDraw();const d=$('#dlg');if(!d.open)d.showModal();hSync()},
  bp:v=>{const[a,x]=v.split(','),{h}=bp,full=bpN()==14;if(a=='a'){const q=bpAdd(+x);if(!q)return;Object.assign(bp,q);bp.md='h';if(bp.m.some(y=>y.k!='a'))bp.ex=bp.ex.filter(y=>!/立直|一发|^[天地]和$/.test(y));if(bp.m.length)bp.ex=bp.ex.filter(y=>!/^[天地]和$/.test(y))}
    else if(a=='r')bp.h=full?[...h.filter((_,i)=>i!=x),h[x]]:h.filter((_,i)=>i!=x);
    else if(a=='b'){if(h.length)bp.h=h.slice(0,-1);else bp.m=bp.m.slice(0,-1)}
    else if(a=='m'){bp.m=bp.m.filter((_,i)=>i!=x);if(!bp.m.some(y=>y.k=='g'||y.k=='a')&&bp.n!=3)bp.ex=bp.ex.filter(y=>y!='岭上开花')}
    else if(a=='k')bp.md=x;else if(a=='z'){bp.h=[];bp.m=[];bp.ex=[];bp.dora=0;bp.md='h'}else if(a=='d')bp.dora=Math.max(0,Math.min(20,bp.dora+ +x));
    else if(a=='x'){const ym=/^[天地]和$/;bp.ex=bp.ex.includes(x)?bp.ex.filter(y=>y!=x):[...bp.ex.filter(y=>!clash(x,y,bp.n)&&!ym.test(x)&&!ym.test(y)),x];if(!bpR()&&!bp.ex.some(y=>/立直/.test(y)))bp.ex=bp.ex.filter(y=>y!='一发')}
    else if(a=='ts'){bp.ts=!!+x;bp.ex=bp.ex.filter(y=>/立直|一发/.test(y))}else bp[a]=(bp[a]+1)%(a=='sw'?bp.n:4);bpDraw()},
  bpg:()=>{const{w,r,h}=bp;if(!S.hand||curW()!==w||!r||r.no)return $('#dlg').close();if(r.yaku.some(y=>/立直/.test(y))&&!S.ri.includes(w.p)){if(poor(w.p))return;mark(w.p,true)}$('#dlg').close();
    Object.assign(w,{yaku:r.yaku,open:r.open,dora:r.dora,han:r.han,fu:r.fu,fs:true,fq:true,tl:tlS({h:h.slice(0,-1),w:h.at(-1),m:bp.m})});delete w.tk;S.hand.yk=S.hand.ym=false;if(w.han<5&&!cmf(S.hand).includes(w.fu))S.hand.mf=true}};
// 弹窗里是哪一种内容，写在弹窗自己身上给样式用（旧浏览器不认 :has）
new MutationObserver(()=>{const d=$('#dlg');d.dataset.k=['bpd','fcd'].find(c=>d.querySelector('.'+c))||''}).observe($('#dlg'),{childList:true});
