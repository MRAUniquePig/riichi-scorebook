// 核对“按牌算番”（core.js 的 handY）：用另一种写法重算一遍，随机摆牌逐手比对。node test/hand.js 种子 手数
const fs=require('fs'),h=fs.readFileSync(__dirname+'/../dist/index.html','utf8'),core=h.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const{handY,waitH,tlS,tlOk,tlRe,SITY,yakuHan,YK,PRE,base,TN}=new Function(core+';return{handY,waitH,tlS,tlOk,tlRe,SITY,yakuHan,YK,PRE,base,TN}')(),R=PRE[4][0];
let sd=+process.argv[2]||7;const rnd=()=>(sd=sd*48271%2147483647)/2147483647,X=n=>Math.floor(rnd()*n),pk=l=>l[X(l.length)],P=p=>rnd()<p;
/* 另一种写法：牌用字符串，先把所有面子列出来，再逐组试能不能刚好用完；每个役按定义在“五组牌”上判断 */
const num=t=>t.length>1,yao=t=>!num(t)||'19'.includes(t[0]),up=(t,i)=>(+t[0]+i)+t[1];
function ways(l){if(l.length==2)return l[0]==l[1]?[[[l[0],l[1]]]]:[];const o=[],t=l[0],take=a=>{const r=[...l];for(const x of a){const i=r.indexOf(x);if(i<0)return null;r.splice(i,1)}return r};
  // 含第一张的面子，或者第一张是雀头
  const g=[[t,t,t]];if(num(t)&&t[0]<8)g.push([t,up(t,1),up(t,2)]);for(const a of g){const r=take(a);if(r)for(const w of ways(r))o.push([a,...w])}
  const r=take([t,t]);if(r){const three=l=>{if(!l.length)return[[]];const t=l[0],o=[];for(const a of[[t,t,t],...(num(t)&&t[0]<8?[[t,up(t,1),up(t,2)]]:[])]){const q=[...l];let ok=true;for(const x of a){const i=q.indexOf(x);if(i<0){ok=false;break}q.splice(i,1)}if(ok)for(const w of three(q))o.push([a,...w])}return o};for(const w of three(r))o.push([...w,[t,t]])}return o}
