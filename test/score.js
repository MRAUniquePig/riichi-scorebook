const fs=require('fs'),a=require('assert');const h=fs.readFileSync(__dirname+'/../dist/index.html','utf8');
const c=h.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const {yakuHan,drawNeed,need,bests,payTxt,YK,HAN,apply,init,settle,replay,stats,defRule,PRE,base}=new Function(c+';return{yakuHan,drawNeed,need,bests,payTxt,YK,HAN,apply,init,settle,replay,stats,defRule,PRE,base}')();
const R={...defRule(4),kiri:false},s0=init(4,R),W=(p,han,fu=30)=>({p,han,fu}),ap=(r,s=s0,n=4,u=R)=>apply(s,r,n,u);
const eq=(x,y)=>a.deepStrictEqual(x,y);
eq(ap({type:'ron',w:[W(1,3)],loser:0}).d,[-3900,3900,0,0]);
eq(ap({type:'ron',w:[W(0,4)],loser:2}).d,[11600,0,-11600,0]);
eq(ap({type:'ron',w:[W(1,4)],loser:2}).d,[0,7700,-7700,0]);
eq(ap({type:'ron',w:[W(1,4)],loser:2},s0,4,{...R,kiri:true}).d,[0,8000,-8000,0]);
eq(ap({type:'tsumo',w:[W(1,3)]}).d,[-2000,4000,-1000,-1000]);
eq(ap({type:'tsumo',w:[W(0,1)]}).d,[1500,-500,-500,-500]);
eq(ap({type:'tsumo',w:[W(2,2,20)]}).d,[-700,-400,1500,-400]);
eq(ap({type:'ron',w:[W(3,3,25)],loser:1}).d,[0,-3200,0,3200]);
eq(ap({type:'tsumo',w:[W(0,13)]}).d,[48000,-16000,-16000,-16000]);
eq(ap({type:'ron',w:[W(1,26)],loser:0}).d,[-64000,64000,0,0]);
// honba+sticks, 头跳
let s={k:1,honba:2,sticks:1,sc:[25000,25000,25000,24000]};
let o=ap({type:'ron',w:[W(0,5),W(3,1)],loser:2,riichi:[0]},s);
eq(o.d,[-1000+8000,0,-8000-1000-600,1000+600+2000]);eq([o.st.k,o.st.honba,o.st.sticks],[2,0,0]);
o=ap({type:'draw',tenpai:[0],riichi:[0]});eq(o.d,[2000,-1000,-1000,-1000]);eq([o.st.k,o.st.honba,o.st.sticks],[0,1,1]);
o=ap({type:'draw',tenpai:[1,2,3]});eq(o.d,[-3000,1000,1000,1000]);eq([o.st.k,o.st.honba],[1,1]);
eq(ap({type:'draw',tenpai:[],nagashi:[1]}).d,[-4000,8000,-2000,-2000]);
o=ap({type:'chombo',p:1});eq(o.d,[4000,-8000,2000,2000]);eq(o.st.k,0);
const r3=defRule(3),t0={...init(3,r3),honba:1};
eq(ap({type:'tsumo',w:[W(1,5)]},t0,3,r3).d,[-4100,6200,-2100]);eq(ap({type:'ron',w:[W(1,5)],loser:2},t0,3,r3).d,[0,8200,-8200]);
eq(ap({type:'draw',tenpai:[0,1]},t0,3,r3).d,[1000,1000,-2000]);
eq(settle([42300,28100,18600,11000],defRule(4)).pt,[62.3,8.1,-21.4,-49]);
eq(settle([30000,30000,20000,20000],defRule(4)).pt,[30,30,-30,-30]);
// 随机守恒
for(let q=0;q<4000;q++){const n=q%2?4:3,ru=defRule(n);let st=init(n,ru);const rd=[];const x=m=>Math.floor(Math.random()*m);
 for(let i=0;i<14;i++){const ri=[...Array(n).keys()].filter(()=>x(4)==0),l=x(n),t=['ron','tsumo','draw','abort','chombo'][x(5)];let ws=[...Array(n).keys()].filter(p=>p!=l&&x(2)).map(p=>W(p,1+x(13)));if(!ws.length)ws=[W((l+1)%n,3)];
 const r={type:t,w:t=='tsumo'?[ws[0]]:ws,loser:l,p:l,riichi:ri,tenpai:ri,nagashi:x(5)?[]:[l]};rd.push(r);st=apply(st,r,n,ru).st;a.equal(st.sc.reduce((a,b)=>a+b)+st.sticks*1000,ru.start*n)}
 const f=[...st.sc];f[settle(f,ru).order[0]]+=st.sticks*1000;const pt=settle(f,ru).pt.reduce((a,b)=>a+b);a(Math.abs(pt)<.31,pt+'');stats([{mode:n,rule:ru,seats:['a','b','c','d'].slice(0,n),final:f,rounds:rd}])}

