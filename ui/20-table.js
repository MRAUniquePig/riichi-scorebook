/* ---------- 牌桌 ---------- */
const lg=()=>games?.find(g=>g.id==S.live&&(g.status=='live'||S.fx==g.id)); // S.fx：结算过、正在改某一局的那一场
const cut=(g,at)=>at==null?g:{...g,rounds:g.rounds.slice(0,at)};
const ROT=(g)=>Math.max(0,g.seats.indexOf(me));
const nh=(type,n)=>({type,w:[],cur:0,loser:null,tenpai:[],nagashi:[],nm:false,p:null,d:Array(n).fill(''),now:false,to:null,yk:false,note:'',why:''});
// 打到一半才开始记的：第一条不是一局，是“从这里接着记”的点数和局数。是就返回 1
const midG=g=>+(g.rounds?.[0]?.type=='adj'&&!!g.rounds[0].to);
// 正在填这一条时，牌桌直接照填的样子摆
const midSt=(g,st)=>{const h=S.hand;if(!h?.mid)return st;const{d}=adjV(h,g);return{...st,...h.to,sc:st.sc.map((x,i)=>x+(Number.isFinite(d[i])?d[i]:0))}};
// 手动调整的输入：认逗号、全角和各种负号；空着是 null，写错的是 NaN
const adjN=x=>{const t=nz(x).replace(/[,\s]/g,'');return t==''?null:/^[+-]?\d+$/.test(t)?Number(t):NaN};
// h.now 时填的是现在的点数，换算成增减；只剩一家空着就替他补齐。base 是桌上看到的点数，放了立直棒的已经少 1,000
function adjV(h,g){const st=replay(cut(g,h.at)).st,ri=h.at==null?S.ri:[],base=st.sc.map((x,i)=>x-(ri.includes(i)?1000:0)),t=h.to,to=t&&(h.mid||t.k!=st.k||t.honba!=st.honba||t.sticks!=st.sticks)?{...t}:null,ds=t?(t.sticks-st.sticks)*1000:0,
    v=h.d.map(adjN),d=v.map((x,i)=>x==null?0:h.now?x-base[i]:x),e=v.filter(x=>x==null).length,nn=i=>nm(g.seats[i]),w=h.now?'点数':'增减',o={st,base,to,d,auto:-1},no=m=>({...o,msg:m});
  const b=v.findIndex(x=>x!=null&&(!Number.isFinite(x)||x%100||Math.abs(x)>1e7));if(b>=0)return no(`${nn(b)}的${w}${!Number.isFinite(v[b])?'要填数字':v[b]%100?'要是 100 的整数倍':'太大了'}`);
  if(h.mid&&e==v.length)return no('填写现在的点数');
  let s=d.reduce((a,x)=>a+x,ds);if(h.now&&e==1&&s){o.auto=v.indexOf(null);d[o.auto]-=s;s=0}
  if(s)return no(h.now?e>1&&e<v.length?`还有 ${e} 家，剩一家时自动补齐`:t&&s<0&&s>=-5000&&s%1000==0?`少了 ${nf(-s)}，供托填了吗`:`合计${s>0?'多':'少'}了 ${nf(Math.abs(s))}`:ds?`连供托一起算，${s>0?'多':'少'}了 ${nf(Math.abs(s))}`:'各家合计要为 0，现在是 '+nf(s));
  return d.some(x=>x)||to?o:no(h.now?'填写现在的点数':'填写各家增减')}
// 把正在记的内容变成一局；还不能存时返回一句提示
function round(){const h=S.hand,g=lg(),r={type:h.type,riichi:['adj','chombo'].includes(h.type)?[]:S.ri,note:(h.note||'').trim()};
  if(h.type=='ron'||h.type=='tsumo'){if(!h.w.length)return h.type=='ron'?'点和牌的人':'点自摸的人';r.w=h.w;if(h.type=='ron'){if(h.loser==null)return'再点放铳的人';r.loser=h.loser}
    const c=h.w[Math.min(h.cur||0,h.w.length-1)],x=c.han?h.w.find(w=>!w.han):c;if(x)return h.w.length>1?`选${nm(g.seats[x.p])}的番数`:'选番数'}
  if(h.type=='draw'){if(h.nm&&!h.nagashi.length)return'点流局满贯的人';r.tenpai=[...new Set([...h.tenpai,...S.ri])];r.nagashi=h.nagashi}
  if(h.type=='abort'&&h.why)r.why=h.why;
  if(h.type=='chombo'){if(h.p==null)return'点错和的人';r.p=h.p}
  if(h.type=='adj'){const a=adjV(h,g);if(a.msg)return a.msg;r.d=a.d;if(a.to)r.to=a.to}
  return r}