const srt=l=>[...l].sort((a,b)=>num(b)-num(a)||(num(a)?(a[1]<b[1]?-1:a[1]>b[1]?1:a[0]-b[0]):'ESWNPFC'.indexOf(a)-'ESWNPFC'.indexOf(b)));
function mine({h,w,m,ts,rw,sw,ex,dora}){ // h、w 是字符串牌；m：[[牌…],门清?]
  const W='ESWN',con=srt([...h,w]),all=[...con,...m.flatMap(x=>x[0])],op=m.some(x=>!x[1]),o=[],EY=ex,put=(y,k,f)=>{const D=y=>YK.find(q=>q[0]==y);if(k.length)return o.push({y:k,f:30,b:base(13*k.reduce((a,x)=>a+D(x)[1]/13,0),30)});if(y.length){const v={yaku:y,open:op,dora};o.push({y,f,b:base(yakuHan(v,R),f)})}else o.push(0)};
  const gen=(y,k)=>{if(all.every(t=>!yao(t)))y.push('断幺九');const n=new Set(all.filter(num).map(t=>t[1])),z=all.some(t=>!num(t));if(n.size==1)y.push(z?'混一色':'清一色');if(!n.size)k.push('字一色');if(all.every(yao)&&n.size)z?y.push('混老头'):k.push('清老头');if(all.every(t=>'2s3s4s6s8sF'.includes(t)&&t!='s'))k.push('绿一色');if(ts&&!op)y.push('门前清自摸和')};
  const ky=EY.filter(x=>/^[天地]和$/.test(x)),ny=EY.filter(x=>!/^[天地]和$/.test(x));
  if(!m.length&&con.every(yao)&&new Set(con).size==13)put([],[...ky,h.length==new Set(h).size?'国士无双十三面':'国士无双']);
  if(!m.length&&new Set(con).size==7&&con.every((t,i)=>con[i^1]==t)){const y=[...ny,'七对子'],k=[...ky];gen(y,k);put(y,k,25)}
  for(const g of ways(con)){const pair=g[g.length-1][0],sets=g.slice(0,-1);
    g.forEach((q,i)=>{if(!q.includes(w))return;if(g.findIndex((z,j)=>z.join()==q.join()&&j<i)>=0)return;
      const T=[...sets.map((s,j)=>({s,dark:!(j==i&&!ts&&s[0]==s[1])})),...m.map(x=>({s:x[0],dark:x[1]}))],tri=T.filter(x=>x.s[0]==x.s[1]),run=T.filter(x=>x.s[0]!=x.s[1]),y=[...ny],k=[...ky];gen(y,k);
      const hd=tri.map(x=>x.s[0]),dn=tri.filter(x=>x.dark).length,gn=tri.filter(x=>x.s.length==4).length,V=['P','F','C',W[rw],W[sw]];
      let f=20;for(const x of tri)f+=2*(yao(x.s[0])?2:1)*(x.dark?2:1)*(x.s.length==4?4:1);for(const v of V)if(v==pair)f+=2;
      const only=i==g.length-1||q[0]!=q[1]&&(w==q[1]||w==q[2]&&q[0][0]=='1'||w==q[0]&&q[2][0]=='9');if(only)f+=2;const flat=f==20&&!op;if(flat)f=ts?20:30;else{if(ts)f+=2;else if(!op)f+=10;f=Math.max(30,Math.ceil(f/10)*10)}
      if(dn==4)k.push(i==g.length-1?'四暗刻单骑':'四暗刻');const c3=['P','F','C'].filter(x=>hd.includes(x)).length,c4=[...W].filter(x=>hd.includes(x)).length;if(c3==3)k.push('大三元');if(c4==4)k.push('大四喜');if(c4==3&&W.includes(pair))k.push('小四喜');if(gn==4)k.push('四杠子');
      if(!m.length&&con.every(t=>num(t)&&t[1]==con[0][1])){const s=con.map(t=>t[0]).join('');if(/^1112?.*999$/.test(s)&&[...'2345678'].every(d=>s.includes(d)))k.push(srt(h).map(t=>t[0]).join('')=='1112345678999'?'纯正九莲宝灯':'九莲宝灯')}
      if(flat)y.push('平和');if(hd.includes(W[rw]))y.push('场风');if(hd.includes(W[sw]))y.push('自风');if(hd.includes('P'))y.push('白');if(hd.includes('F'))y.push('发');if(hd.includes('C'))y.push('中');if(c3==2&&'PFC'.includes(pair))y.push('小三元');
      const rs=run.map(x=>x.s[0]).sort();if(!op){const d=JSON.stringify(rs),two=rs.length==4&&rs[0]==rs[1]&&rs[2]==rs[3];if(two)y.push('二杯口');else if(rs.some((x,j)=>x==rs[j+1]))y.push('一杯口')}
      for(const[nm,l]of[['三色同顺',rs],['三色同刻',hd.filter(num)]])if([...'123456789'].some(d=>l.includes(d+'m')&&l.includes(d+'p')&&l.includes(d+'s')))y.push(nm);
      if([...'mps'].some(c=>rs.includes('1'+c)&&rs.includes('4'+c)&&rs.includes('7'+c)))y.push('一气通贯');if(tri.length==4)y.push('对对和');if(dn==3)y.push('三暗刻');if(gn==3)y.push('三杠子');
      if(run.length&&yao(pair)&&T.every(x=>x.s.some(yao)))y.push(all.every(num)?'纯全带幺九':'混全带幺九');put(y,k,f)})}
  if(!o.length)return null;const g=o.filter(Boolean);return g.length?g.sort((a,b)=>b.b-a.b)[0]:{no:1}}
