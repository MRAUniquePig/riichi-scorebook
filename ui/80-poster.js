/* ---------- 战绩图：发到群里的那张图。单场、单日、排行三种构图，都直接画在台布上 ---------- */
const tileImg=c=>new Promise(r=>{const e=document.createElement(c?'i':'span');e.className=c=='#'?'tl bk':c?'t'+c:'tl';document.body.append(e);const u=getComputedStyle(e).backgroundImage;e.remove();urlImg(u).then(r)}),urlImg=u=>new Promise(r=>{if(!/url\(/.test(u))return r(null);const m=new Image;m.onload=()=>r(m);m.onerror=()=>r(null);m.src=u.trim().replace(/^url\(["']?|["']?\)$/g,'')});
// 平铺用的图先画到一张画布上：iPhone 的浏览器有时会把直接拿图片做的图案判成跨域，整张战绩图就存不下来
const tiled=m=>{const c=document.createElement('canvas');c.width=m.naturalWidth;c.height=m.naturalHeight;c.getContext('2d').drawImage(m,0,0);return c};
const PC={w:'#fff',d:'#d0dbef',f:'#d0dbef',n:'#ffbfae',l:'#ffffff2b'},PW=1080,PX=76;
// 大图还没补上（刚打开就点了生成）就等一等，十秒还没到就先画
// iOS 15 的画布没有 roundRect
CanvasRenderingContext2D.prototype.roundRect??=function(x,y,w,h,r){r=Math.min(r,w/2,h/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
const moreOn=(ms=1e4)=>$('#more')||!$('meta[name=ver]')?0:Promise.race([new Promise(r=>addEventListener('more',r,{once:true})),new Promise(r=>setTimeout(r,ms))]);
// 画笔：先按最高的画布画，最后裁到实际用掉的高度
async function pen(H,serif,tl=[]){
  const F='"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",sans-serif',NF='"Barlow Semi Condensed","DIN Alternate","Roboto Condensed",'+F,SF='"Barlow Semi Condensed","Ma Shan Zheng","Xingkai SC","STXingkai","Kaiti SC",KaiTi,'+F;
  const mw=moreOn();if(mw){toast('网有点慢，正在取牌面图，马上就好',null,1e4);await mw;toast('')}
  try{await Promise.all([document.fonts.load('60px "Ma Shan Zheng"','日麻战绩本0123456789月日周'+serif),document.fonts.load('600 60px "Barlow Semi Condensed"','0')])}catch{}
  const im={},pad=m=>{if(!m)return m;const c=document.createElement('canvas');c.width=m.naturalWidth+8;c.height=m.naturalHeight+8;c.getContext('2d').drawImage(m,4,4);return c};await Promise.all([0,1,2,3,4,5,6,7,8,9].map(async i=>im[i]=pad(await tileImg(i?i+'m':''))).concat([...new Set(tl.map(tlP).flatMap(q=>q?[...q.h,q.w].map(t=>TN[t]).concat(q.m.flatMap(m=>mldL(m).map(x=>x[0]))):[]))].map(async c=>im[c]=pad(await tileImg(c)))));im.r=await rimImg();const felt=await urlImg(getComputedStyle(document.documentElement).getPropertyValue('--felt'));
  const c=document.createElement('canvas');c.width=PW;c.height=H;const x=c.getContext('2d');
  const bg=x.createRadialGradient(PW*.22,-80,0,PW*.22,-80,Math.max(1200,H*1.02));bg.addColorStop(0,'#374d79');bg.addColorStop(.46,'#20304f');bg.addColorStop(1,'#131d33');x.fillStyle=bg;x.fillRect(0,0,PW,H);if(felt){x.fillStyle=x.createPattern(tiled(felt),'repeat');x.fillRect(0,0,PW,H)}x.textBaseline='alphabetic';
  const font=(k,s)=>x.font=k=='n'?`600 ${s}px ${NF}`:k=='s'?`400 ${s*1.13}px ${SF}`:k=='b'?`600 ${s}px ${F}`:`400 ${s}px ${F}`;
  const p={c,x,rim:im.r,wid:(t,k,s)=>{font(k,s);return x.measureText(t).width},
    // 写字：太长先缩小，再不行就截断。al 为 r 时 X 是右边界。返回实际宽度
    t:(t,X,Y,k,s,{f=PC.w,mw=1e4,min=s*.62,al='l'}={})=>{t=String(t);font(k,s);while(s>min&&x.measureText(t).width>mw)font(k,s-=2);if(x.measureText(t).width>mw){const a=[...t];while(a.length>1&&x.measureText(a.join('')+'…').width>mw)a.pop();t=a.join('')+'…'}x.fillStyle=f;x.textAlign=al=='r'?'right':'left';x.fillText(t,X,Y);if(k=='s'){x.strokeStyle=f;x.lineWidth=s*.032;x.lineJoin='round';x.strokeText(t,X,Y)}const w=x.measureText(t).width;x.textAlign='left';return w},
    line:(Y,a=PX,b=PW-PX)=>{x.fillStyle=PC.l;x.fillRect(a,Y,b-a,2)},
    // 一张牌：象牙正面、侧边、朱红牌背，影子落在右下（光从左上来）。图片四周留了一圈透明，斜放时边缘不起锯齿
    tile:(k,X,Y,w,rot=0)=>{const h=w*1.34,put=(m,h)=>{const a=4*w/(m.width-8),b=4*h/(m.height-8);x.drawImage(m,-a,-b,w+2*a,h+2*b)};x.save();x.translate(X+w/2,Y+h/2);x.rotate(rot*Math.PI/180);x.translate(-w/2,-h/2);
      x.imageSmoothingQuality='high';const B=im[0];if(B)for(const[c,b,a,d]of[['#151b2599',.3,.07,.16],['#151b25b3',.05,0,.03]]){x.shadowColor=c;x.shadowBlur=w*b;x.shadowOffsetX=w*a;x.shadowOffsetY=w*d;put(B,w*1.513)}x.shadowColor='#0000';if(im[k])put(im[k],h);x.restore()},
    // 记下的那手牌：手里的、和的那张、吃碰杠。返回占掉的高度
    hand:(s,X,Y,W)=>{const q=tlP(s);if(!q)return 0;const G=[[...q.h].sort((a,b)=>a-b).map(t=>[TN[t],0]),[[TN[q.w],0]],...q.m.map(mldL)].filter(g=>g.length),w=Math.min(64,W/(G.flat().reduce((a,t)=>a+(t[1]?1.34:1),0)+(G.length-1)*.34));
      for(const g of G){for(const[c,sd]of g){if(!sd){if(c=='#'){if(im[c])x.drawImage(im[c],4,4,im[c].width-8,im[c].height-8,X,Y,w,w*1.513)}else p.tile(c,X,Y,w);X+=w}else{const m=im[0],f=im[c];if(m)x.drawImage(m,4,4,m.width-8,m.height-8,X,Y+w*.34,w*1.34,w*1.173);if(f){x.save();x.translate(X+w*.67,Y+w*.84);x.rotate(-Math.PI/2);x.drawImage(f,4,4,f.width-8,f.height-8,-w/2,-w*.67,w,w*1.34);x.restore()}X+=w*1.34}}X+=w*.34}return w*1.513+18},
    // 名次章：和页面上的 .mdl 一样，前三名金、银、铜，往后一个圈
    medal:(n,X,Y,d)=>{const C=[['#f8df92','#c78c1c','#523503'],['#f4f7fb','#98a7bf','#26324a'],['#f3c4a0','#b0683a','#3d1a04']][n-1],r=d/2,a=X+r,b=Y+r,disc=(q,f)=>{const g=x.createLinearGradient(a-r*.45*f,b-r*f,a+r*.45*f,b+r*f);g.addColorStop(0,C[0]);g.addColorStop(1,C[1]);x.fillStyle=g;x.beginPath();x.arc(a,b,r*q,0,7);x.fill()};x.save();
      if(C){x.shadowColor='#151b2599';x.shadowBlur=d*.16;x.shadowOffsetX=d*.03;x.shadowOffsetY=d*.08;disc(1,1);x.shadowColor='#0000';disc(.83,-1);disc(.78,1)}else{x.strokeStyle='#8fa1c2';x.lineWidth=d*.045;x.beginPath();x.arc(a,b,r*.93,0,7);x.stroke()}x.restore();
      const s=d*(n>9?.46:.6),w=p.wid(n,'n',s);p.t(n,a-w/2,b+s*.35,'n',s,{f:C?C[2]:PC.d})},
    // 各顺位次数的横条
    bar:(d,X,Y,w,h)=>{const n=d.reduce((a,b)=>a+b,0)||1,C=['#fff','#a9c2f0','#6c86b8','#ee6f4e'],l=d.map((v,i)=>[v,C[i==d.length-1?3:i]]).filter(q=>q[0]),W=w-(l.length-1)*4;x.save();x.beginPath();x.roundRect(X,Y,w,h,h/2);x.clip();let a=X;for(const[v,c]of l){x.fillStyle=c;x.fillRect(a,Y,W*v/n,h);a+=W*v/n+4}x.restore()},
    foot:(Y,s='')=>{p.line(Y);const w=p.t('日麻战绩本',PX,Y+58,'s',30,{f:PC.d});if(s)p.t(s,PW-PX,Y+56,'t',24,{f:PC.f,al:'r',mw:PW-2*PX-w-40});return Y+116},
    // 图上的二维码：朋友长按图片就能点进来看每一局。只有网址是公开的才放
    qr:(Y,...l)=>{const q=l=>{const u=link1(...l);return u&&qrCode(u)},m=LS&&!DEMO&&/^https?:/.test(location.protocol)&&(q(l)||q(l.map(bare)));if(!m)return Y;const n=m.length,k=Math.max(4,Math.floor(268/(n+8))),W=(n+8)*k,X=PX;p.line(Y);Y+=34;x.fillStyle='#fffefa';x.beginPath();x.roundRect(X,Y,W,W,20);x.fill();x.fillStyle='#131d33';m.forEach((r,j)=>r.forEach((c,i)=>{if(c)x.fillRect(X+(i+4)*k,Y+(j+4)*k,k,k)}));
      const a=X+W+36,b=Y+W/2;p.t('长按识别，看每一局',a,b-6,'b',40,{mw:PW-PX-a});p.t('也能存进自己的战绩本，不用注册',a,b+44,'t',28,{f:PC.d,mw:PW-PX-a});return Y+W+34},
    // 几项亮点：小标题、局名或名字、右边一个大数，下面一行说明
    facts:(Y,l)=>{for(const[h,m,v,d,k='s',tl,d2]of l){p.line(Y);p.t(h,PX,Y+50,'t',27,{f:PC.f});const w=typeof v=='function'?v(Y):v?p.t(v,PW-PX,Y+110,'n',72,{al:'r'}):0;p.t(m,PX,Y+106,k,42,{mw:PW-2*PX-w-40});p.t(d,PX,Y+154,'t',29,{f:PC.d,mw:PW-2*PX});if(d2)p.t(d2,PX,Y+198,'t',29,{f:PC.d,mw:PW-2*PX}),Y+=44;if(tl)Y+=p.hand(tl,PX,Y+178,PW-2*PX);Y+=d?186:142}return Y}};
  return p}
// 四周压一圈和牌桌一样的黑漆边：九宫格，四角不变，边拉长
const rimImg=()=>{const e=document.createElement('div');e.className='mat';e.style.display='none';document.body.append(e);const u=getComputedStyle(e,'::after').borderImageSource;e.remove();return urlImg(u)};
function frame(x,W,H,m){const s=138,t=m.naturalWidth,q=84,G=[[0,0,0,1],[W,0,-1,0],[0,H,0,-1],[0,0,1,0]];
  for(const[X,Y,a,b]of G){const g=x.createLinearGradient(X,Y,X+a*64,Y+b*64);g.addColorStop(0,'#11161fb3');g.addColorStop(.36,'#11161f80');g.addColorStop(1,'#11161f00');x.fillStyle=g;x.fillRect(0,0,W,H)}
  x.fillStyle='#0c0f15';x.beginPath();x.rect(0,0,W,H);x.roundRect(8,8,W-16,H-16,62);x.fill('evenodd');
  const A=[0,s,t-s,t],X=[0,q,W-q,W],Y=[0,q,H-q,H];for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!=1||j!=1)x.drawImage(m,A[i],A[j],A[i+1]-A[i],A[j+1]-A[j],X[i],Y[j],X[i+1]-X[i],Y[j+1]-Y[j])}
function out(p,H,title,name){const c=document.createElement('canvas');c.width=PW;c.height=Math.round(H);const x=c.getContext('2d');x.drawImage(p.c,0,0);if(p.rim)frame(x,PW,c.height,p.rim);
  return new Promise(r=>c.toBlob(async b=>{r();if(!b)return toast('图片没有生成，请改用复制文字');if(shot)URL.revokeObjectURL(shot.u);
  // 微信这类 App 里长按 blob 地址的图存不下来，换成把图片直接写在页面里
  const u=INAPP&&await new Promise(q=>{const f=new FileReader();f.onload=()=>q(f.result);f.onerror=()=>q('');f.readAsDataURL(b)}),n=name+'.jpg',can=dls&&(!INAPP||!!navigator.canShare?.({files:[new File([b],n,{type:b.type})]}));shot={b,u:u||URL.createObjectURL(b),n};$('#dlg').setAttribute('aria-label','战绩图');$('#dlg').innerHTML=`<img src="${shot.u}" width="${PW}" height="${c.height}" style="width:auto;height:auto" alt="${esc(title)}的战绩图">${INAPP&&!can?'<p><b>长按图片</b>，保存或者转发给朋友。</p>':'<p class="dim sm">手机上长按图片，可以保存或转发给朋友。</p>'}<div class="row">${can?'<button class="go grow" data-a="dl">保存图片</button>':''}<button class="${can?'':'grow'}" data-a="dx">关闭</button></div>`;if(!$('#dlg').open)$('#dlg').showModal();hSync();$('#dlg').scrollTop=0},'image/jpeg',.92)).catch(()=>toast('图片没有生成，请改用复制文字'))}
/* 单场：一位的牌和点数最大，往下是各家怎么算的、点数怎么走的、关键的一局 */
// 数字后面带单位的，比如“3 场”
const vu=(p,v,u)=>u?Y=>{const c=p.t(u,PW-PX,Y+108,'t',32,{al:'r',f:PC.d});return c+12+p.t(v,PW-PX-c-12,Y+110,'n',72,{al:'r'})}:v??'';
async function pGame(g){
  const s=settle(g.final,g.rule),P=ptParts(g,s),o=s.order,w=o[0],k=keyR(g),m0=midG(g),h0=g.rounds?.length>1+m0?replay(g).h:null,h=h0&&h0.slice(m0),N=i=>nm(g.seats[i]),d=dn(dkey(g.ts)),p=await pen(2900,'东南西北一二三四局本场',[k?.big?.q.w.tl]),{x}=p;let y=112;
  const dw=p.t(d,PX,y,'s',44);p.t(`${kind(g)}　${hmng(g)}`,PW-PX,y,'t',30,{f:PC.d,al:'r',mw:PW-2*PX-dw-40});
  p.tile(1,PX+6,y+66,238,-5);const X=390,mw=PW-X-PX;
  p.t(N(w),X,y+126,'b',74,{mw});p.t(nf(g.final[w]),X-6,y+306,'n',206,{mw});const a=p.t(sg(s.pt[w]),X,y+388,'n',66);p.t(P[w],X+a+26,y+384,'t',27,{f:PC.d,mw:mw-a-26,min:20});
  y+=442;for(const i of o.slice(1)){p.line(y);p.tile(s.rank[i],PX,y+24,64);const c=PW-PX-176,pw=p.t(nf(g.final[i]),c,y+84,'n',64,{al:'r',f:g.final[i]<0?PC.n:PC.w});p.t(sg(s.pt[i]),PW-PX,y+82,'n',50,{al:'r',f:PC.d});const m=c-pw-34-(PX+96);p.t(N(i),PX+96,y+64,'b',42,{mw:m});p.t(P[i],PX+96,y+104,'t',25,{f:PC.f,mw:m,min:20});y+=134}
  if(h){p.line(y);const T0=y+44,B=y+332,R=PW-PX-150,v=g.seats.map((_,i)=>[m0?h0[0].st.sc[i]:g.rule.start,...h.map(q=>q.st.sc[i])]),A=v.flat(),lo=Math.min(...A),hi=Math.max(...A),L=v[0].length-1,Xc=i=>PX+(R-PX)*i/L,Yc=q=>B-(B-T0)*(q-lo)/((hi-lo)||1);
    x.setLineDash([3,9]);x.strokeStyle='#ffffff52';x.lineWidth=2;x.beginPath();x.moveTo(PX,Yc(g.rule.start));x.lineTo(R,Yc(g.rule.start));x.stroke();x.setLineDash([]);x.lineJoin=x.lineCap='round';
    const C=['#fff','#bfd1f1','#9aaed1','#ef8a6c'],lab=o.map((i,j)=>({i,j:j==g.mode-1?3:j,y:Yc(v[i].at(-1))})).sort((a,b)=>a.y-b.y);lab.forEach((l,q)=>{l.t=q?Math.max(l.y,lab[q-1].t+36):l.y});for(let q=lab.length-1,m=B+16;q>=0;q--){lab[q].t=Math.min(lab[q].t,m);m=lab[q].t-36}
    for(const l of[...lab].sort((a,b)=>b.j-a.j)){x.strokeStyle=C[l.j];x.lineWidth=l.j?4:8;x.beginPath();v[l.i].forEach((q,n)=>x[n?'lineTo':'moveTo'](Xc(n),Yc(q)));x.stroke();x.fillStyle=C[l.j];x.beginPath();x.arc(R,l.y,l.j?7:11,0,7);x.fill();p.t(N(l.i),R+26,l.t+10,l.j?'t':'b',28,{f:C[l.j],mw:PW-PX-R-26,min:24})}
    if(k?.turn){const q=k.turn.i+1-m0;x.fillStyle='#1c2946';x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.arc(Xc(q),Yc(v[w][q]),12,0,7);x.fill();x.stroke()}y+=376}
  const f=[],[tn,one]=k?keyT(k):[],led=`${N(w)} 从这一局起没有让出过一位`;if(k?.big){const b=k.big,q=b.q.w;f.push(['最大和牌'+(one?'，'+tn:''),b.k,nf(b.q.pts),bigTxt(g,b)+'，'+[hlx(q,g.rule),...(q.yaku||[])].join('、'),'s',q.tl,one&&(k.turn?turnTxt(g,k,1):led)])}
  if(one);else if(k?.turn)f.push([tn,k.turn.k,Y=>{const R=PW-PX,a=R-216;p.tile(k.turn.from,a,Y+33,60);p.tile(1,R-78,Y+20,76);x.strokeStyle=PC.d;x.lineWidth=4;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(a+82,Y+75);x.lineTo(a+118,Y+75);x.moveTo(a+108,Y+65);x.lineTo(a+118,Y+75);x.lineTo(a+108,Y+85);x.stroke();return 216},turnTxt(g,k,1)]);else if(k?.led)f.push([tn,k.led.k,'',led]);
  if(!isGu(g))for(const a of aftL(g).filter(a=>!k?.big?.q.w.yaku?.includes(a.y)).slice(0,2))f.push([a.t,a.id.map(nm).join('、'),vu(p,a.v,a.u),a.d||'','b']);
  y=p.qr(p.facts(y,f),g);return out(p,p.foot(y,ruleTxt(g.rule)),d+' '+kind(g),'战绩-'+day(g.ts))}
/* 任务麻将：赢的那队和比分最大，往下是五个任务谁先过的、四家点数 */
async function pTask(g){
  const R=replay(g),e=tkEnd(g,R),W=e&&e.s>=0?e.s:-1,s=W<0?0:W,N=i=>nm(g.seats[i]),d=dn(dkey(g.ts)),p=await pen(2300,'胜平手过关比荣摸东西南北一二三四局先和五役'),{x}=p,M=PW/2;let y=112;
  const dw=p.t(d,PX,y,'s',44);p.t(`${kind(g)}　${hmng(g)}`,PW-PX,y,'t',30,{f:PC.d,al:'r',mw:PW-2*PX-dw-40});
  // 象牙小牌：过了的写荣或摸，没过的留一个空位
  const tl=(X,Y,w,c,f)=>{if(!c){x.strokeStyle='#ffffff3d';x.lineWidth=2.5;x.setLineDash([7,7]);x.beginPath();x.roundRect(X,Y,w,w*1.4,w*.14);x.stroke();x.setLineDash([]);return}p.tile(-1,X,Y,w);x.textAlign='left';const q=w*.66,k=p.wid(c,'s',q);p.t(c,X+(w-k)/2,Y+w*.9,'s',q,{f})};
  if(W<0)tl(PX+6,y+62,190,'平','#2b2e32');else p.tile(1,PX+6,y+62,190,-5);
  const X=PX+250;p.t(W<0?'平手':duo(g,W),X,y+118,'b',64,{mw:PW-PX-X});const a=p.t(R.tk[s].length,X-4,y+280,'n',190),b=p.t('比',X+a+22,y+262,'s',62,{f:PC.d});p.t(R.tk[1-s].length,X+a+b+52,y+280,'n',190,{f:PC.d});p.t(tkSay(g,R,e,1),X,y+334,'t',30,{f:PC.d,mw:PW-PX-X});y+=392;
  p.line(y);p.t(duo(g,s),PX,y+54,'b',34,{mw:M-PX-40});p.t(duo(g,1-s),PW-PX,y+54,'b',34,{al:'r',mw:M-PX-40});y+=80;
  for(const t of g.task){const c=(q,L)=>{const k=R.tk[q].find(z=>z.t==t),h=k&&R.h[k.i],r=h?.r.type=='ron';tl(L?PX:PW-PX-58,y+16,58,k&&(r?'荣':'摸'),r?'#c3272f':'#0b6b3a');if(!k)return;const A=L?{}:{al:'r'},Z=L?PX+80:PW-PX-80,mw=M-PX-80-120;p.t(N(k.p),Z,y+54,'b',32,{mw,...A});p.t(kn(h.b,4),Z,y+90,'t',25,{f:PC.f,...A})};c(s,1);c(1-s,0);const w=p.wid(t,'b',32);p.t(t,M-w/2,y+68,'b',32);y+=112;p.line(y,PX+80,PW-PX-80)}
  y+=22;const cw=(PW-2*PX)/4;[s,s+2,1-s,3-s].forEach((i,j)=>{const Z=PX+cw*j,v=nf(g.final[i]);p.t(N(i),Z,y+46,'t',29,{f:PC.d,mw:cw-20});p.t(v,Z,y+104,'n',54,{f:g.final[i]<=0?PC.n:PC.w,mw:cw-20})});y=p.qr(y+140,g);
  return out(p,p.foot(y,'任务麻将，对家一队，先把五个役各和过一次的队赢'),d+' '+kind(g),'战绩-'+day(g.ts))}
/* 单日：一人一行，每场的顺位排成一条牌河 */
async function pDay(k,gs){
  if(!gs.length)return;const R=gs.map(g=>settle(g.final,g.rule)),P=Object.create(null);gs.forEach((g,j)=>g.seats.forEach((q,i)=>{const e=P[q]??={pt:0,r:Array(gs.length).fill(0),w:0};e.pt+=R[j].pt[i];e.r[j]=R[j].rank[i];if(R[j].rank[i]==1)e.w++}));
  const l=Object.entries(P).sort((a,b)=>b[1].pt-a[1].pt),n=gs.length,per=n<=10?n:Math.ceil(n/Math.ceil(n/10)),rows=Math.ceil(n/per),B=bests(gs),bk=B.hand&&keyR(gs.find(g=>g.id==B.hand.g)).big,p=await pen(1000+l.length*(150+rows*80)+1200,'东南西北一二三四局本场',[bk?.q.w.tl]),[dd,wk]=dn(k).split(' ');let y=134;
  const a=p.t(dd,PX,y,'s',76);const n3=gs.filter(g=>g.mode==3).length;p.t(`${wk||''}　${n3?`三麻 ${n3} 场${n3<n?`，四麻 ${n-n3} 场`:''}`:n+' 场'}`,PX+a+28,y,'t',34,{f:PC.d,mw:PW-2*PX-a-28});
  const[w0,q0]=l[0],wn=q0.r.filter(Boolean).length,pr=Math.ceil(wn/Math.ceil(wn/8)),tw=Math.min(124,(PW-2*PX+14)/pr-14); // 八场以内一行，再多就分匀，不剩一张在下一行
  y+=54;const mine=q0.r.filter(Boolean),info=`${mine.length} 场，一位 ${q0.w} 次`,big=(a,b,k,w)=>p.wid(nm(w0),'b',k)+p.wid(sg(q0.pt),'n',a)+36>w?b:a;if(mine.length<3){const X=PX+mine.length*152+24,nw=p.t(sg(q0.pt),PW-PX,y+158,'n',big(150,112,60,PW-PX-X),{al:'r'});mine.forEach((r,i)=>p.tile(r,PX+i*152,y+12,132));p.t(nm(w0),X,y+100,'b',70,{mw:PW-PX-X-nw-36,min:36});p.t(info,X,y+152,'t',30,{f:PC.d});y+=246}else{const ns=big(190,136,70,PW-2*PX),nw=p.wid(sg(q0.pt),'n',ns);p.t(nm(w0),PX,y+104,'b',82,{mw:PW-2*PX-nw-50,min:44});p.t(info,PX,y+158,'t',31,{f:PC.d});p.t(sg(q0.pt),PW-PX,y+158,'n',ns,{al:'r'});y+=206;
  mine.forEach((r,i)=>p.tile(r,PX+(i%pr)*(tw+14),y+Math.floor(i/pr)*(tw*1.34+30),tw));y+=Math.ceil(mine.length/pr)*(tw*1.34+30)+30}
  const x1=PW-PX-190,cw=Math.min(74,(x1-PX-250)/per),x0=x1-per*cw,t=Math.min(52,cw-8),rh=t*1.34+16;
  for(const[id,q]of l.slice(1)){p.line(y);const H=Math.max(112,rows*rh+36),m=y+H/2;p.t(nm(id),PX,m+15,'b',42,{mw:x0-PX-24});p.t(sg(q.pt),PW-PX,m+22,'n',62,{al:'r',f:q.pt<0?PC.n:PC.w});
    q.r.forEach((r,i)=>{const X=x0+(i%per)*cw,Y=m-(rows*rh)/2+Math.floor(i/per)*rh+5;if(r)p.tile(r,X,Y,t);else{p.x.fillStyle='#ffffff14';p.x.beginPath();p.x.roundRect(X,Y,t,t*1.34,t*.14);p.x.fill()}});y+=H}
  const f=[],G=id=>gs.find(g=>g.id==id),at=id=>{const g=G(id);return hmg(g)+(g.nt?'':' 那场')};
  // 这一天过后总得分升到第几：四麻、三麻都有时看打得多的那一种
  const n0=n3*2>n?3:4,up=!isGu(gs[0])&&rkUp(n0,done().filter(g=>g.ts<gs[0].ts&&!gs.includes(g)),gs.filter(g=>g.mode==n0));if(up)f.push([up.t,nm(up.id[0]),up.v,up.d,'b']);
  if(B.hand){const g=G(B.hand.g),b=bk;f.push([B.hand.w.han>=13?'役满':'最大和牌',nm(B.hand.id),nf(B.hand.v),`${hmg(g)}${g.nt?'':' 那场'} ${b.k}，${[hlx(b.q.w,g.rule),...(b.q.w.yaku||[])].join('、')}`,'b',b.q.w.tl])}
  if(B.back?.v>=8000)f.push(['最大逆转',nm(B.back.id),nf(B.back.v),`${at(B.back.g)}一度落后，还是拿下了一位`,'b']);
  if(B.lo.v<0)f.push(['被飞',nm(B.lo.id),nf(B.lo.v),`${at(B.lo.g)}的终局点数`,'b']);else if(f.length<2)f.push(['最高点数',nm(B.hi.id),nf(B.hi.v),`${at(B.hi.g)}的终局点数`,'b']);
  y=p.qr(p.facts(y,f),...gs);return out(p,p.foot(y),dn(k),'战绩-'+k)}
// 图上写的是哪段时间。没选范围就写头尾两天，过几个月再看也知道
const gT=()=>gSet()?`，${gSet().length} 人之间`:'';function whenT(l){return whenD(l)+gT()}
function whenD(l){if(S.ft!='all')return span().t;const D=t=>dn(dkey(t)).split(' ')[0],yr=t=>dkey(t).slice(0,4),a=l[0].ts,z=l.at(-1).ts,a0=D(a),a1=(yr(z)!=yr(a)&&!D(z).includes('年')?yr(z)+'年':'')+D(z);return a0==a1?a0:`${a0}到${a1}`}
/* 个人：名次章和总得分最大，往下是顺位、累计得分、几项比率、称号、最大和牌、常和的役 */
async function pMe(id){
  const gs=filt(),all=stats(gs),P=all.find(q=>q.id==id);if(!P)return;const mine=gs.filter(g=>g.seats.includes(id)),o=stylePool(all,id),b=styleX(gs,id).big,T=nick(P,all),yk=Object.entries(P.yk).sort((a,b)=>b[1]-a[1]),rk=1+all.filter(q=>q.pt>P.pt).length;
  const D=t=>dn(dkey(t)).split(' ')[0],when=whenT(mine),p=await pen(2500,'雀士战绩'+T.map(t=>t.t+(TZ[t.t]||'')).join('')+(b?hlx(b.w,b.g.rule):'')+(yk[0]?.[0]||''),[b?.w.tl]),{x}=p;let y=112;
  const dw=p.t('雀士战绩',PX,y,'s',44);p.t(`${mode()==4?'四麻':'三麻'}${S.fl?{south:'半庄',east:'东风'}[S.fl]:''}　${when}`,PW-PX,y,'t',30,{f:PC.d,al:'r',mw:PW-2*PX-dw-40});
  p.medal(rk,PX,y+66,230);const X=PX+280,mw=PW-X-PX,k=T[0]?p.wid(T[0].t,'s',40)+24:0,nw=p.t(nm(id),X,y+120,'b',70,{mw:mw-k});if(k)p.t(T[0].t,X+nw+24,y+118,'s',40,{f:PC.d});
  p.t(sg(P.pt),X-6,y+274,'n',180,{mw,f:P.pt<0?PC.n:PC.w});p.t(`${P.n} 场，平均 ${av(P.rs,P.n,2)}位，${all.length} 人里第 ${rk}`,X,y+332,'t',31,{f:PC.d,mw});y+=384;
  p.bar(P.r.slice(0,P.m),PX,y,PW-2*PX,24);{const w=(PW-2*PX)/P.m;P.r.slice(0,P.m).forEach((v,i)=>{const Z=PX+w*i;x.fillStyle=['#fff','#a9c2f0','#6c86b8','#ee6f4e'][i+1==P.m?3:i];x.beginPath();x.roundRect(Z,y+50,22,22,6);x.fill();p.t(`${i+1}位 ${v} 次`,Z+34,y+71,'t',28,{f:PC.d,mw:w-44})})}y+=112;
  // 累计得分：三场以上才看得出走势
  if(mine.length>2){p.line(y);let c=0;const v=[0,...mine.map(g=>c+=settle(g.final,g.rule).pt[g.seats.indexOf(id)])],lo=Math.min(...v),hi=Math.max(...v),T0=y+84,B=y+330,R=PW-PX-14,Xc=i=>PX+(R-PX)*i/(v.length-1),Yc=q=>B-(B-T0)*(q-lo)/((hi-lo)||1);p.t('累计得分',PX,y+50,'t',27,{f:PC.f});
    x.lineJoin=x.lineCap='round';x.beginPath();v.forEach((q,i)=>x[i?'lineTo':'moveTo'](Xc(i),Yc(q)));x.lineTo(R,Yc(0));x.lineTo(PX,Yc(0));x.closePath();x.fillStyle='#a9c2f026';x.fill();
    x.setLineDash([3,9]);x.strokeStyle='#ffffff52';x.lineWidth=2;x.beginPath();x.moveTo(PX,Yc(0));x.lineTo(R,Yc(0));x.stroke();x.setLineDash([]);x.strokeStyle='#fff';x.lineWidth=v.length>150?4:7;x.beginPath();v.forEach((q,i)=>x[i?'lineTo':'moveTo'](Xc(i),Yc(q)));x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(R,Yc(v.at(-1)),12,0,7);x.fill();
    const h=v.indexOf(hi);if(h&&h<v.length-1){const t='最高 '+sg(hi),w=p.wid(t,'t',26);p.t(t,Math.max(PX+136,Math.min(R-w,Xc(h)-w/2)),Yc(hi)-20,'t',26,{f:PC.d})}y+=372}
  // 逐局记过的看攻守，只录结果的看点数
  p.line(y);{const f=(n,a,b,c,d,w=p1)=>[n,b?w(a/b):'—',d?'同伴 '+w(c/d):''],K=P.hands?[f('和牌率',P.win,P.hands,o.win,o.hands),f('放铳率',P.deal,P.hands,o.deal,o.hands),f('立直率',P.ri,P.hands,o.ri,o.hands),f('平均打点',P.wp,P.win,o.wp,o.win,i0)]:[['场均得分',sg(P.pt/P.n),''],['被飞',P.bust+' 次',''],['最高点数',nf(P.hi),''],['最低点数',nf(P.lo),'']],w=(PW-2*PX)/4;K.forEach(([n,v,c],i)=>{const Z=PX+w*i;p.t(n,Z,y+50,'t',27,{f:PC.f});p.t(v,Z,y+116,'n',62,{mw:w-20});if(c)p.t(c,Z,y+156,'t',26,{f:PC.d,mw:w-16})});y+=P.hands?186:150}
  const F=[];for(const t of T)F.push(['打法',t.t,Y=>{const c=TZ[t.t]||t.t[0],w=84,X=PW-PX-w,q=62,k=p.wid(c,'s',q);p.tile(-1,X,Y+22,w);p.t(c,X+(w-k)/2,Y+99,'s',q,{f:'#2b2e32'});return w},t.why]);if(b)F.push(['最大和牌',hlx(b.w,b.g.rule),nf(b.pts),`${D(b.g.ts)} ${b.k}，${b.t=='tsumo'?'自摸':nm(b.from)+' 放铳'}${b.w.yaku?.length?'，'+b.w.yaku.join('、'):''}`,'s',b.w.tl]);
  if(yk[0])F.push(['最常和的役',yk[0][0],Y=>{const c=p.t('次',PW-PX,Y+108,'t',32,{al:'r',f:PC.d});return c+12+p.t(yk[0][1],PW-PX-c-12,Y+110,'n',72,{al:'r'})},yk.length>1?'其次是'+yk.slice(1,4).map(([n,c])=>`${n} ${c} 次`).join('、'):'']);
  y=p.facts(y,F);return out(p,p.foot(y),nm(id),'战绩-'+nm(id).replace(/[\\/:*?"<>|]/g,'')+'-'+day(Date.now()))}
/* 排行：rows 每项 {r 名次,t 名字,s 说明,v 数值,neg,d 各顺位次数} */
async function poster(title,sub,rows,name,F=[]){
  const p=await pen(900+rows.length*176+F.length*190,title,F.map(f=>f[5])),{x}=p,mx=Math.max(1,...rows.map(r=>r.d?.length||0));let y=134;p.t(title,PX,y,'s',76,{mw:PW-2*PX});p.t(sub,PX,y+58,'t',32,{f:PC.d,mw:PW-2*PX});y+=104;
  rows.forEach((r,i)=>{const top=!i,H=top?286:166,w=top?150:78,X=PX+(top?192:112),m=y+(top?118:70);if(i)p.line(y);p.medal(r.r,PX+(top?4:0),y+(top?58:45),w);
    const vw=p.t(r.v,PW-PX,m+(top?26:12),'n',top?132:68,{al:'r',f:r.neg?PC.n:PC.w});p.t(r.t,X,m-(top?12:8),'b',top?64:42,{mw:PW-PX-X-vw-36});if(r.s)p.t(r.s,X,m+(top?36:30),'t',top?30:26,{f:PC.d,mw:PW-PX-X-vw-36});if(r.d)p.bar(r.d,X,m+(top?72:52),PW-PX-X,top?20:14);y+=H});
  if(rows[0]?.d){p.line(y);let X=PX;['#fff','#a9c2f0','#6c86b8','#ee6f4e'].filter((_,i)=>mx==4||i!=2).forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.roundRect(X,y+33,22,22,6);x.fill();X+=34+p.t(`${i+1}位`,X+34,y+55,'t',26,{f:PC.d})+34});y+=84}
  y=p.facts(y,F.map(([h,m,v,d,u,tl])=>[h,m,vu(p,v,u),d,'b',tl]));return out(p,p.foot(y),title,name)}
// 总榜下面带几条“之最”，年底、月底发到群里才有得聊。打得太少时不带，一场半场的没有意思
function rkFacts(gs,few){if(gs.length<5)return[];const B=bests(gs),D=b=>{const g=gs.find(g=>g.id==b.g);return g?dn(dkey(g.ts)).split(' ')[0]:''},g0=B.hand&&gs.find(g=>g.id==B.hand.g),f=[];
  if(B.hand)f.push(['最大和牌',nm(B.hand.id),nf(B.hand.v),`${D(B.hand)} ${[hlx(B.hand.w,g0?.rule),...(B.hand.w.yaku||[])].join('、')}`,'',B.hand.w.tl]);
  if(B.back?.v>=8000)f.push(['最大逆转',nm(B.back.id),nf(B.back.v),`${D(B.back)} 一度落后，还是拿下了一位`]);
  if(B.w?.v>1)f.push(['连续一位',nm(B.w.id),B.w.v,`到 ${D(B.w)} 那场`,'场']);
  if(B.a?.v>2)f.push([mode()==4?'连续避四':'连续避三',nm(B.a.id),B.a.v,`到 ${D(B.a)} 那场`,'场']);
  if(B.hi)f.push(['最高点数',nm(B.hi.id),nf(B.hi.v),`${D(B.hi)} 的终局点数`]);return f.slice(0,few?3:4)}
const pRank=()=>{const m=met(),l=board();if(!l.length)return;return poster('日麻排行',`${m[0]}，${mode()==4?'四麻':'三麻'}，${whenT(filt())}，${filt().length} 场${fewT(l)}`,l.map((p,i)=>({r:i+1,t:nm(p.id),s:`${p.n} 场，平均 ${av(p.rs,p.n,2)}位`,v:mv(p,m),neg:['pt','avg'].includes(S.sort)&&p.pt<0,d:p.r.slice(0,p.m)})),'排行-'+day(Date.now()),rkFacts(filt(),l.length>8))};