// 役种和局面要对得上：荣和、自摸各有不能选的，一发要先立直，天和地和分庄闲
const RIY=['立直','两立直','一发'],TSY=['门前清自摸和','海底摸月','岭上开花','天和','地和'],RNY=['河底捞鱼','抢杠'];
const yOk=(y,w,h,D)=>!(h.type=='ron'?TSY:RNY).includes(y)&&!(y=='天和'&&w.p!=D)&&!(y=='地和'&&w.p==D)&&!(y=='四暗刻'&&h.type=='ron'&&lg().rule.dbl); // 荣和的四暗刻只有单骑
const preY=w=>[...(w.open?[]:[...(S.ri.includes(w.p)?['立直']:[]),...(S.hand.type=='tsumo'?['门前清自摸和']:[])]),...(w.tk||[]).filter(t=>!w.open||YK[yIx(t)][2])];
const isYm=n=>YK.find(y=>y[0]==n)?.[1]>12,ymOnly=w=>w?.han>12&&!w.yaku?.some(n=>!isYm(n)),yIx=n=>YK.findIndex(y=>y[0]==n);
const noRi=w=>{if(w?.yaku?.some(y=>RIY.includes(y))){w.yaku=w.yaku.filter(y=>!RIY.includes(y));if(!w.yaku.length)w.han=0;reY(w)}};
// 点出过牌的，场况变了照牌重算；没有牌的，补上或者去掉“立直”
const cxT=w=>{const g=lg();return tlCx(replay(cut(g,S.hand.at)).st,S.hand,w.p,g.mode)},okT=w=>!!w?.tl&&tlOk(w,cxT(w),lg().rule);
const reT=w=>{const r=tlRe(w,cxT(w),lg().rule,S.ri.includes(w.p));if(!r){w.yaku=[];w.han=0;return}Object.assign(w,{yaku:r.yaku,open:!!r.open,dora:r.dora||0,han:r.han,fu:r.fu,fs:true,fq:true});if(w.han<5&&!cmf(S.hand).includes(w.fu))S.hand.mf=true};
const addRi=w=>{if(w?.yaku?.length&&!w.open&&!w.yaku.some(y=>/立直/.test(y)||isYm(y))){w.yaku=['立直',...w.yaku].sort((a,b)=>yIx(a)-yIx(b));reY(w)}};
const byT=w=>okT(w)||!!w?.tl&&!w.yaku?.length&&!w.han,riW=w=>{if(w)byT(w)?reT(w):S.ri.includes(w.p)?addRi(w):noRi(w)};
const fuFix=w=>w.yaku?.includes('七对子')?25:w.yaku?.includes('平和')?(S.hand.type=='tsumo'?20:30):0;
// 门清荣和至少 40 符（平和、七对子除外）。没立直、选的役副露与否番数一样时，看不出是不是门清，30 符也放行
const shut=w=>!w.open&&(S.ri.includes(w.p)||(w.yaku||[]).some(n=>{const y=YK[yIx(n)];return y&&y[1]!=y[2]}));
const fuMin=w=>fuFix(w)||fuLow(w,S.hand.type=='tsumo',shut(w),lg().mode);
// 在点数表上改了番符，和选过的役种对不上，就把役种清掉
const offY=w=>{if(w.yaku?.length&&(yakuHan(w,lg()?.rule)!=w.han||(w.han<5&&(fuFix(w)?fuFix(w)!=w.fu:w.fu<fuMin(w)))))w.tk=lg()?.task?tkOf(w,TASK).filter(t=>t!='七对子'):undefined,w.yaku=[],w.dora=0,w.open=false};
// 点棒和中央机芯。四边是四家的风位，庄家那一边亮着；棒子最多画四根，多了看数字
const bn=(k,h)=>`<i class="bn${h?' hb':''}"></i>`.repeat(k),pile=(t,k,h)=>`<span><span class="pk">${bn(Math.min(k,4),h)||'<i></i>'}</span>${t} <b class="n">${k}</b></span>`;
// 该结束了、还没决定接着打时，桌心写“终局”，不亮庄家。演出时画的是上一局的场况，不算
const ended=(g,st)=>{if(S.hand)return false;const R=replay(g);return st.k==R.st.k&&st.honba==R.st.honba&&!!fin(g,R)};
// 延长的叫法：半庄是西入，东风是南入
const extN=g=>WIND[Math.floor((lastK(g)+1)/g.mode)]+'入';
// 四家立直：四根棒子都放上了，第四张没人荣和就流局
const all4=g=>g.mode==4&&!g.rule.noab&&S.ri.length==4;
// 立直的人数变了，流局的种类跟着变
function four(){const h=S.hand,g=lg();if(!h||!g)return;if(all4(g)){if(h.type=='draw'&&!h.nm)S.hand={...nh('abort',4),at:h.at,keep:h.keep,note:h.note,why:AB[4][0]};else if(h.type=='abort'&&!h.why)h.why=AB[4][0]}else if(h.why==AB[4][0])h.why=''}
// 不到 1,000 点放不出立直棒
const poor=i=>{const g=lg(),x=replay(cut(g,S.hand?.at)).st.sc[i];if(x>=1000)return false;toast(`${nm(g.seats[i])} 只有 ${nf(x)} 点，不能立直`);return true};
const face=(g,st,ri,x='')=>{const n=g.mode,D=st.k%n,end=ended(g,st),rot=ROT(g);return`<div ${x||'class="face"'}>${g.seats.map((_,i)=>`<i class="wd p${(i-rot+n)%n} ${i==D&&!end?'e':''}" aria-hidden="true"><b class="w${'ESWN'[(i-D+n)%n]}"></b></i>`).join('')}<div class="fi">${end?'':st.k==lastK(g)?'<em>最后一局</em>':st.k>lastK(g)?'<em>延长</em>':''}<strong>${end?'终局':kn(st,n)}</strong><div class="ps">${end?'':pile('本场',st.honba,1)}${end&&!(st.sticks+ri)?'':pile('供托',st.sticks+ri,0)}</div></div></div>`};
// 单独摆一块机芯，对局页“正在打的一桌”用
const conT=(g,st)=>`<div class="con n${g.mode}">${face(g,st,0)}</div>`;
function mat(g,st){st=midSt(g,st);
  const n=g.mode,D=st.k%n,TK=g.task&&replay(cut(g,S.hand?.at)).tk,h=S.hand,r=h&&round(),pv=h&&!h.mid&&typeof r=='object'?apply(st,r,n,g.rule).d.map((x,i)=>x+(h.type!='adj'&&S.ri.includes(i)?1000:0)):null,sc=st.sc.map((x,i)=>x-(S.ri.includes(i)?1000:0)),rk=settle(sc,g.rule).rank,top=Math.max(...sc),rot=ROT(g),mine=sc[rot],now=Date.now();
  const pick=h&&!['abort','adj'].includes(h.type),fl=fly&&fly.id==g.id&&!h?fly:null,ob=fl?.x.b,dl=t=>`animation-delay:${t-now}ms`,late=i=>rit[i]>now?`style="animation:show .01s ${rit[i]-now}ms both"`:'';
  return`<div class="mat n${n} ${pick?'pick':''}"><i class="ft0"></i>${ended(g,st)?'':`<i class="zn dl p${(D-rot+n)%n}" ${ob&&ob.k!=st.k?`style="animation:show .5s ${fl.t+1140-now}ms both"`:''}></i>`}${S.ri.map(i=>`<i class="zn p${(i-rot+n)%n}"></i>`).join('')}${S.ri.length==n?'<i class="zn pc"></i>':''}${sc.map((v,i)=>{
    const on=h&&(h.w.some(w=>w.p==i)||(h.type=='draw'&&(h.nm?h.nagashi.includes(i):h.tenpai.includes(i)||S.ri.includes(i)))),lo=h&&((h.type=='ron'&&h.loser==i)||(h.type=='chombo'&&h.p==i)),tag=on?({ron:'荣和',tsumo:'自摸',draw:h.nm?'满贯':'听牌'})[h.type]:lo?(h.type=='ron'?'放铳':'错和'):'';
    const f=fl&&fl.d[i]+(fl.x.r.riichi?.includes(i)?1000:0),show=diff&&i!=rot?sn(v-mine):nf(f?rolled(v-f,v):v);
    return`<button class="seat p${(i-rot+n)%n} ${on?'on':''} ${lo?'lo':''}" data-a="seat" data-v="${i}" aria-pressed="${!!(on||lo||(!h&&S.ri.includes(i)))}" aria-label="${WIND[(i-D+n)%n]}家 ${esc(nm(g.seats[i]))}，${nf(v)} 点，${TK?`过了 ${TK[i%2].length} 个任务`:`第 ${rk[i]}位`}${S.ri.includes(i)?'，已立直':''}${tag?'，'+tag:''}${pv?.[i]?`，记完 ${nf(v+pv[i])}`:''}"><span class="nm">${wind((i-D+n)%n)}<b>${esc(nm(g.seats[i]))}</b>${i==D&&!ended(g,st)?'<i class="zh">庄</i>':''}</span><span class="pw"><span class="pt ${diff&&i!=rot?'df ':''}${(diff&&i!=rot?v<mine:g.task?v<=0:v<0)?'neg':''}" ${f&&!diff?`data-from="${v-f}" data-to="${v}"`:''}>${show}</span>${tag?`<em class="tag">${tag}</em>`:S.ri.includes(i)?`<em class="tag rch" ${late(i)}>立直</em>`:''}</span><span class="sub ${f?'hid':pv?'pv':''}" ${f?`style="${dl(fl.t)}"`:''}>${pv?`<b class="d n ${cls(pv[i])}" ${pv[i]?'':'style="visibility:hidden"'}>${sn(pv[i])}</b>${pv[i]?`<b class="to n ${v+pv[i]<0?'neg':''}">${nf(v+pv[i])}</b>`:''}`:TK?pips(g.task.length,TK[i%2].length)+(diff&&i!=rot?`<b class="n">${nf(v)}</b>`:''):`<b class="n">${rk[i]}</b>位${diff&&i!=rot?`　<b class="n">${nf(v)}</b>`:v<top?`　<span class="nb">差<b class="n">${nf(top-v)}</b></span>`:''}`}</span>${f?`<em class="fly ${cls(f)}" style="${dl(fl.t)}">${sn(f)}</em>`:''}</button>`}).join('')}
  <div class="con">${ob&&(ob.k!=st.k||ob.honba!=st.honba)?face(g,ob,(fl.x.r.riichi||[]).length,`class="face fo" aria-hidden="true" style="${dl(fl.t+900)}"`)+face(g,st,S.ri.length,`class="face fn" style="${dl(fl.t+1140)}"`):face(g,st,S.ri.length)}${S.ri.map(i=>`<div class="ry p${(i-rot+n)%n}" aria-hidden="true"><i class="bn rb" ${late(i)}></i></div>`).join('')}</div></div>`}