const ix=t=>TN.indexOf(t),bad=[];let n=0,won=0,nwait=0,nre=0;const N=+process.argv[3]||12000,cnt={};
for(let it=0;it<N&&bad.length<6;it++){
  // 随机挑四组加一对，偏向同一花色、带幺、字牌，好凑出各种大牌
  const st=pk([0,0,0,1,2,3,4,5,6,7,8]),suit=pk([...'mps']),used={},ok=l=>l.every(t=>(used[t]||0)+l.filter(x=>x==t).length<=4)&&(l.forEach(t=>used[t]=(used[t]||0)+1),true),hon=()=>pk([...'ESWNPFC']);
  const tile=()=>st==1?1+X(9)+suit:st==2?P(.45)?hon():1+X(9)+suit:st==3?P(.4)?hon():pk(['1','9'])+pk([...'mps']):st==4?hon():st==5?pk(['2s','3s','4s','6s','8s','F']):st==6?pk(['1','9'])+pk([...'mps']):P(.2)?hon():1+X(9)+pk([...'mps']);
  const rp=pk([.1,.35,.9]),sets=[];let g=0;while(sets.length<4&&g++<200){const t=tile();let l;if(num(t)&&t[0]<8&&!P(rp)&&st!=6)l=[t,up(t,1),up(t,2)];else l=P(.15)?[t,t,t,t]:[t,t,t];if(st==8&&sets.length&&num(l[0])&&P(.6)){const q=sets[0][0];if(num(q))l=sets[0].map(x=>x[0]+pk([...'mps']))[0]&&sets[0].map(x=>num(x)?x[0]+'mps'[sets.length%3]:x)}if(st==5&&!l.every(t=>['2s','3s','4s','6s','8s','F'].includes(t)))continue;if(ok(l))sets.push(l)}
  let p;g=0;do p=tile();while(!ok([p,p])&&g++<50);if(sets.length<4||g>49)continue;let m=[],h=[p,p],mp=pk([0,0,.3,.8]);for(const s of sets)if(s.length==4)m.push([s,P(.5)]);else if(P(mp))m.push([s,false]);else h.push(...s);
  if(P(.12)&&!m.length&&st<3){const q=[];while(q.length<7){const t=tile();if(!q.includes(t))q.push(t)}h=q.flatMap(t=>[t,t])}else if(P(.02)){h=[...TN.filter(yao),pk(TN.filter(yao))];m=[]}else if(P(.01)){h=[...'1112345678999',pk([...'123456789'])].map(d=>d+suit);m=[]}
  h=h.map(t=>[rnd(),t]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);const w=h.pop();if(P(.15))h[X(h.length)]=pk(TN);if([...h,w,...m.flatMap(x=>x[0])].some((t,_,l)=>l.filter(x=>x==t).length>4))continue;
  const ts=P(.5),op=m.some(x=>!x[1]),kan=m.some(x=>x[0].length==4),ex=[...(!op&&P(.4)?['立直',...(P(.3)?['一发']:[])]:[]),...(P(.1)?[ts?(kan&&P(.5)?'岭上开花':'海底摸月'):'河底捞鱼']:[]),...(ts&&!m.length&&P(.01)?['天和']:[])],q={h,w,m,ts,rw:X(4),sw:X(4),ex,dora:P(.5)?X(4):0};
  const a=mine(q),b=handY({...q,h:h.map(ix),w:ix(w),m:m.map(([s,d])=>({k:s.length==4?d?'a':'g':s[0]==s[1]?'k':'s',t:ix(s[0])}))},R),key=x=>!x?'不成形':x.no?'无役':x.b+' '+(x.b<2e3?(x.fu||x.f)+' ':'')+[...(x.yaku||x.y)].sort().join(' ');n++;
  if(b&&!b.no){won++;for(const y of b.yaku)cnt[y]=(cnt[y]||0)+1}
  if(key(a)!=key(b)&&!(a?.b==b?.b&&a?.b>=2e3))bad.push([srt(h).join(' ')+' + '+w,m.map(x=>x[0].join('')+(x[1]?'暗':'')).join(' '),ts?'自摸':'荣和','场'+q.rw+'自'+q.sw,'\n  另算 '+key(a),'\n  本页 '+key(b)].join(' '));
  // 记下以后补立直、取消立直、换人、换庄：照牌重算，要和从头算一样
  if(b&&!b.no&&P(.4)){const M=m.map(([s,d])=>({k:s.length==4?d?'a':'g':s[0]==s[1]?'k':'s',t:ix(s[0])})),v={p:0,han:b.han,fu:b.fu,yaku:b.yaku,open:b.open,dora:b.dora,tl:tlS({h:h.map(ix),w:ix(w),m:M})},ri=P(.5),o={ts,rw:X(4),sw:X(4),n:4},e0=b.yaku.filter(y=>SITY.includes(y)).map(y=>y=='天和'&&o.sw?'地和':y),e=ri?e0.includes('立直')?e0:['立直',...e0]:e0.filter(y=>!/立直|一发/.test(y));
    if(!tlOk(v,{ts,rw:q.rw,sw:q.sw,n:4},R))bad.push('记下的牌对不上 '+v.tl);const x=tlRe(v,o,R,ri),z=op&&ri?null:mine({...q,rw:o.rw,sw:o.sw,ex:e,dora:b.dora}),zk=!z||!(z.yaku||z.y)?.length?'没有':key(z),xk=x?key(x):'没有';nre++;if(xk!=zk&&!(x&&z&&x.b==z.b&&x.b>=2e3))bad.push(['重算 '+v.tl,ri?'立直':'',JSON.stringify(o),'\n  另算 '+zk,'\n  本页 '+xk].join(' '))}
  if(it%20==0&&h.length+m.length*3==13){const o={h:h.map(ix),m:m.map(([s,d])=>({k:s.length==4?d?'a':'g':s[0]==s[1]?'k':'s',t:ix(s[0])})),ts:true},f=[...h,...m.flatMap(x=>x[0])],x=TN.filter(t=>f.filter(y=>y==t).length<4&&mine({...q,w:t})).join(),y=waitH(o).map(t=>TN[t]).join();nwait++;if(x!=y)bad.push('听牌 '+srt(h).join(' ')+'：另算 '+x+'，本页 '+y)}}