eq(yakuHan({yaku:['立直','平和','断幺九'],dora:1}),4);eq(yakuHan({yaku:['立直','平和','断幺九'],dora:4}),6);eq(yakuHan({yaku:['混一色','中'],open:true}),3);eq(yakuHan({yaku:['清一色','断幺九'],open:false,dora:3}),8);
eq(yakuHan({yaku:['国士无双'],dora:5}),13);eq(yakuHan({yaku:['大三元','字一色']}),26);eq(yakuHan({yaku:['立直'],dora:20}),13);eq(yakuHan({dora:3}),0);eq(yakuHan({yaku:['断幺九'],dora:9}),8);
a(new Set(YK.map(y=>y[0])).size==YK.length);
eq(payTxt({p:0,han:3,fu:40},'ron',0,4,R),'7,700');eq(payTxt({p:1,han:3,fu:40},'tsumo',0,4,R),'1,300/2,600');eq(payTxt({p:0,han:5,fu:30},'tsumo',0,4,R),'每家 4,000');
// 流局条件：三麻差 2,700、四麻差 2,900 只要对方没听；四麻差 3,500 要一人听牌；差 4,500 不行；对方立直了也不行
{const q=(sc,ri=[])=>{const n=sc.length,ru=defRule(n);return drawNeed({mode:n,rule:ru},{k:n*2-1,honba:0,sticks:0,sc},ri,0,1,r=>r==1)};
 eq([q([39200,41900,23900]),q([30000,32900,17100,20000]),q([30000,33500,16500,20000]),q([30000,34500,15500,20000]),q([30000,32900,17100,20000],[1])],['aim','aim','alone','',''])}
// 逆转条件：与穷举结果一致，且比它小的和牌都达不到
{const x=m=>Math.floor(Math.random()*m);for(let q=0;q<250;q++){const n=q%2?4:3,ru=defRule(n);let sc=[...Array(n)].map(()=>x(400)*100);const d=ru.start*n-sc.reduce((a,b)=>a+b);sc[0]+=d;const st={k:n*2-1,honba:x(3),sticks:0,sc},g={mode:n,rule:ru,len:'south'};
 for(let p=0;p<n;p++)for(const how of ['tsumo',(p+1)%n])for(const ok of [r=>r==1,r=>r<n]){const w=need(g,st,[],p,how,ok),go=(h,f)=>ok(settle(apply(st,{type:how=='tsumo'?'tsumo':'ron',w:[{p,han:h,fu:f}],loser:how},n,ru).st.sc,ru).rank[p]);
  if(w)a(go(w.han,w.fu));for(const h of [1,2,3,4,5,6,8,11,13,26])for(const f of [30,40,50,60,70])if(!w||base(h,f,ru.kiri)<base(w.han,w.fu,ru.kiri))a(!go(h,f),'smaller hand works')}}}
{const mk=(ts,f,id)=>({id,mode:4,len:'south',rule:R,seats:['a','b','c','d'],final:f,rounds:[{type:'ron',w:[W(1,13)],loser:0,riichi:[]}],ts,status:'done'}),b=bests([mk(1,[-7000,57000,25000,25000],'g1'),mk(2,[10000,50000,20000,20000],'g2')]);eq([b.hi.v,b.hi.g,b.w.v,b.w.id,b.lo.v,b.hand.v,b.ym.length,b.ym[0].g],[57000,'g1',2,'b',-7000,32000,2,'g2'])}
console.log('ok');