// 记完、撤销、改完，或别的手机记了一局，把新场况念出来；刚打开、点立直时不念
let hg,hk,ht='';
const hear=(g,st,over)=>{const t=`${over?'对局结束'+(g.task?`，${tkSay(g,replay(g),tkEnd(g,replay(g)))}`:''):`${kn(st,g.mode)}${st.honba?` ${st.honba} 本场`:''}，庄家 ${nm(g.seats[st.k%g.mode])}`}，${g.task?`${duo(g,0)} 过了 ${replay(g).tk[0].length} 个，${duo(g,1)} 过了 ${replay(g).tk[1].length} 个，`:''}${g.seats.map((p,i)=>nm(p)+' '+nf(st.sc[i])).join('，')}`;if(hg!=g.id){hg=g.id;hk=t;ht=''}else if(S.hand)ht='';else if(hk!=t)hk=ht=t;return ht};
function vLive(g){
  const at=S.hand?.at,{st}=replay(cut(g,at)),all=replay(g),h=all.h,n=g.mode,K=lastK(g),G=g.rule.goal,F=fin(g,all),over=!!F,rest=over&&!S.hand&&S.onw!=g.id,L=h.at(-1),top=settle(st.sc,g.rule).order[0];
  const goF=`<button class="go" data-a="finish" style="width:100%;min-height:52px">结算这一场</button>${rest?`<button class="tx onw" data-a="onw" data-v="${esc(g.id)}">先不结算，接着记</button>`:''}`; // 终局后四个键先收起来，结算顶上去；约好接着打的再点开
  const ud=un(g)?`<div class="last">${how(un(g).r,!g.rounds?.length&&un(g).r.to)}<p><small>刚撤销</small>${line(g,un(g))}</p><button class="tx" data-a="redo">恢复</button></div>`:'',hs=hear(g,all.st,over),
    // 问坐哪家：开局时放最前面，记过一局就让到“修改、撤销”后面
    iam=NET&&!me?`<div class="iam"><span>你坐哪家？选了会转到牌桌下方</span><div class="wrap">${g.seats.map(p=>chip('iam',p,esc(nm(p)))).join('')}<button class="tx" data-a="iam" data-v="-">我不在这桌</button></div></div>`:'';if(!S.hand)voice(hs);const idle=()=>`${g.task?`${over?`<p class="say">${esc(tkSay(g,all,tkEnd(g,all)))}</p>${goF}`:''}${tkBoard(g,all)}${!over&&all4(g)?'<button class="go" data-a="ab4">四家立直，流局</button>':''}`:over?`<p class="say">${F=='bust'?'有人被飞了，对局结束':F=='yame'?`${esc(nm(g.seats[top]))} 坐庄到了一位，对局结束`:G&&st.k>K+1&&st.sc[top]>=G?`${esc(nm(g.seats[top]))} 到了 ${nf(G)} 点，对局结束`:'规定局数打完了'}</p>${F=='end'&&!G&&st.sc[top]<g.rule.ret?`<p class="dim sm">没有人到 ${nf(g.rule.ret)} 点，约好延长的话可以接着记。</p>`:''}${goF}`:all4(g)?`<div class="al4"><p><b>四家都立直了</b><span>第四张立直牌没人荣和，就流局</span></p><button class="go" data-a="ab4">四家立直，流局</button></div>`:st.k>K&&st.sc[top]>=G?`<p class="say">庄家连庄，接着打</p><p class="dim sm">${esc(nm(g.seats[top]))} 已经够 ${nf(G)} 点。庄家不再连庄，或者庄家自己到了一位，就结束。</p>`:st.k>K?`<p class="say">没有人到 ${nf(G)} 点，${extN(g)}</p><p class="dim sm">有人到了 ${nf(G)} 点就结束，庄家连庄时先接着打。最多打到${kn({k:K+n},n)}。</p>`:''}
  ${L?'':iam}
  ${h.length?'':ud}${h.length>2||over?'':h.length?`<p class="dim sm">有人立直就点他的座位，再点一次取消${NET?'，所有手机同步':''}。</p>`:`<ol class="gd"><li><b>有人立直</b><span>点他的座位就放一根点棒，再点一次取消。</span></li><li><b>这一局打完</b><span>点上面四个键里的一个，照提示点人、点番数。</span></li><li><b>记错了</b><span>记完后这里会出现“修改”和“撤销”。</span></li></ol>${g.task?'':'<button class="mo" data-a="mid">已经打了几局？从现在的点数接着记</button>'}`}
  ${L?`<div class="last">${how(L.r,h.length==midG(g))}<p ${L.r.type=='adj'?'':`data-a="how" data-v="${esc(g.id)}/L${h.length}"`}><small>${h.length==midG(g)?'开头':`上一局，${kn(L.b,n)}${L.b.honba?` ${L.b.honba} 本场`:''}`}${L.r.type=='adj'?'':whyB(g.id+'/L'+h.length,'上一局')}</small>${line(g,L)}</p><button class="tx" data-a="edr" data-v="${h.length-1}">修改</button><button class="tx" data-a="undo" data-v="${h.length}">撤销</button>${whyL(g,L,g.id+'/L'+h.length)}</div>`:''}
  ${h.length?ud:''}${L?iam:''}
  ${over?'':needs(g,st)+'<a class="mo" href="#yaku">查役种、番符表</a>'}${big&&h.length>midG(g)?ch:''}`,big=innerWidth>999,ch=`<div data-chart="g" data-g="${esc(g.id)}"></div>`,
    way=h.length&&!S.fx?`<h2>本场经过</h2>${big&&!S.hand||h.length==midG(g)?'':ch}${hist(g,h,true)}`:'',end=S.fx?'':`<div class="row fin">${S.del=='end'+g.id?'<button class="bad" data-a="finish">还没分出胜负，确认结束</button><button class="tx" data-a="ask" data-v="">取消</button>':'<button data-a="finish">结束对局</button>'}<button class="tx" data-a="setg">改座位和规则</button>${LS&&!DEMO?`<button class="tx" data-a="give" data-v="${esc(g.id)}">换手机记</button>`:''}${S.del==g.id?`<button class="bad" data-a="delg" data-v="${esc(g.id)}">确认作废</button><button class="tx" data-a="ask" data-v="">取消</button>`:`<button class="tx" data-a="ask" data-v="${esc(g.id)}" aria-label="作废这一场">${LS&&!DEMO?'作废':'作废这一场'}</button>`}</div>`;
  // 电脑上牌桌固定在左边，面板和本场经过都在右边一列；手机上经过放在下面的纸上
  return[`<div class="live"><h1 class="vh">${kind(g)}记分</h1><div class="tb"><div class="mb"><button data-a="leave" aria-label="返回对局页">返回</button>${NET?`<button class="tx mid" data-a="inv">${kind(g)}<small data-on>${online>1?online+' 台在线':'邀请朋友'}</small></button>`:`<span class="mid">${kind(g)}</span>`}<button data-a="diff" aria-pressed="${diff}">点差</button><button data-a="rot" aria-label="把下一家转到牌桌下方">换视角</button>${S.hand||!L?'':`<button class="tx lq" data-a="undo" data-v="${h.length}">撤销上一局</button>`}${S.hand||!over?'':'<button class="go lq" data-a="finish">结算这一场</button>'}${rest?`<button class="tx lq onw" data-a="onw" data-v="${esc(g.id)}">先不结算，接着记</button>`:''}</div>${mat(g,st)}${rest?'':`<div class="keys">${[['ron','荣和','有人放铳'],['tsumo','自摸','自己摸到'],['draw','流局',all4(g)&&!S.hand?'四家立直':'没人和牌'],['abort','其他','途中流局等']].map(([k,t,d])=>`<button class="key k-${k}" data-a="hand" data-v="${k}" aria-pressed="${S.hand?.type==k&&S.hand.at==null}">${t}<small>${d}</small></button>`).join('')}</div>`}</div><div class="rt"><div class="pan">${S.hand?vHand(g,st):idle()}</div>${big?`<section class="pan">${way}${end}</section>`:''}</div></div>`,
  big?'':(way&&`<section class="card">${way}</section>`)+end];
}
const xym=k=>('　　两三四五六七八'[k]||k)+'倍役满',hl=w=>w.han>=26?xym(w.han/13):(HAN.filter(x=>x[0]<=w.han).pop()?.[1]||w.han+'番')+(w.han<5?w.fu+'符':'');
const stT=(t,n)=>kn(t,n)+(t.honba?` ${t.honba} 本场`:'');
// 一局的写法：和牌方式是一张小牌（和按键同色），满贯以上标红，立直的人在自己那一列放一根点棒
const how=(r,m)=>{const[c,t]=m?['x','接']:{ron:['r','荣'],tsumo:['t','摸'],draw:['d','流'],abort:['d','途'],chombo:['x','错'],adj:['x','调']}[r.type]||['x','·'];return`<i class="hw ${c}" aria-hidden="true">${t}</i>`};
// 第一行谁和、多大、谁放铳，第二行小字写役种和备注
function line(g,{r,tk}){const N=i=>`<b>${esc(nm(g.seats[i]))}</b>`,L=l=>l.map(N).join('、'),H=w=>` <em class="${base(w.han,w.fu,g.rule.kiri)>=2000?'big':''}">${esc(hlx(w,g.rule))}</em>${paoN(w,g.rule,r.loser)?`，<span class="nb">${N(w.pao)} 包牌</span>`:''}`,
  ws=r.type=='ron'||r.type=='tsumo'?r.w:[],Y=w=>[...(w.yaku||[]),...(w.yaku?.length&&w.dora?['宝牌\u00a0'+w.dora]:[])].map((t,i,a)=>`<span class="nb">${esc(t)}${a[i+1]?'、':''}</span>`).join(''),
  y=[...ws.filter(w=>w.yaku?.length).map(w=>(ws.length>1?esc(nm(g.seats[w.p]))+'：':'')+Y(w)),...(r.note?[esc(r.note)]:[])].join('；');
  return({ron:()=>r.w.map(w=>N(w.p)+H(w)).join('、')+`，<span class="nbw">${N(r.loser)} 放铳</span>`,tsumo:()=>N(r.w[0].p)+' 自摸'+H(r.w[0]),draw:()=>(r.nagashi?.length?'流局满贯，'+L(r.nagashi)+'；':'')+(r.tenpai?.length==g.mode?'全员听牌':r.tenpai?.length?L(r.tenpai)+' 听牌':'全员未听'),abort:()=>r.why?`<b>${esc(r.why)}</b>，途中流局`:'途中流局',chombo:()=>N(r.p)+' 错和',adj:()=>r.to&&(!g.rounds?.length||g.rounds[0]==r)?`从 <b class="nb">${stT(r.to,g.mode)}</b> <span class="nb">接着记</span>`:'手动调整'+(r.to?`，改到 <b>${stT(r.to,g.mode)}</b>`:'')}[r.type]?.()||'')+(y?`<small class="yk">${y}</small>`:'')+(tk?.length?`<small class="yk tkd">过关 ${[...new Set(tk.map(x=>x.t))].join('、')}</small>`:'')}