// 图鉴里的例牌：该有的役都算得出来
const EXH=new Function('return '+h.match(/const EXH=(\{[\s\S]*?\});\n/)[1])(),ps=t=>{const o=[];let b=[];for(const c of t.replace(/[*_]/g,''))if(/\d/.test(c))b.push(c);else if(/[mps]/.test(c)){o.push(...b.map(d=>ix(d+c)));b=[]}else o.push(ix(c));return o};
for(const[y,[hd,md,w]]of Object.entries(EXH)){const m=md.split(' ').filter(Boolean).map(x=>{const l=ps(x).sort((a,b)=>a-b);return{k:l.length==4?x[0]=='_'?'a':'g':l[0]==l[1]?'k':'s',t:l[0]}}),kd=YK.find(q=>q[0]==y),f=ts=>handY({h:ps(hd),w:ps(w)[0],m,ts,rw:0,sw:1,ex:['立直','一发','两立直','岭上开花','抢杠','海底摸月','河底捞鱼','天和','地和'].includes(y)?[y]:[]},R);if(![f(true),f(false)].some(r=>r?.yaku?.includes(y)))bad.push('例牌 '+y+'：'+JSON.stringify([f(true)?.yaku,f(false)?.yaku]))}
if(bad.length){console.error(bad.join('\n'));process.exit(1)}
const miss=YK.map(y=>y[0]).filter(y=>!cnt[y]&&!['抢杠','两立直','地和'].includes(y));if(miss.length&&N>=12000)console.log('没碰到的役：'+miss.join(' '));
console.log(`按牌算番 ok：${n} 手（和了 ${won} 手），番、符、役和另一种算法一致；${nwait} 手听牌、${nre} 手换了场况重算也一致`);
