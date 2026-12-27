/* ---------- 役种图鉴 ---------- */
// 例牌。[手牌, 副露, 和牌张, 和牌张的说明, 一句话条件, 必然同时成立的役]
// 牌的写法：123m45p6s 加字牌 E S W N P F C；副露用空格隔开，* 前的那张横放（吃、碰、杠来的），_ 开头是暗杠。
// 场况一律当作东场南家，所以西、北是客风。test/yaku.js 会核对张数、牌形，并确认没有带上别的役
const EXH={
立直:['123567m789p2235s','','4s','荣和','门清听牌时宣言，放一根千点棒'],
一发:['678m234999p4468s','','7s','一巡内','立直后一巡内和牌，中间没人吃碰杠','立直'],
门前清自摸和:['345789m1157p456s','','6p','自摸','没有副露，自己摸到和牌'],
平和:['123678m3499p456s','','5p','荣和','门清，四组顺子，雀头不是役牌，两面听'],
断幺九:['567m45p22s','33*3m 6*78s','6p','荣和','全部是 2 到 8 的数牌'],
场风:['456m34588p68s','EEE*','7s','荣和','当前场风的刻子，东场就是东'],
自风:['55m234567p13s','S*SS','2s','荣和','自己门风的刻子，南家就是南'],
白:['345m22678p57s','PP*P','6s','荣和','三张白'],
发:['567m3599p','FFF* 2*34s','4p','荣和','三张发'],
中:['123m4479p678sCCC','','8p','荣和','三张中，自己凑齐或碰都算'],
一杯口:['678m223344p5799s','','6s','荣和','门清，两组完全相同的顺子'],
岭上开花:['12368m56799p','22*22s','7m','岭上牌','开杠后补的那张正好和牌'],
抢杠:['46789m234p11678s','','5m','别家加杠','别人加杠的那张，正是你要的牌'],
海底摸月:['678m1235799p','3*45s','6p','最后一张','摸到牌山最后一张时自摸'],
河底捞鱼:['23488m456p13789s','','2s','最后一打','荣和这一局最后打出的那张'],
两立直:['345m111678p2477s','','3s','荣和','第一巡就立直，之前没人吃碰杠'],
七对子:['2277m3399p4466sE','','E','荣和','七个不同的对子，固定 25符'],
三色同顺:['345678m345p1135s','','4s','荣和','万、筒、索三种花色的同一组顺子'],
一气通贯:['12345689m567p22s','','7m','荣和','同一花色的 123、456、789'],
混全带幺九:['123m789p1399sWWW','','2s','荣和','每组和雀头都带 1、9 或字牌'],
对对和:['99p44466s','22*2m 777*p','6s','荣和','四组都是刻子或杠子'],
三暗刻:['444m1116p999s','6*57s','6p','荣和','三组刻子是自己摸齐的，没有碰'],
三色同刻:['22299m57p222s','22*2p','6p','荣和','万、筒、索三种花色的同一组刻子'],
三杠子:['99m67s','33*33m 8888*p _1111s','8s','荣和','开了三次杠'],
混老头:['99sWWNNN','1*11m 99*9p','9s','荣和','只有 1、9 和字牌，必带对对和或七对子','对对和'],
小三元:['234m68sFFFCC','PP*P','7s','荣和','白、发、中两组刻子加一对雀头，另算两个役牌','白 发'],
混一色:['12356779sWW','N*NN','8s','荣和','只有一种花色加字牌'],
纯全带幺九:['123789m1299p789s','','3p','荣和','每组和雀头都带 1 或 9，没有字牌'],
二杯口:['112233m66788p99s','','7p','荣和','门清，两套一杯口'],
清一色:['2223456778999p','','5p','荣和','只有一种花色，没有字牌'],
国士无双:['119m19p19sESWNPF','','C','荣和','1、9 和字牌十三种各一张，其中一种成对'],
国士无双十三面:['19m19p19sESWNPFC','','9p','荣和','十三种各有一张时听牌，哪一种来都能和'],
四暗刻:['222m555888p3377s','','3s','自摸','四组刻子都是自己摸齐的'],
四暗刻单骑:['666m222p4447779s','','9s','荣和','四组暗刻已经齐了，单骑等雀头，荣和也算'],
大三元:['46m99pFFF','P*PP CC*C','5m','荣和','白、发、中三组刻子'],
小四喜:['24pSSSNN','EE*E WWW*','3p','荣和','三种风牌的刻子，第四种做雀头'],
大四喜:['55mSSWWW','E*EE NN*N','S','荣和','东、南、西、北四组刻子'],
字一色:['WWNNCCC','EE*E PPP*','N','荣和','全部是字牌'],
绿一色:['22334466688sFF','','F','荣和','只用 2、3、4、6、8 索和发'],
清老头:['999m1199s','11*1m 9*99p','1s','荣和','只有 1 和 9，没有字牌'],
四杠子:['8m','2*222m 77*77p 4444*s _5555s','8m','荣和','开了四次杠'],
九莲宝灯:['1112245678999m','','3m','荣和','门清，同一花色的 1112345678999 再加同花色任意一张'],
纯正九莲宝灯:['1112345678999s','','5s','荣和','听牌时正好是 1112345678999，同花色九种牌都能和'],
天和:['123567m22345p67s','','8s','配牌','庄家的配牌就是和牌'],
地和:['45688m234789p35s','','4s','第一摸','子家第一次摸牌就和，之前没人吃碰杠']};