// “怎么算的”：点一局，下面拆开写每家那几笔。k 是“对局/第几局”，牌桌上的“上一局”另用一个，免得两处一起打开
const whyB=(k,l)=>`<button class="wy" data-a="how" data-v="${esc(k)}" aria-expanded="${S.why==k}" aria-label="${l}的点数怎么算的"></button>`;
const whyL=(g,x,k)=>{const q=S.why==k&&parts(g,x);return q?`<ul class="wyl">${q.map((l,p)=>l.length?`<li><b>${esc(nm(g.seats[p]))}</b><span>${l.map(([t,v])=>`<span class="nb">${t} <i class="n">${sn(v)}</i></span>`).join(' ')}</span></li>`:'').join('')||'<li>没有人付点。</li>'}</ul>`:''};
function hist(g,h,ed){return`<div class="hist" style="--n:${g.mode}"><div>${g.seats.map(i=>`<span>${esc(nm(i))}</span>`).join('')}</div>${h.map((x,i)=>{const ri=x.r.riichi||[],m=!i&&midG(g),k=g.id+'/'+i,y=x.r.type!='adj';return`<div data-i="${i}" ${y?`data-a="how" data-v="${esc(k)}"`:''} class="${i&&Math.floor(x.b.k/g.mode)!=Math.floor(h[i-1].b.k/g.mode)?'nw':''}"><div class="ds"><strong>${m?'开头':kn(x.b,g.mode)}${x.b.honba?`<small>${x.b.honba} 本场</small>`:''}</strong>${how(x.r,m)}<span>${line(g,x)}</span>${x.wins.some(w=>w.han>=13)?`<button class="tx" data-a="fx" data-v="${esc(g.id)}/${i}" aria-label="重看第 ${i+1} 局的役满">重看</button>`:''}${ed?`<button class="tx" data-a="${ed=='d'?'edd':'edr'}" data-v="${ed=='d'?esc(g.id)+'/':''}${i}" aria-label="${m?'修改开头的点数':`修改第 ${i+1-midG(g)} 局`}">修改</button>`:''}${y?whyB(k,`第 ${i+1-midG(g)} 局`):''}</div>${(x.r.w||[]).map(w=>w.tl?(x.r.w.length>1?`<small class="tln">${esc(nm(g.seats[w.p]))}</small>`:'')+tlV(w.tl):'').join('')}${x.d.map((v,j)=>`<span class="n ${v&&!m?cls(v):'z'}">${m?nf(x.st.sc[j]):sn(v)}${ri.includes(j)?'<i class="bn" role="img" aria-label="立直"></i>':''}</span>`).join('')}${whyL(g,x,k)}</div>`}).reverse().join('')}</div>`}

/* 逆转条件 */
function needs(g,st){
  if(g.task)return'';const n=g.mode,last=st.k>=lastK(g),G=last&&g.rule.goal||0,on=S.nd??last;if(!last&&!on&&!(g.rounds||[]).length)return'';
  if(!on)return'<button class="mo" data-a="nd" data-v="1">看逆转条件</button>';
  const sc=st.sc.map((x,i)=>x-(S.ri.includes(i)?1000:0)),s=settle(sc,g.rule),up=S.goal==1,ok=up?(r,x)=>r==1&&x>=G:r=>r<n,aim=up?s.order[0]:s.order[n-2];
  const f=(p,how)=>{const w=need(g,st,S.ri,p,how,ok);return w?`<b class="n">${each(payTxt(w,how=='tsumo'?how:'ron',st.k%n,n,g.rule))}</b><small>${esc(hl(w))}</small>`:'不够'};
  const goal=up?'夺一位':'脱末位',N=j=>`<b>${esc(nm(g.seats[j]))}</b>`,D=st.k%n,dw=s.order.filter(i=>up?s.rank[i]>1:s.rank[i]==n).flatMap(i=>{const q=drawNeed(g,st,S.ri,i,aim,ok);if(!q)return[];
    const w=[...(q.k=='aim'?[`${N(i)} 听牌、${N(aim)} 没听`]:q.k?[`${S.ri.some(j=>j!=i)?'除了立直的，':''}只有 ${N(i)} 听牌`]:[]),...(q.but.length?[`${q.k?'':N(i)+' 听牌，而且'}${q.but.length>1?q.but.map(N).join('、')+' 里只有一家没听':`只有 ${N(q.but[0])} 没听`}`]:[])],
      z=D!=i&&S.ri.includes(D)?'庄家已经立直，流局会连庄':D==i?up&&G?'':'庄家听牌会连庄':q.k=='aim'&&D!=aim?'庄家没听才结束':q.but.some(j=>j!=D)?'庄家听牌会连庄':'';
    return[w.join('，或者')+(w.length>1?'，':'')+`就能${goal}${z&&`（${z}）`}`]});
  return`<div class="h"><h3>${st.k>lastK(g)?'延长中，':last?'最后一局，':''}逆转条件</h3><div class="row">${chip('goal',1,'夺一位',up)}${chip('goal',0,'脱末位',!up)}<button class="tx" data-a="nd" data-v="">收起</button></div></div>
  <table class="nd"><thead><tr><th>雀士</th><th>自摸</th><th>直击${up?'一位':n-1+'位'}</th><th>荣其他家</th></tr></thead><tbody>${s.order.filter(i=>up?s.rank[i]>1:s.rank[i]==n).map(i=>{const o=s.order.filter(q=>q!=i&&q!=aim),l=o.map(q=>f(i,q));return`<tr><td class="nm2">${esc(nm(g.seats[i]))}</td><td>${f(i,'tsumo')}</td><td>${f(i,aim)}</td><td>${[...new Set(l)].length>1?o.map((q,j)=>`<div><small>${esc(nm(g.seats[q]))}</small>${l[j]}</div>`).join(''):l[0]}</td></tr>`}).join('')}</tbody></table><p class="dim sm">按 30 到 70 符算的最小和牌，已算上本场和供托${up&&G?`，也要让他到 ${nf(G)} 点`:''}。${up&&G&&sc[s.order[0]]<G?`${esc(nm(g.seats[s.order[0]]))} 还差 ${nf(G-sc[s.order[0]])} 点到 ${nf(G)}。`:''}${dw.length?'流局时，'+dw.join('；')+'。':'流局翻不了。'}</p>`}