// 代表这个役的一张牌，默认用例牌的和牌张
const SIG={断幺九:'5p',场风:'E',自风:'S',白:'P',发:'F',中:'C',混老头:'9s',小三元:'F',混一色:'N',国士无双:'1s',大三元:'C',小四喜:'N',大四喜:'E',字一色:'P',绿一色:'F',清老头:'1m',九莲宝灯:'9m',国士无双十三面:'9p',四暗刻单骑:'9s',纯正九莲宝灯:'9s'},sig1=n=>T(SIG[n]||EXH[n][2]);
// 把写法拆成 [牌, 是否横放]
const xTiles=t=>{const o=[];let b=[];for(const c of t.replace('_',''))if(/\d/.test(c))b.push([c,0]);else if(c=='*')(b.length?b:o).at(-1)[1]=1;else if(/[mps]/.test(c)){o.push(...b.map(x=>[x[0]+c,x[1]]));b=[]}else o.push([c,0]);return o};
const xT=([c,s])=>s?`<span class="tl sd"><i class="t${c}"></i></span>`:c=='#'?BK:T(c);
// 一副例牌：手牌、和牌张、副露三段。--u 是总宽相当于几张牌
function xHand(n){const[h,m,w,cap]=EXH[n],M=m.split(' ').filter(Boolean),u=xTiles(h).length+1+M.reduce((a,x)=>a+xTiles(x).reduce((b,t)=>b+(t[1]?1.34:1),0),0);
  return`<div class="xh ${cap=='荣和'?'':'cp'}" style="--u:${u.toFixed(2)};--g:${Math.ceil(u)+8+M.length*6}" role="img" aria-label="${n}的例牌"><span>${xTiles(h).map(xT).join('')}</span><span class="w">${T(w)}${cap=='荣和'?'':`<em>${cap}</em>`}</span>${M.map(x=>`<span>${x[0]=='_'?BK+xTiles(x).slice(2).map(xT).join('')+BK:xTiles(x).map(xT).join('')}</span>`).join('')}</div>`}