// 记完这一局接着打什么，写在“记下”下面；改旧局时写后面有几局要跟着重算
const next=(g,st,r,at)=>{const n=g.mode,K=lastK(g);if(at!=null){const m=g.rounds.length-1-at;return m?`后面 ${m} 局一起重算`:S.fx?'终局点数一起重算':''}
  const R=replay({...g,rounds:[...(g.rounds||[]),r]}),s=R.st,F=fin(g,R),t=stT(s,n),to=r.to?(S.hand?.mid?'':'改到 ')+t:'';
  if(g.task){const e=tkEnd(g,R),N=R.h.at(-1).tk.map(x=>tkS(x.t));return(N.length?`过关 ${[...new Set(N)].join('、')}，`:'')+(e?esc(e.s<0?'两边同时够条件，平手':duo(g,e.s)+' 赢'):r.type=='adj'?to:r.type=='chombo'?t+'，重打':s.k==st.k&&!(s.lap>(st.lap||0))?'连庄，'+t:'下一局 '+t)}
  return F?F=='bust'?'有人被飞，对局结束':'打完这一局，对局结束':r.type=='adj'?to:r.type=='chombo'?`${t}，重打`:s.k==st.k?'连庄，'+t:st.k<=K&&s.k>K?`没有人到 ${nf(g.rule.goal)} 点，${t}`:`下一局 ${t}${s.k==K?'，最后一局':''}`};
// 手动调整边填边看：只换牌桌和下面的按钮，不动正在填的框
const adjIn=(i,v)=>{const h=S.hand,g=lg();if(!h||!g)return;h.d[i]=v;const a=adjV(h,g),r=round(),b=$('[data-a=commit]');$('.mat').outerHTML=mat(g,a.st);b.disabled=typeof r=='string';b.innerHTML=goT(g,a.st,r);h.d.forEach((_,j)=>$('#adj'+j).placeholder=adjP(h,a,j))};
const adjP=(h,a,i)=>h.now?String(a.base[i]+(a.auto==i?a.d[i]:0)).replace('-','−'):'例如 -8000';
const adjBox=(g,h,N)=>{const a=adjV(h,g),n=g.mode,R=h.at==null?S.ri.length:0,t=h.to,K=g.task?2*n-1:lastK(g)+(g.rule.goal?n:0),st=(k,l,v,lo)=>`<div class="stq"><span>${l}</span><button data-a="adjs" data-v="${k},-1" aria-label="${l}减一" ${v>lo?'':'disabled'}>−</button><b class="n">${v}</b><button data-a="adjs" data-v="${k},1" aria-label="${l}加一" ${v<20?'':'disabled'}>+</button></div>`;
  return`${h.mid?'':`<div class="wrap">${chip('adjm','','填增减',!h.now)}${chip('adjm',1,'填现在的点数',h.now)}</div>`}<div class="adj">${g.seats.map((p,i)=>`<label class="f">${N(i)}<input id="adj${i}" data-c="adj" data-i="${i}" autocomplete="off" ${h.now?'inputmode="numeric"':''} value="${esc(h.d[i])}" placeholder="${adjP(h,a,i)}"></label>`).join('')}</div>
  ${t?`<div class="adt"><label class="f">${h.mid?'现在是':'改到'}<select id="adjk" data-c="adjk">${opts([...Array(Math.max(K,t.k)+1).keys()].map(k=>[k,kn({k},n)+'，庄家 '+nm(g.seats[k%n])]),t.k)}</select></label>${st('honba','本场',t.honba,0)}${st('sticks','供托',t.sticks+R,R)}</div>`:'<button class="tx" data-a="adjt">局数、本场、供托也要改</button>'}`};
// “记下”按钮里的字：能不能存、这一局是什么、接着打什么
function goT(g,st,r,fp='',pay=''){const h=S.hand,n=g.mode;if(typeof r=='string')return esc(r);const win=h.type=='ron'||h.type=='tsumo',x=next(g,st,r,h.at);
  return`<span>${h.at!=null?'保存修改':h.mid?'从这里接着记':h.type=='adj'?'记下这一局':`记下<b>${win?h.w.length>1?h.w.length+' 家荣和':`${fp}</b><b class="n">${pay}`:h.type=='chombo'?esc(nm(g.seats[h.p]))+' 错和':h.type=='abort'?esc(r.why||'途中流局'):h.nm?'流局满贯':r.tenpai.length?(r.tenpai.length==n?'全员听牌':r.tenpai.length+' 人听牌'):'全员未听'}</b>`}</span>${x&&`<small>${x}</small>`}`}