// 每个役谁和过几次、第一次在哪一局
function ykBook(){const B=Object.create(null);for(const g of done())for(const[i,x]of replay(g).h.entries())for(const w of x.wins)for(const y of w.w.yaku||[]){const id=g.seats[w.p],b=B[y]??={n:0,who:{},g:g.id,i,ts:g.ts,id,k:kn(x.b,g.mode)};b.n++;b.who[id]=(b.who[id]||0)+1}return B}
const YG=[['1','1番',y=>y[1]==1],['2','2番',y=>y[1]==2],['3','3番以上',y=>y[1]>2&&y[1]<13],['13','役满',y=>y[1]>12],['pt','算分']];
const yHan=y=>y[1]>12?(y[1]>13?'两倍役满':'役满'+(y[2]?'':'，限门清')):y[1]+' 番'+(!y[2]?'，限门清':y[2]<y[1]?`，副露 ${y[2]}番`:'');
const yLink=n=>'#yaku-y'+YK.findIndex(y=>y[0]==n);
// 番数档位；切上或符高到满贯的也写满贯
const hlx=(w,r)=>w.han<5?base(w.han,w.fu,r?.kiri)>=2000?'满贯':hl(w):w.han<26?HAN.filter(x=>x[0]<=w.han).pop()[1]:hl(w); // 导入的数据可能记着 7 番，也写跳满
// 排行页的入口：和过几种，露几张、扣几张
const yDoor=()=>{const B=ykBook(),c=YK.filter(y=>B[y[0]]).sort((a,b)=>b[1]-a[1]||B[b[0]].n-B[a[0]].n);return`<a class="yd" href="#yaku"><span class="fan" aria-hidden="true">${[0,1,2].map(i=>c[i]?sig1(c[i][0]):BK).join('')}</span><span><h2>役种图鉴</h2><span class="sm dim">${nbs(`和过 ${c.length} / ${YK.length} 种，附例牌和番符点数表`)}</span></span></a>`};
let yGo=true;addEventListener('hashchange',()=>yGo=true);
function vYaku(v){
  const at=/^yaku-y(\d+)$/.exec(v)?.[1],f=at!=null&&YK[at],tab=f?YG.find(g=>g[2](f))[0]:YG.some(g=>'yaku-'+g[0]==v)?v.slice(5):'1',B=ykBook(),G=YG.find(g=>g[0]==tab),l=G[2]?YK.filter(G[2]):[],all=YK.filter(y=>B[y[0]]).length;
  if(f&&yGo)setTimeout(()=>$('#y'+at)?.scrollIntoView({block:'center'}),30);const fl=yGo;yGo=false;
  const d0=t=>dn(dkey(t)).split(' ')[0],got=b=>{const who=Object.entries(b.who).sort((a,c)=>c[1]-a[1]);
    return`${b.n>1?`<span>${who.slice(0,3).map(([i,c])=>`<b>${esc(nm(i))}</b> ${c} 次`).join('、')}${who.length>3?`，<span class="nb">另有 ${who.length-3} 人</span>`:''}</span>`:''}<a class="ln" href="#g-${esc(b.g)}" data-r="${b.i}">${b.n>1?'第一次：':''}${esc(nm(b.id))}，${d0(b.ts)} ${b.k}</a>`};
  return[`<div class="ct cr2"><p class="crumb">${upTo()}</p><p class="crumb"><a href="#words">日麻入门</a></p></div><div class="hd yhd"><div><h2>役种图鉴</h2><p>${all?`大家一共和过 ${all} 种，还有 ${YK.length-all} 种扣着`:'记和牌时选上役种，和过的会在这里翻开'}</p></div><div class="yt">${YG.map(g=>{const q=g[2]&&YK.filter(g[2]);return`<a href="#yaku-${g[0]}" ${g[0]==tab?'aria-current="true"':''}>${g[1]}<small class="n">${q?q.filter(y=>B[y[0]]).length+' / '+q.length:'番符表'}</small></a>`}).join('')}</div></div>
  ${l.length?`<div class="ys ${fl?'fp':''}" aria-hidden="true">${l.map(y=>B[y[0]]?sig1(y[0]):BK).join('')}</div>`:''}`,
  tab=='pt'?vPts():`<ol class="yl">${l.map(y=>{const b=B[y[0]],n=y[0];return`<li id="y${YK.indexOf(y)}" class="${b?'':'no'} ${y==f?'at':''}"><div class="yh"><h3>${n}</h3><span class="sm">${nbs(yHan(y))}</span>${b?`<span class="yn"><i class="zh">和</i><b class="n">${b.n}</b> 次</span>`:'<span class="yn">还没人和过</span>'}</div><p class="sm">${EXH[n][4]}</p>${xHand(n)}${b?`<p class="sm yw">${got(b)}</p>`:''}</li>`}).join('')}</ol><p class="dim sm">牌是例子，单独放的那张是和牌张，横放的是吃碰杠来的。这里算的是四麻、三麻所有打完的对局。</p>`]}