const each=t=>t.replace('每家 ','<small>每家 </small>');
/* 记一局 */
const ABT={四家立直:'第四家的立直牌没人荣和，就流局。',九种九牌:'第一巡自己摸牌后，手里有九种以上幺九牌，之前没人吃碰杠，可以宣布流局。',四风连打:'第一巡四家打出同一种风牌，中间没人吃碰杠。',四杠散了:'两家以上一共开了四次杠，第四杠之后打的那张没人荣和。'};
function vHand(g,st){
  const h=S.hand,n=g.mode,r=round(),bad=typeof r=='string',N=i=>esc(nm(g.seats[i])),win=h.type=='ron'||h.type=='tsumo',cur=Math.min(h.cur||0,h.w.length-1),w=win?h.w[cur]:null;
  const other=['abort','chombo','adj'].includes(h.type);if(S.dft&&S.dft.han<5&&!fuOk(S.dft.han,S.dft.fu,h.type=='tsumo'))S.dft=null;
  const head=win?(w?(h.type=='ron'?(h.loser==null?r:`${h.w.map(x=>N(x.p)).join('、')} 荣和，${N(h.loser)} 放铳`):`${N(w.p)} 自摸`):r):h.type=='draw'?(h.nm?'点流局满贯的人':'点听牌的人'):h.type=='adj'?h.mid?'从现在的点数接着记':'手动调整点数':bad?esc(r):{abort:esc(h.why||'途中流局'),chombo:`${h.p!=null?N(h.p):''} 错和`}[h.type];
  let b=h.at!=null&&!h.mid?`<div class="wrap" role="group" aria-label="这一局的结果">${[['ron','荣和'],['tsumo','自摸'],['draw','流局'],['abort','其他']].map(([k,t])=>chip('ht',k,t,k=='abort'?other:h.type==k)).join('')}</div>`:'';
  if(other&&!h.mid)b+=`<div class="wrap">${[['abort','途中流局'],['chombo','错和'],['adj','手动调整']].map(([k,t])=>chip('ht',k,t,h.type==k)).join('')}</div>`;
  if(win){
    if(h.w.length>1)b+=`<div class="wrap">${h.w.map((x,i)=>chip('cur',i,N(x.p)+(x.han?' 的番符':' 选番'),i==cur)).join('')}</div>`;
    const v=w||S.dft||(S.dft={han:0,fu:30}),yk=w&&h.yk,few=[30,40,50,60],fx=yk?fuFix(w):0,cnt=x=>`<button data-a="fco" ${x?'disabled':''}>数符</button>`,pai=x=>`<button data-a="bpo" ${x?'disabled':''}>按牌算番</button>`;
    // 符数的位置固定不动，这一手不可能的置灰
    if(!yk)b+=ptab(g,st,v,w,h);
    else if(!h.ym){const off=!v.han||v.han>4,all=h.mf||(!off&&!fx&&!few.includes(v.fu)); // 这一行一直占着位置，选役时下面的列表才不会跳
      b+=`<div class="g6">${(all?[...FU.slice(2),25,20]:fx==25||fx==20?[fx,...few]:few).map(f=>chip('fu',f,f+'符',!off&&v.fu==f,off||(fx?f!=fx:f<fuMin(w)||!fuOk(v.han,f,h.type=='tsumo'))?'disabled':'')).join('')}${cnt(off||fx)}${all||fx==25||fx==20?'':`<button data-a="mf" ${off?'disabled':''}>更多</button>`}</div>`}
    const mf=yk||h.mf||(v.han&&v.han<5&&!cmf(h).includes(v.fu))?'':`<button data-a="mf">更多符</button>`;
    if(g.task&&w)b+=tkRow(g,w);
    if(!w)b+=`<div class="row yr"><button class="yb0 grow" disabled><b>按役种算番</b></button>${pai(1)}${cnt(1)}${mf}</div>`;
    else b+=yk?yaku(w,g,st):`<div class="row yr ${w.yaku?.length?'yy':''}"><button class="yb0 grow" data-a="yk"><b>${w.yaku?.length?esc(w.yaku.join('、')):'按役种算番'}</b>${w.yaku?.length?'<span>改役种</span>':''}</button>${pai()}${cnt(w.han>4)}${mf}</div>`;
    }
  if(h.type=='draw'){const T=[...new Set([...h.tenpai,...S.ri])];
    b+=`<div class="wrap">${h.nm?'':chip('tall',1,'全员听牌',T.length==n)+chip('tall','','全员未听',!T.length)}${chip('nm','','流局满贯',h.nm)}</div>`;
    if(h.nm)b+=`<div class="ri tp" style="--n:${n}">听牌${g.seats.map((p,i)=>chip('tp',i,N(i),T.includes(i),S.ri.includes(i)?'disabled':'')).join('')}</div>`}
  if(h.type=='abort')b+=`<div class="wrap abw" role="group" aria-label="途中流局的种类">${AB[n].map(t=>chip('why',t,t,h.why==t)).join('')}</div>`;
  if(h.type=='chombo')b+='<p class="dim sm">按满贯赔付，本局重打，立直棒退回。</p>';
  if(h.type=='adj')b+=adjBox(g,h,N);
  if(!['chombo','adj'].includes(h.type))b+=`<div class="ri" style="--n:${n}">立直${g.seats.map((p,i)=>chip('ri',i,N(i),S.ri.includes(i))).join('')}</div>${h.type=='abort'?`<p class="dim sm">${ABT[h.why]||''}庄家连庄，本场加 1，立直棒留在桌上。</p>`:''}${h.type=='ron'&&S.ri.includes(h.loser)?`<p class="dim sm">立直宣言牌被荣和，立直不成立：在这里取消${N(h.loser)}的立直，不收立直棒。</p>`:h.type=='ron'&&h.w.length&&h.loser!=null&&h.w.length<n-1?'<p class="dim sm">一炮多响就接着点下一位。点错了再点一次取消。</p>':''}`;
  const ok=w?.han,all=ok&&h.type=='tsumo'&&paoN(w,g.rule)*13>=w.han,pay=!ok?'':all?N(w.pao)+' 包牌 '+nf(apply({...st,honba:0,sticks:0},{type:'tsumo',w:[w]},n,g.rule).wins[0].pts):payTxt(w,h.type,st.k%n,n,g.rule);voice(`${head}${ok?`，${hlx(w,g.rule)}，${pay}`:''}${bad&&r!=head?'，'+r:''}`);
  const wn=h.w.map(x=>N(x.p)).join('、'),fp=ok?esc(hlx(w,g.rule)):'',sp=!win?null:h.type=='ron'?[['和牌',h.w.length>1?h.w.length+' 家':wn],['放铳',h.loser==null?'':N(h.loser)],['番符',fp]]:[['自摸',wn],['番符',fp]],at=sp?.findIndex(x=>!x[1]);
  return`${h.at!=null?`<p class="edt">正在修改 ${h.mid?'开头':kn(st,n)}${S.fx?'，终局点数会跟着重算':''}</p>`:''}${sp?`<ol class="stp" aria-hidden="true">${sp.map(([t,v],i)=>`<li class="${v?'ok':i==at?'now':''}"><small>${t}</small><b>${v||(t=='番符'?w?.fq?'选番':'选一格':'点座位')}</b></li>`).join('')}</ol>`:`<p class="say"><span>${head}</span></p>`}${b}
  <input id="hnote" data-c="hnote" maxlength="60" value="${esc(h.note)}" placeholder="备注（可不填）" aria-label="备注" style="width:100%">
  <div class="foot"><button data-a="hand" data-v="">取消</button>${win&&w?.han&&h.w.some(x=>!x.han)&&h.loser!=null?`<button class="go" data-a="cur" data-v="${h.w.findIndex(x=>!x.han)}">接着${goT(g,st,r,fp,pay)}</button>`:`<button class="go" data-a="commit" ${bad?'disabled':''}>${goT(g,st,r,fp,pay)}</button>`}</div>`;
}
// 点数表：番和符一次点好，格子里就是这一家和牌能拿的点数
// 常用的排前面，七对子和平和自摸各占一行放在后面
const cmf=h=>h.type=='tsumo'?[30,40,25,20]:[30,40,50,25];
function ptab(g,st,v,w,h){
  const ts=h.type=='tsumo',D=st.k%g.mode,dl=w?.p==D,P=(k,f)=>{const b=base(k,f,g.rule.kiri),q=x=>c100(x);return!ts?nf(q(b*(dl?6:4))):dl?nf(q(b*2)):q(b)+'/'+q(b*2)},cm=cmf(h),all=h.mf||(v.han&&v.han<5&&!cm.includes(v.fu)),l=all?[...FU.slice(2),25,...(ts?[20]:[])]:cm;
  return`<div class="ptb ${ts&&!dl?'nr':''} ${w&&(ts||h.loser!=null)?'':'wt'}"><span></span>${[1,2,3,4].map(k=>`<span>${k}番</span>`).join('')}${l.map(f=>`<span class="fu ${v.fq&&!v.han&&v.fu==f?'on':''}"><b class="n">${f}</b>符${{20:'<small>平和</small>',25:'<small>七对子</small>'}[f]||''}</span>${[1,2,3,4].map(k=>fuOk(k,f,ts)?`<button ${tkBad(w,k,f)?'disabled':''} class="${v.fq&&!v.han&&v.fu==f?'hl':f==30||f==40?'':'lo'}" data-a="hf" data-v="${k},${f}" aria-pressed="${v.han==k&&v.fu==f}" aria-label="${k}番${f}符，${P(k,f)} 点">${P(k,f).replace('/','/<wbr>')}</button>`:'<i></i>').join('')}`).join('')}</div>
  <div class="lim ${w&&(ts||h.loser!=null)?'':'wt'}">${HAN.slice(4).map(([k,t])=>`<button data-a="han" data-v="${k}" aria-pressed="${v.han==k}"><b>${t}</b><span class="n">${P(k,30).replace('/','/<wbr>')}</span></button>`).join('')}</div>`}
function yaku(w,g,st){const on=y=>(w.yaku||[]).includes(y),n=g.mode,D=st.k%n,rz=S.ri.includes(w.p)||on('立直')||on('两立直'),ic={白:T('P'),发:T('F'),中:T('C'),场风:wind(Math.floor(st.k/n)%4),自风:wind((w.p-st.k%n+n)%n)},G={},db=g.rule.dbl;
  // 役满和普通役分开两页，不会把役满误点成 1 番
  for(const y of YK)if(y[1]>12==!!S.hand.ym&&(on(y[0])||(!(w.open&&!y[2])&&yOk(y[0],w,S.hand,D)&&!(n==3&&y[0]=='三色同顺')&&(db||!(y[1]>13&&!y[2])))))(G[y[1]>13&&!db?13:w.open?y[2]:y[1]]??=[]).push(y[0]);
  return`<div class="h yh"><div class="row">${chip('open','','有副露',w.open,S.ri.includes(w.p)?'disabled':'')}</div>${S.hand.ym?'':`<div class="row dora"><span class="aka">${T('0m')}<span>宝牌${n==3?'<small>和拔北</small>':''}</span></span><button data-a="dora" data-v="-1" aria-label="减一张宝牌" ${w.dora?'':'disabled'}>−</button><b class="n">${esc(w.dora||0)}</b><button data-a="dora" data-v="1" aria-label="加一张宝牌">+</button></div>`}</div>
  <div class="yg">${Object.keys(G).map(k=>`<div><span>${k==13?'役满':k==26?'两倍':k+'番'}</span><div>${G[k].map(y=>chip('y',y,(ic[y]||'')+y,on(y),y=='一发'&&!rz&&!on(y)?'disabled':'')).join('')}</div></div>`).join('')}</div>
  ${w.open&&w.yaku?.some(y=>PAO.includes(y))?`<div class="ri pao" style="--n:${n-1}">包牌${g.seats.map((_,i)=>i==w.p?'':chip('pao',i,esc(nm(g.seats[i])),w.pao==i)).join('')}</div><p class="dim sm">有人喂出${on('大四喜')?'第四组风牌':'第三组三元牌'}让他碰或杠，就点那个人。自摸由他全付，荣和时他和放铳的人各付一半。</p>`:''}
  <div class="row"><button class="tx" data-a="ym">${S.hand.ym?'普通役种':'役满役种'}</button><button class="tx" data-a="yk">回到点数表</button></div>${S.hand.ym?'':`<p class="dim sm">${n==3?'拔北、赤宝、里宝都加在宝牌里':'赤宝、里宝都加在宝牌里'}。一发要先记立直。</p>`}`}
