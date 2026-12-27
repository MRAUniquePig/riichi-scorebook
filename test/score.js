const fs=require('fs'),a=require('assert');const h=fs.readFileSync(__dirname+'/../dist/index.html','utf8');
const c=h.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const {tlS,tlP,tlOk,tlCx,tlFix,handY,reseat,endSc,gameIn,gameOut,qrCode,TASK,tkOf,tkEnd,tkStats,okTask,fuOk,fuLow,fuSum,oldRows,oldFit,oldMarks,oldDay,FU,fin,paoN,AB,yakuHan,drawNeed,need,bests,payTxt,YK,HAN,apply,init,settle,replay,parts,stats,defRule,PRE,base}=new Function(c+';return{tlS,tlP,tlOk,tlCx,tlFix,handY,reseat,endSc,gameIn,gameOut,qrCode,TASK,tkOf,tkEnd,tkStats,okTask,fuOk,fuLow,fuSum,oldRows,oldFit,oldMarks,oldDay,FU,fin,paoN,AB,yakuHan,drawNeed,need,bests,payTxt,YK,HAN,apply,init,settle,replay,parts,stats,defRule,PRE,base}')();
const ML=PRE[4][1],R={...ML,kiri:false},s0=init(4,R),W=(p,han,fu=30)=>({p,han,fu}),ap=(r,s=s0,n=4,u=R)=>apply(s,r,n,u);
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
// 整张点数表，照公开的符番表写死：闲家荣和、庄家荣和、闲家自摸（闲付，庄付）、庄家自摸；- 是不可能的番符，不足四格的后面都是满贯
for(const l of `20|- - - -|- - - -|- 400,700 700,1300 1300,2600|- 700 1300 2600
25|- 1600 3200 6400|- 2400 4800 9600|- - 800,1600 1600,3200|- - 1600 3200
30|1000 2000 3900 7700|1500 2900 5800 11600|300,500 500,1000 1000,2000 2000,3900|500 1000 2000 3900
40|1300 2600 5200|2000 3900 7700|400,700 700,1300 1300,2600|700 1300 2600
50|1600 3200 6400|2400 4800 9600|400,800 800,1600 1600,3200|800 1600 3200
60|2000 3900 7700|2900 5800 11600|500,1000 1000,2000 2000,3900|1000 2000 3900
70|2300 4500|3400 6800|600,1200 1200,2300|1200 2300
80|2600 5200|3900 7700|700,1300 1300,2600|1300 2600
90|2900 5800|4400 8700|800,1500 1500,2900|1500 2900
100|3200 6400|4800 9600|800,1600 1600,3200|1600 3200
110|3600 7100|5300 10600|- 1800,3600|- 3600`.split('\n')){const[f,...c]=l.split('|'),fu=+f;c.map(x=>x.split(' ')).forEach((x,j)=>[1,2,3,4].forEach(han=>{const v=x[han-1],ts=j>1,p=j%2?0:1;eq([l,han,j,fuOk(han,fu,ts)],[l,han,j,v!='-']);if(v=='-')return;
 const d=ap(ts?{type:'tsumo',w:[W(p,han,fu)]}:{type:'ron',w:[W(p,han,fu)],loser:2}).d,q=v?v.split(',').map(Number):[[8000],[12000],[2000,4000],[4000]][j];eq([l,han,ts?p?[-d[2],-d[0]]:[-d[2]]:[d[p]]],[l,han,q])}))}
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
eq(settle([42300,28100,18600,11000],ML).pt,[62.3,8.1,-21.4,-49]);
eq(settle([30000,30000,20000,20000],ML).pt,[30,30,-30,-30]);
// 得分取到 0.1：和整数算法一致，正负对称；同分平分出来的 0.05 往远离 0 的方向进。累加几百场，总分仍是各场之和
{const x=m=>Math.floor(Math.random()*m),T=(g,k)=>Math.sign(g)*Math.floor((2*Math.abs(g)+k)/(2*k));eq(settle([25100,25100,38000,11800],{start:25000,ret:28800,uma:[-5.6,14.9,-7.4,-1.9],tie:'split'}).pt.slice(0,2),[.1,.1]);
 for(let q=0;q<20000;q++){const n=q%2?4:3,u=[...Array(n)].map(()=>x(401)-200);u[n-1]-=u.reduce((a,b)=>a+b);const ru={start:25000,ret:25000+x(3)*2500,uma:u.map(v=>v/10),tie:q%3?'split':'seat'},sc=[...Array(n)].map(()=>25000+(x(7)-3)*100);sc[n-1]=25000*n-sc.slice(0,-1).reduce((a,b)=>a+b);
  const s=settle(sc,ru);sc.forEach((v,i)=>{const g=ru.tie=='split'?s.order.map((_,m)=>m).filter(m=>sc[s.order[m]]==v):[s.rank[i]-1];eq(Math.round(s.pt[i]*10),T((v-ru.ret)/100*g.length+g.reduce((a,m)=>a+u[m]+(m?0:(ru.ret-25000)*n/100),0),g.length)||0)})}
 const ru={...defRule(4),uma:[15.3,4.9,-5.1,-15.1]},gs=[...Array(400)].map(()=>{const f=[1,2,3].map(()=>x(500)*100);return{mode:4,rule:ru,seats:['a','b','c','d'],rounds:[],final:[...f,1e5-f.reduce((a,b)=>a+b)]}});for(const p of stats(gs))eq(p.pt,gs.reduce((a,g)=>a+Math.round(settle(g.final,ru).pt['abcd'.indexOf(p.id)]*10),0)/10)}
// 数符：k 是碰、暗刻、明杠、暗杠，各分中张和幺九
for(const[k,pr,wt,open,ts,f]of[[[0,0,0,0,0,0,0,0],0,0,0,0,30],[[0,0,0,0,0,0,0,0],0,0,0,1,20],[[0,0,0,0,0,0,0,0],0,0,1,0,30],[[0,0,0,0,0,0,0,0],0,0,1,1,30],[[0,0,0,0,0,0,0,0],2,0,0,1,30],[[0,0,0,0,0,0,0,0],4,1,0,0,40],
 [[1,0,1,0,0,0,0,0],0,1,0,0,40],[[0,0,0,1,0,0,0,0],0,0,0,0,40],[[0,0,0,0,0,0,0,1],0,0,0,1,60],[[0,0,0,0,0,0,0,1],0,0,0,0,70],[[0,0,0,0,0,2,0,0],0,0,1,0,60],[[2,0,0,0,0,0,0,0],0,0,1,0,30],[[0,0,0,2,0,0,0,1],4,1,0,0,90],[[0,0,0,0,0,0,0,3],4,1,0,0,110]])eq([k+'',pr,wt,open,ts,fuSum({k,pr,wt,open:!!open,ts:!!ts}).f],[k+'',pr,wt,open,ts,f]);
// 贴旧账：各种写法都认成一行一场
{const NOW=+new Date(2027,0,5,12),R=t=>oldRows(t,NOW).map(r=>[r.names?.join(' ')||'',(r.v||[]).join(' '),(r.day||[]).join('/')+(r.hm?' '+r.hm.join(':'):''),r.err||'']),one=(t,...w)=>eq(R(t),w);
 const A='小林 阿哲 老周 Mia',V='45000 30000 15000 10000';
 one('日期\t小林\t阿哲\t老周\tMia\t大鹏\n2026/12/1\t45,000\t30,000\t15,000\t10,000\t\n2026/12/1\t\t25000\t25000\t30000\t20000\n合计\t45000\t55000\t40000\t40000\t20000',[A,V,'2026/12/1',''],['阿哲 老周 Mia 大鹏','25000 25000 30000 20000','2026/12/1','']);
 one('小林 阿哲 老周 Mia\n45000 30000 15000 10000\n450 300 150 100',[A,V,'',''],[A,'450 300 150 100','','']);
 one('12月30日 小林 45000 阿哲 30000 老周 15000 Mia 10000\n1/2 小林45000 阿哲30000 老周15000 Mia10000\n小林：45000，阿哲：30000，老周：15000，Mia：10000',[A,V,'2026/12/30',''],[A,V,'2027/1/2',''],[A,V,'2027/1/2','']);
 one('12.1 周二\n1位 小林 +35.0\n',['','','2026/12/1','没认出名字和点数']);
 one('2026年12月1日 周二 20:30 小林 +35.0 阿哲 +10.0 老周 −15.0 Mia ▲30.0',[A,'35 10 -15 -30','2026/12/1 20:30','']);
 one('日期,小林,阿哲,老周,Mia\n2026-12-1,45000,30000,15000,10000\n2026-12-2,"45,000","30,000","15,000","10,000"\n2026-12-3,450,300,150,100\n2026-12-4,350,,350,350',[A,V,'2026/12/1',''],[A,V,'2026/12/2',''],[A,'450 300 150 100','2026/12/3',''],['小林 老周 Mia','350 350 350','2026/12/4','']);
 one('小林、阿哲、老周、Mia\n12.1 45.2 30 14.8 10\n1 45,000 30,000 15,000 10,000',[A,'45.2 30 14.8 10','2026/12/1',''],[A,V,'2026/12/1','']);
 one('12月战绩\n\n时间\t小 林\t阿哲\t老周\n2026/12/01 20:30\t40000\t35000\t30000\n\t１００\tx\t3',['小 林 阿哲 老周','40000 35000 30000','2026/12/1 20:30',''],['小 林 阿哲 老周','100  3','2026/12/1','“x”不是数']);
 one('小林 45000 阿哲 30000 老周 15000 小林 10000\n小林 阿哲 老周 Mia\n45000 30000 15000',['小林 阿哲 老周 小林',V,'','同一个人写了两次'],['','','','有 3 个数，名字有 4 个']);
 one('"时间"\t"类型"\t"局数"\t"座位"\t"雀士"\t"点数"\t"顺位"\t"得分"\t"备注"\n'+[['西','老周',45000],['东','小林',30000],['南','阿哲',15000],['北','Mia',10000]].map(([w,p,x],i)=>`"2026-12-01 20:30"\t"四麻"\t"东风"\t"${w}"\t"${p}"\t"${x}"\t"${i+1}"\t"\'+3"\t""`).join('\n'),['小林 阿哲 老周 Mia','30000 15000 45000 10000','2026/12/1 20:30','']);
 one('时间\t类型\t局数\t座位\t雀士\t点数\n'+[45000,30000,15000,10000,10000,20000,30000,40000].map((x,i)=>`2026-12-01\t四麻\t半庄\t\t${A.split(' ')[i%4]}\t${x}`).join('\n'),[A,V,'2026/12/1',''],[A,'10000 20000 30000 40000','2026/12/1','']);
 // 认错比认不出更糟：合计、星期、下午几点、跨年、备注、换了写法的数
 {const H='日期\t小林\t阿哲\t老周\tMia\n',NW=+new Date(2026,11,27,12),V2='30000 45000 10000 15000',G=(t,r=PRE[4][0],ro)=>{const l=oldRows(t,NW,ro),ok=l.filter(x=>!x.err),m=oldMarks(ok,r);return l.map(x=>{const k=m[ok.indexOf(x)],f=x.err||k?0:oldFit(x.v,r);return x.err?'✗':k=='dup'?'dup':k||f.err?'✗':(x.day||[]).join('/')+(x.hm?' '+x.hm.join(':'):'')+' '+x.names.map((_,i)=>f.final[f.o?f.o.indexOf(i):i]).join(' ')})},T=x=>x.replace(/ /g,'\t');
 for(const l of['合計','総計','總計','总分','トータル','通算','累積','计','总','总得分','本月合计','12月合计','合 计','12/1 合计','最终','合计得分','Total'])eq([l,G(H+T('12/1 +35 +10 -15 -30\n12/2 +35 -30 +10 -15\n')+l+T(' +70 -20 -5 -45'))],[l,['2026/12/1 '+V,'2026/12/2 45000 10000 30000 15000']]);
 eq(G(H+T('12/1 +35 +10 -15 -30\n12/2 +35 -30 +10 -15\n +70 -20 -5 -45')),['2026/12/1 '+V,'2026/12/2 45000 10000 30000 15000','✗']);
 eq(G(H+T('12/1 45000 30000 15000 10000\n12/2 30000 45000 10000 15000\n +45 +45 -45 -45')).at(-1),'✗');
 eq(G(H+T('12/1 45000 30000 15000 10000\n +35 +10 -15 -30\n12/2 +10 +35 -30 -15\n 30000 45000 10000 15000')),['2026/12/1 '+V,'dup','dup','2026/12/2 '+V2]);
 for(const[d,w]of[['12/2(六)'],['12/2（土）'],['2026/12/02(水)'],['12/2晚'],['2-Dec'],['1202'],['12/2①'],['12/2 第2场'],['12/2 周三'],['2026/12/2 下午8:30','2026/12/2 20:30'],['2026-12-02T20:30','2026/12/2 20:30'],['2026/12/2 8:30 PM','2026/12/2 20:30'],['十二月二号','✗'],['〃','2026/12/1']])eq([d,G(H+T('12/1 '+V+'\n')+d+'\t'+T(V2))[1]],[d,w=='✗'?w:(w||'2026/12/2')+' '+V2]);
 for(const[a,b]of[['10/3 11/7 12/5 1/9 2/6','2025/10/3 2025/11/7 2025/12/5 2026/1/9 2026/2/6'],['2025/10/3 11/7 12/5 2026/1/9','2025/10/3 2025/11/7 2025/12/5 2026/1/9'],['2/6 1/9 12/5 11/7','2026/2/6 2026/1/9 2025/12/5 2025/11/7'],['12/5 12/1 12/8','2026/12/5 2026/12/1 2026/12/8'],['1/9 12/5','2026/1/9 2026/12/5'],['12/20 12/29','2025/12/20 2025/12/29']])eq(G(H+a.split(' ').map(x=>x+'\t'+T(V)).join('\n')).map(x=>x.split(' ')[0]).join(' '),b);
 eq(G(H+T('12/10 45.2 30.1 14.9 9.8\n 5.3 48.2 30.1 16.4')),['2026/12/10 45200 30100 14900 9800','2026/12/10 5300 48200 30100 16400']);eq(G('小林\t阿哲\t老周\tMia\n'+T('12.1 45.3 30.2 12.4\n12/2 '+V)),[' 12100 45300 30200 12400','2026/12/2 '+V]);
 const N4=t=>oldRows(t,NW).map(x=>x.err?'✗':x.names.join(' ')+' '+x.v.join(' '));
 for(const t of['小林(东)45000 阿哲(南)30000 老周(西)15000 Mia(北)10000','小林 1着 45000 阿哲 2着 30000 老周 3着 15000 Mia 4着 10000','小林(请客) 45000 阿哲 30000 老周 15000 Mia 10000','小林45k 阿哲30k 老周15k Mia10k','小林4.5万 阿哲3万 老周1.5万 Mia1万','东 小林 45000 南 阿哲 30000 西 老周 15000 北 Mia 10000'])eq([t,N4(t)],[t,[A+' '+V]]);
 eq(N4('小林+40 阿哲0 老周-12 Mia-28'),[A+' 40 0 -12 -28']);eq(N4('小林 17800 阿哲0 老周 15400 Mia66800'),[A+' 17800 0 15400 66800']);eq(N4('小林 17800(-12.2) 阿哲0(-40) 老周15400(-4.6) Mia66800(+56.8)'),[A+' 17800 0 15400 66800']);eq(N4('小林 17800 阿哲0 22000 老周 15400 Mia44800')[0].split(' ')[1],'阿哲0');
 eq(G(T('序号 日期 星期 '+A+'\n1 3.14 周六 '+V+'\n2 4.3 周五 '+V2+'\n3  周五 '+V)),['2026/3/14 '+V,'2026/4/3 '+V2,'2026/4/3 '+V]);
 eq(G(H+T('昨天 +35 +10 -15 -30\n12/2 +35 -30 +10 -15\n +70 -20 -5 -45')),['✗','2026/12/2 45000 10000 30000 15000','✗']);eq(G(H+T('12/1 '+V+'\n12/2 '+V2+'\n +60 +40 -45 -55')).at(-1),'✗');eq(oldRows('小林45000(+35) 阿哲30000(+10) 老周15000(-15) Mia10000(-30)',NW)[0].p,[35,10,-15,-30]);eq(N4('小林45k阿哲30k老周15kMia10k'),['✗']);
 // 上面有一行写错，最底下没写“合计”的那行也不能当成一场
 eq(G('\t小林\t阿哲\t老周\tMia\n'+T('12/1 35 10 -15 -30\n12/2 10 35 -30 -14\n12/3 35 10 -15 -30\n 80 55 -60 -75')).map(x=>x=='✗'),[false,true,false,true]);eq(G('\t小林\t阿哲\t老周\tMia\n'+T('12/1 35 10 -15 -30\n12/2 10 35 x -15\n12/3 35 10 -15 -30\n 80 55 -60 -75\n 1 2 3 4')).map(x=>x=='✗'),[false,true,false,true,true]);
 eq(G('\t小林\t阿哲\t老周\tMia\n'+T('12/1 35 10 -15 -30\n 10 35 -30 -14\n 35 10 -15 -30\n 10 -15 35 -30')).map(x=>x=='✗'),[false,true,false,false]);
 {const h='\t小林\t阿哲\t老周\tMia\n',ok=t=>G(h+T(t)).map(x=>x=='✗'?0:1).join('');eq(ok('12/1 35 10 -15 -30\n12/2 10 35 -30 -14\n12/3 35 10 -15 -30\n 80 55 -60 -75\n12/8 -30 -15 10 35'),'10101');eq(ok('12/1 35 10 -15 -30\n 10 35 x -30\n -33 -12 35 10\n 12 33 5 -50'),'1010');
  eq(ok('12/1 35 10 -15 -30\n 10 35 -30 -14\n 10 35 -30 -15'),'101');eq(ok('12/1 45000 30000 15000 10000\n 45000 30000 15000 11000\n 70 20 -30 -60'),'100');eq(ok('12/1 35 10 -15 -30\n 10 35 x -30\n 35 10 -15 -30'),'101')}
 eq(G(A+'\n12/1 '+V+'\n今天 大家 都 很累\n12/2 '+V),['2026/12/1 '+V,'✗']);eq(G(A+'\n12/1 '+V+'\n大鹏 南风 小王 小李\n12/2 '+V,PRE[4][0],['大鹏']),['2026/12/1 '+V,'2026/12/2 '+V]);eq(N4('Summer Tom Jack Rose\n'+V),['Summer Tom Jack Rose '+V]);
 {const o=oldRows(H+T('12/1 +40')+'\t\t-12\t-28',NW)[0];eq([o.names+'',o.miss,o.err],['小林,老周,Mia',true,undefined])}eq(G(A+'\n+20000 +5000 -5000 -20000\n+203 -12 -58 -133'),[' 45000 30000 20000 5000',' 45300 23800 19200 11700'])}
 eq([oldDay('2/30',NOW),oldDay('26/12/1',NOW),oldDay('12/1/26',NOW),oldDay('20261201',NOW),oldDay('45000',NOW)],[null,[2026,12,1],[2026,12,1],[2026,12,1],null]);
 const F=(v,r=PRE[4][0])=>{const o=oldFit(v,r);return o.err||[o.final.join(' '),o.gap||0,!!o.pt]};
 eq(F([45000,30000,15000,10000]),[V,0,false]);eq(F([450,300,150,100]),[V,0,false]);eq(F([45,30,15,10]),[V,0,false]);eq(F([44000,30000,15000,10000]),[V,1000,false]);eq(F([45000,30000,15000,9500]),'合计 99,500，少 500');eq(F([45100,30000,15000,10000]),'合计 100,100，多 100');eq(F([35,10,-15,-31]),'得分加起来是 -1，应该是 0');
 // 三家同分平分马点，除不尽：124.4 和三个 −41.5，合计 −0.1，还是认得回来
 {const r=PRE[4].find(r=>r.name=='10-20'),f=[114400,-4800,-4800,-4800],o=oldFit(settle(f,r).pt,r);eq([o.err,o.final],[undefined,f]);a(oldFit([35,10,-15,-30.1],r).err)}
 // 得分倒推点数：随机的终局，写成得分再认回来
 for(const n of[4,3])for(const r of PRE[n])for(let t=0;t<300;t++){const c=[...Array(n-1)].map(()=>Math.floor(Math.random()*600-100)*100),f=[...c,r.start*n-c.reduce((a,b)=>a+b,0)],s=settle(f,r),o=oldFit(s.pt,r);if(Math.max(...s.pt.map(Math.abs))<.1)continue;eq([o.err,o.final,s.pt.map(x=>x).sort((a,b)=>b-a)],[undefined,[...f].sort((a,b)=>b-a),o.final&&settle(o.final,r).pt])}}
// 手动调整连场况一起改：打到一半才开始记
{const o=ap({type:'adj',d:[6200,-6300,-3000,2100],to:{k:5,honba:1,sticks:1}});eq(o.st,{k:5,honba:1,sticks:1,sc:[31200,18700,22000,27100]});eq(ap({type:'adj',d:[100,-100,0,0]},{...s0,k:3,honba:2,sticks:1}).st,{k:3,honba:2,sticks:1,sc:[25100,24900,25000,25000]});
 const g={mode:4,len:'south',rule:defRule(4),seats:['a','b','c','d'],rounds:[{type:'adj',d:[7000,-3000,-2000,-2000],to:{k:7,honba:0,sticks:0}}]};eq(fin(g,replay(g)),'');g.rounds.push({type:'ron',w:[W(0,1)],loser:1,riichi:[]});eq(fin(g,replay(g)),'end')}
// 换座位：一局里记到的人都跟着换，换回来和原来一样
{const r={type:'ron',w:[{p:1,han:3,fu:30,pao:3},{p:2,han:1,fu:30}],loser:0,riichi:[1,0],note:''},to=[2,0,1,3];
 eq(reseat(r,to),{type:'ron',w:[{p:0,han:3,fu:30,pao:3},{p:1,han:1,fu:30}],loser:2,riichi:[0,2],note:''});eq(reseat(reseat(r,to),[1,2,0,3]),r);
 eq(reseat({type:'adj',d:[100,200,300,-600],riichi:[]},to).d,[200,300,100,-600]);eq(reseat({type:'chombo',p:0,ri0:[1,3]},to),{type:'chombo',p:2,ri0:[0,3]});eq(reseat({type:'draw',tenpai:[0,3],nagashi:[1]},to),{type:'draw',tenpai:[2,3],nagashi:[0]})}
// 短链接：各种局写进去再读出来要一模一样；截断、改字要认出来；装不下的返回空。最后一条是发出去过的链接，永远要能打开
{const X=n=>Math.floor(Math.random()*n),pick=l=>l[X(l.length)],rtl=()=>{for(;;){const n=Array(34).fill(0),g=(t,k)=>{n[t]+=k;return n[t]>4},m=[];let bad=0;for(let q=X(5);q--;){const k=pick(['s','k','g','a']),t=k=='s'?X(3)*9+X(7):X(34);m.push({k,t});if(k=='s')bad|=g(t,1)|g(t+1,1)|g(t+2,1);else bad|=g(t,k=='k'?3:4)}if(bad)continue;const h=[];while(h.length<14-3*m.length){const t=X(34);if(n[t]<4){n[t]++;h.push(t)}}return tlS({h:h.slice(0,-1),w:h.at(-1),m})}},sub=(n,k)=>[...Array(n).keys()].sort(()=>Math.random()-.5).slice(0,k),nn=['小林','A','🀄老周','Mia-长一点的名字','é'];
 const rw=(p,n)=>({p,han:pick(HAN)[0],fu:pick(FU),...(X(2)?{yaku:sub(YK.length,1+X(6)).map(i=>YK[i][0])}:{}),...(X(3)?{}:{dora:1+X(9)}),...(X(3)?{}:{open:true}),...(X(9)?{}:{pao:(p+1)%n}),...(X(9)?{}:{tk:sub(5,1+X(3)).map(i=>TASK[i])}),...(X(3)?{}:{tl:rtl()})});
 for(let q=0;q<600;q++){const n=q%3?4:3,ru=pick([...PRE[n],{...PRE[n][0],name:'自定义',nofly:true,noab:true},{name:'自定义',start:30000,ret:30000,uma:n==4?[12.5,2.5,-5,-10]:[10,0,-10],tie:'split',kiri:true,dbl:false},{...PRE[n][0],goal:0}]),d=()=>{const v=[...Array(n)].map(()=>(X(400)-200)*100);return v};
  const rd=[...Array(X(20))].map(()=>{const b={riichi:sub(n,X(n+1)),note:X(5)?'':'备注🀄 x'},p=X(n);return pick([{type:'ron',...b,w:sub(n,1+X(n-1)).map(i=>rw(i,n)),loser:X(n)},{type:'tsumo',...b,w:[rw(p,n)]},{type:'draw',...b,tenpai:sub(n,X(n+1)),nagashi:X(4)?[]:[p]},{type:'abort',...b,...(X(2)?{why:pick([...AB[4],'别的'])}:{})},{type:'chombo',...b,riichi:[],p,...(X(2)?{ri0:[0,2]}:{})},{type:'adj',...b,riichi:[],d:d(),...(X(2)?{to:{k:X(8),honba:X(5),sticks:X(5)}}:{})}])});
  const g={id:pick(['xmb4k2a9q1z7f','g_1-A']),mode:n,len:pick(['south','east']),rule:ru,seats:['a','b','c','d'].slice(0,n),rounds:rd,ts:1.7e12+X(1e11),note:X(2)?'':'下次再战',final:d(),...(n==4&&!X(4)?{task:TASK}:{}),...(X(3)?{}:{ns:true}),...(X(3)?{}:{nt:true})},p=sub(5,n).map(i=>nn[i]),s=gameIn(p,g);a(s,JSON.stringify(g));const o=gameOut(s);eq(o.p,p);eq(o.g.final,g.final);eq(o.g.rounds.length,rd.length);eq(o.g.rule.uma,ru.uma);eq(o.g.rounds.map(r=>r.w?.map(w=>w.tl||'')),rd.map(r=>r.w?.map(w=>w.tl||'')));eq([!!o.g.ns,!!o.g.nt],[!!g.ns,!!g.nt]);
  if(q<40)for(let i=0;i<s.length;i+=7){a.throws(()=>gameOut(s.slice(0,i)));a.throws(()=>gameOut(s.slice(0,i)+(s[i]=='A'?'B':'A')+s.slice(i+1)))}
  eq(gameIn(p,{...g,extra:1}),null);eq(gameIn(p,{...g,final:g.final.map(x=>x+50)}),null)}
 const o=gameOut('UJEVcD7PLiyx_VPIWAAao0DTWlha8NrEaNZkwnLiYvRuzIQ5HV7-9kIW-HSMeHiwSTOhKI8MAgjFAESEQqAAhiQjEpoKLwAE85RdilUV_Wrhc_TBQASBCpiI8G0QZw');eq(o.p,['小林','阿哲','老周','Mia']);eq([o.g.id,o.g.rounds.length,o.g.rule.name,o.g.final],["xmb4k2a9q1z7f",9,"雀魂段位场",[25100,6900,50000,18000]]);
 for(let n=1;n<=520;n+=9){const m=qrCode('x'.repeat(n));eq(m.length,17+4*((m.length-17)/4));a(m.length<=77)}eq(qrCode('x'.repeat(521)),null)}
// 随机守恒
for(let q=0;q<4000;q++){const n=q%2?4:3,ru=defRule(n);let st=init(n,ru);const rd=[];const x=m=>Math.floor(Math.random()*m);
 for(let i=0;i<14;i++){const ri=[...Array(n).keys()].filter(()=>x(4)==0),l=x(n),t=['ron','tsumo','draw','abort','chombo'][x(5)];let ws=[...Array(n).keys()].filter(p=>p!=l&&x(2)).map(p=>W(p,1+x(13)));if(!ws.length)ws=[W((l+1)%n,3)];
 const r={type:t,w:t=='tsumo'?[ws[0]]:ws,loser:l,p:l,riichi:ri,tenpai:ri,nagashi:x(5)?[]:[l]};rd.push(r);st=apply(st,r,n,ru).st;a.equal(st.sc.reduce((a,b)=>a+b)+st.sticks*1000,ru.start*n)}
 const f=[...st.sc];f[settle(f,ru).order[0]]+=st.sticks*1000;const pt=settle(f,ru).pt.reduce((a,b)=>a+b);a(Math.abs(pt)<.31,pt+'');
  {const g={mode:n,rule:ru,rounds:rd};for(const x of replay(g).h){const l=parts(g,x);l.forEach((q,p)=>{eq(q.reduce((a,y)=>a+y[1],0),x.d[p]);for(const[t,v]of q)if(/立直棒/.test(t))a(v>0&&v%1000==0)})}}
  const S=stats([{mode:n,rule:ru,seats:['a','b','c','d'].slice(0,n),final:f,rounds:rd}]),su=(p,k)=>Object.values(p.opp).reduce((a,o)=>a+o[k],0);for(const p of S){eq(su(p,'lp'),p.dp);eq(su(p,'g'),p.win-p.ts);for(const q of S)if(q!=p){eq(p.opp[q.id].gp,q.opp[p.id].lp);eq(p.opp[q.id].g,q.opp[p.id].l)}}}

// 拆开写的点数：1 本场、桌上 1 根，庄家放铳，两家和（头跳的那家收本场和供托）；自摸包牌；流局满贯
{const g=(...r)=>({mode:4,rule:defRule(4),rounds:r}),L=(...r)=>{const G=g(...r);return parts(G,replay(G).h.at(-1))},dr={type:'draw',tenpai:[0],nagashi:[],riichi:[0]};
 eq(L(dr,{type:'ron',loser:0,w:[W(1,3),W(3,2,40)],riichi:[1]}),[[['放铳',-6500],['1 本场',-300]],[['和牌',3900],['1 本场',300],['立直棒 2 根',2000],['自己立直',-1000]],[],[['和牌',2600]]]);
 eq(L({type:'tsumo',w:[W(0,2,40)],riichi:[]}),[[['庄家和牌',3900]],[['付',-1300]],[['付',-1300]],[['付',-1300]]]);eq(L({type:'draw',tenpai:[],nagashi:[1],riichi:[]}),[[['庄家付',-4000]],[['流局满贯',8000]],[['付',-2000]],[['付',-2000]]]);
 eq(L({type:'tsumo',w:[{p:1,han:13,fu:0,yaku:['大三元'],open:true,pao:2}],riichi:[]}),[[],[['和牌',32000]],[['包牌',-32000]],[]]);eq(L({type:'chombo',p:1,riichi:[]}),[[['收赔点',4000]],[['错和',-8000]],[['收赔点',2000]],[['收赔点',2000]]]);eq(L({type:'adj',d:[1000,-1000,0,0]}),null)}
// 改了第一局，庄家变了，后面照牌算的一局跟着新的自风重算；手动改过、和牌对不上的不动；只剩自风一个役的，番符不动、牌拿掉
{const rl=defRule(4),hd=(t,st,r,p)=>{const x=handY({...tlP(t),...tlCx(st,r,p,4)},rl);return{p,han:x.han,fu:x.fu,yaku:x.yaku,tl:t}},r0={type:'ron',loser:0,w:[W(2,2)],riichi:[]},ron={type:'ron',loser:3,riichi:[]},st=apply(init(4,rl),r0,4,rl).st,g=(a,w)=>({mode:4,rule:rl,rounds:[a,{...ron,w:[w]}]}),b0={...r0,loser:1,w:[W(0,2)]};
 const e=hd('234m567p34588sEE|E',st,ron,1);eq(e.yaku,['场风','自风']);const f=tlFix(g(r0,e),g(b0,e),0);eq([f.ch,f.g.rounds[1].w[0].yaku,f.g.rounds[1].w[0].han,f.g.rounds[1].w[0].tl],[[[1,'w']],['场风'],1,e.tl]);
 const m={...e,han:3};eq(tlFix(g(r0,m),g(b0,m),0),{g:g(b0,m),ch:[]});const s=hd('234m567p34588sSS|S',st,ron,2);eq(s.yaku,['自风']);eq(tlFix(g(r0,s),g(b0,s),0),{g:g(b0,s),ch:[[1,'n']]});eq(tlFix(g(r0,e),g({...r0,w:[W(2,3)]},e),0).ch,[])
 const y2={...ron,w:[{p:1,han:26,fu:30,yaku:['四暗刻单骑']}]},M=PRE[4].find(p=>!p.dbl),z=tlFix({mode:4,rule:rl,rounds:[y2]},{mode:4,rule:M,rounds:[y2]});eq([z.ch,z.g.rounds[0].w[0].han],[[[0,'r']],13]);
 const P={mode:4,rule:rl,rounds:[{type:'ron',loser:0,riichi:[],w:[{p:1,han:13,fu:30,yaku:['大三元'],open:true,pao:2},W(2,2)]}]};eq(parts(P,replay(P).h[0])[2],[['和牌',2000],['包牌',-16000]])}

eq(yakuHan({yaku:['立直','平和','断幺九'],dora:1}),4);eq(yakuHan({yaku:['立直','平和','断幺九'],dora:4}),6);eq(yakuHan({yaku:['混一色','中'],open:true}),3);eq(yakuHan({yaku:['清一色','断幺九'],open:false,dora:3}),8);
eq(yakuHan({yaku:['国士无双'],dora:5}),13);eq(yakuHan({yaku:['大三元','字一色']}),26);eq(yakuHan({yaku:['立直'],dora:20}),13);eq(yakuHan({dora:3}),0);eq(yakuHan({yaku:['断幺九'],dora:9}),8);
// 混老头、小三元必带的役没点上也算，点上了不重复算
eq([['混老头'],['混老头','对对和'],['混老头','七对子'],['小三元'],['小三元','白'],['小三元','白','中'],['混一色','小三元']].map(yaku=>yakuHan({yaku,open:!yaku.includes('七对子')})),[4,4,4,4,4,4,6]);
// 役种决定的最低符数
eq([[['对对和'],true],[['对对和'],false],[['三暗刻'],false],[['立直','三暗刻'],false,true],[['混老头'],false],[['三杠子'],false],[['小三元'],true],[['断幺九'],false],[['立直'],false,true]].map(([yaku,ts,shut])=>fuLow({yaku},ts,shut)),[40,30,40,50,40,50,40,30,40]);
// 四麻的岭上开花一定开过杠：门清至少一组暗杠，副露至少一组明杠；三麻可能是拔北
eq([[['立直','门前清自摸和','岭上开花'],0,1],[['立直','门前清自摸和','岭上开花','白'],0,1],[['岭上开花','白'],1],[['岭上开花','断幺九'],1],[['立直','门前清自摸和','岭上开花'],0,1,3],[['三暗刻','混全带幺九'],1],[['三暗刻','三杠子'],1],[['三色同刻','混全带幺九'],1]].map(([yaku,open,shut,n])=>fuLow({yaku,open:!!open},true,!!shut,n)),[40,50,40,30,30,50,80,40]);
// M 联赛、WRC：没有累计役满，有人低于 0 点也打完；同分一位平分剩下的立直棒
{const M=PRE[4][1],q={yaku:['清一色','立直'],dora:6};eq([yakuHan(q,M),yakuHan(q,defRule(4)),yakuHan({yaku:['国士无双']},M)],[11,13,13]);
 const g=(rule,sc,sticks)=>[{mode:4,len:'south',rule,rounds:[]},{st:{k:5,honba:0,sticks,sc},h:[]}];
 eq([fin(...g(M,[-100,50100,25000,25000],0)),fin(...g(defRule(4),[-100,50100,25000,25000],0))],['','bust']);
 eq(endSc(...g(M,[34500,34500,15500,13500],2)),[35500,35500,15500,13500]);eq(endSc(...g(M,[33000,33000,33000,0],1)),[33400,33300,33300,0]);eq(endSc(...g(defRule(4),[34500,34500,15500,13500],2)),[36500,34500,15500,13500])}
a(new Set(YK.map(y=>y[0])).size==YK.length);
eq(payTxt({p:0,han:3,fu:40},'ron',0,4,R),'7,700');eq(payTxt({p:1,han:3,fu:40},'tsumo',0,4,R),'1,300/2,600');eq(payTxt({p:0,han:5,fu:30},'tsumo',0,4,R),'每家 4,000');
// 流局条件：三麻差 2,700、四麻差 2,900 只要对方没听；四麻差 3,500 要一人听牌；差 4,500 不行；对方立直了也不行；第三家立直时，两人听牌的 1,500 够不够单独算
{const q=(sc,ri=[],G=0)=>{const n=sc.length,ru=defRule(n);return drawNeed({mode:n,rule:ru,len:'south'},{k:n*2-1,honba:0,sticks:0,sc},ri,0,1,(r,x)=>r==1&&x>=G)};
 eq([q([39200,41900,23900]),q([30000,32900,17100,20000]),q([30000,33500,16500,20000]),q([30000,34500,15500,20000]),q([30000,32900,17100,20000],[1]),q([28600,28700,25300,17400],[2],30000)].map(q=>q&&(q.k||'')+q.but),['aim','aim','alone1',null,null,'alone'])
 // 四麻三家听牌时，没听的一个人付 3,000：第三家立直，也能靠“只有对方没听”翻过来
 eq(drawNeed({mode:4,rule:defRule(4),len:'south'},{k:7,honba:0,sticks:0,sc:[1700,22000,36500,39800]},[0],2,3,(r,x)=>r==1&&x>=30000),{k:'',but:[3]})}
// 逆转条件：与穷举结果一致，且比它小的和牌都达不到
{const x=m=>Math.floor(Math.random()*m);for(let q=0;q<250;q++){const n=q%2?4:3,ru=defRule(n);let sc=[...Array(n)].map(()=>x(400)*100);const d=ru.start*n-sc.reduce((a,b)=>a+b);sc[0]+=d;const st={k:n*2-1,honba:x(3),sticks:0,sc},g={mode:n,rule:ru,len:'south'};
 for(let p=0;p<n;p++)for(const how of ['tsumo',(p+1)%n])for(const ok of [r=>r==1,r=>r<n]){const w=need(g,st,[],p,how,ok),go=(h,f)=>ok(settle(apply(st,{type:how=='tsumo'?'tsumo':'ron',w:[{p,han:h,fu:f}],loser:how},n,ru).st.sc,ru).rank[p]);
  if(w)a(go(w.han,w.fu));for(const h of [1,2,3,4,5,6,8,11,13,26])for(const f of [30,40,50,60,70])if(!w||base(h,f,ru.kiri)<base(w.han,w.fu,ru.kiri))a(!go(h,f),'smaller hand works')}}}
{const mk=(ts,f,id)=>({id,mode:4,len:'south',rule:R,seats:['a','b','c','d'],final:f,rounds:[{type:'ron',w:[W(1,13)],loser:0,riichi:[]}],ts,status:'done'}),b=bests([mk(1,[-7000,57000,25000,25000],'g1'),mk(2,[10000,50000,20000,20000],'g2')]);eq([b.hi.v,b.hi.g,b.w.v,b.w.id,b.lo.v,b.hand.v,b.ym.length,b.ym[0].g],[57000,'g1',2,'b',-7000,32000,2,'g2'])}
// 雀魂规则
{const J=defRule(4),J3=defRule(3),K=(r,k=0,o={})=>apply({...init(4,J),k,...o},r,4,J),pt=sc=>settle(sc,J).pt;
 eq([J.name,J.start,J.goal,J.kiri,J3.start,J3.goal],['雀魂段位场',25000,30000,false,35000,40000]);
 eq(pt([42300,28100,18600,11000]),[32.3,8.1,-11.4,-29]);eq(settle([42300,34100,28600],J3).pt,[22.3,-.9,-21.4]);
 eq(pt([25000,25000,25000,25000]),[15,5,-5,-15]); // 同分按起家
 eq(K({type:'ron',w:[W(1,4)],loser:2}).d,[0,7700,-7700,0]);eq(K({type:'ron',w:[W(1,3,60)],loser:2}).d,[0,7700,-7700,0]); // 不切上
 // 四家立直：各出一根棒子，庄家连庄，本场加 1，没有听牌罚符
 let x=K({type:'abort',why:'四家立直',riichi:[0,1,2,3]},2,{honba:1,sticks:1});eq(x.d,[-1000,-1000,-1000,-1000]);eq([x.st.k,x.st.honba,x.st.sticks],[2,2,5]);
 x=apply(x.st,{type:'ron',w:[W(1,1)],loser:0,riichi:[]},4,J);eq(x.d,[-1600,6600,0,0]); // 下一局和牌的人全拿：1000 + 两本场 600 + 五根
 eq(AB[3].includes('四家立直'),false);
 // 两倍役满、叠加、累计
 eq(yakuHan({yaku:['大四喜','字一色','四暗刻单骑','天和']},J),78);eq(yakuHan({yaku:['国士无双十三面']},J),26);eq(yakuHan({yaku:['大四喜']},ML),13);eq(yakuHan({yaku:['清一色','立直'],dora:9},J),13);
 // 包牌
 const P=(y,han,p,pao,o={})=>({p,han,fu:30,yaku:y,open:true,pao,...o}),H={honba:1};
 eq(K({type:'ron',w:[P(['大三元'],13,1,3)],loser:2},0,H).d,[0,32300,-16000,-16300]);
 eq(K({type:'ron',w:[P(['大三元'],13,1,2)],loser:2},0,H).d,[0,32300,-32300,0]);
 eq(K({type:'tsumo',w:[P(['大三元'],13,1,3)]},0,H).d,[0,32300,0,-32300]);
 eq(K({type:'tsumo',w:[P(['大四喜'],26,0,2)]}).d,[96000,0,-96000,0]);
 eq(K({type:'tsumo',w:[P(['大三元','字一色'],26,1,3)]}).d,[-16000,64000,-8000,-40000]); // 只包大三元，字一色照常
 eq(K({type:'ron',w:[P(['大三元','字一色'],26,1,3)],loser:2}).d,[0,64000,-48000,-16000]);
 eq(paoN(P(['清一色'],13,1,3),J),0);
 // 一炮双响：本场归近的一家，那一家有人包就由他付
 eq(K({type:'ron',w:[P(['大三元'],13,1,3),W(2,2)],loser:0},0,H).d,[-18000,32300,2000,-16300]);
 // 终局、延长
 const F=(sc,k,r,b={},len='south',n=4)=>{const g={mode:n,len,rule:defRule(n)},st={k,honba:0,sticks:0,sc};return fin(g,{st,h:r?[{r,b:{k:b.k??k},wins:(r.w||[]).map(w=>({p:w.p}))}]:[]})};
 const dr=t=>({type:'draw',tenpai:t}),ts=p=>({type:'tsumo',w:[{p}]});
 eq(F([26000,25000,25000,24000],8,ts(1),{k:7}),'');eq(F([31000,24000,23000,22000],8,ts(0),{k:7}),'end');eq(F([30000,24000,24000,22000],9,ts(0),{k:8}),'end');eq(F([29900,24000,24000,22100],11,dr([1]),{k:11}),'');eq(F([29900,24000,24000,22100],12,dr([]),{k:11}),'end');
 // 延长里庄家连庄优先：别人够点也接着打，轮庄了或庄家自己是够点的一位才结束
 eq(F([26300,24100,19200,30400],8,dr([0,3]),{k:8}),'');eq(F([26300,24100,19200,30400],9,dr([3]),{k:8}),'end');eq(F([30400,24100,19200,26300],8,dr([0,3]),{k:8}),'yame');eq(F([30000,30000,20000,20000],9,ts(1),{k:9}),'');
 eq(F([28700,32600,6500,32200],4,{type:'ron',w:[{p:3},{p:0}],loser:2},{k:4},'east'),'');eq(F([24000,24000,22000,30000],11,ts(3),{k:11}),'yame');eq(F([24000,31000,22000,23000],11,ts(3),{k:11}),'');eq(F([26000,31000,21000,22000],8,{type:'abort'},{k:8}),'');eq(F([36000,41000,28000],6,ts(0),{k:6},'south',3),'');
 eq(F([20000,20000,20000,40000],7,ts(3)),'yame');eq(F([20000,20000,20000,40000],7,dr([3,1])),'yame');eq(F([20000,20000,20000,40000],7,dr([1]),{k:6}),'');eq(F([20000,20000,20000,40000],7,{type:'abort',why:'四家立直'}),'');
 eq(F([24000,24000,23000,29000],7,ts(3)),'');eq(F([35000,10000,20000,35000],7,ts(3)),''); // 不够点、同分但座位靠后，都接着打
 eq(F([0,30000,30000,40000],3,ts(3)),'');eq(F([-100,30100,30000,40000],3,ts(3)),'bust');
 eq(F([26000,25000,25000,24000],4,ts(1),{k:3},'east'),'');eq(F([31000,24000,23000,22000],4,ts(1),{k:3},'east'),'end');eq(F([26000,25000,25000,24000],8,ts(1),{k:7},'east'),'end');
 eq(F([39000,33000,33000],6,ts(1),{k:5},'south',3),'');eq(F([40000,33000,32000],6,ts(1),{k:5},'south',3),'end');eq(F([39000,33000,33000],9,ts(1),{k:8},'south',3),'end');
 // 以前开的对局没有 goal：打完就能结束，不自动延长
 eq(fin({mode:4,len:'south',rule:{...ML,goal:undefined}},{st:{k:8,sc:[26000,25000,25000,24000]},h:[]}),'end');
 // 逆转要算上必要点数
 const g={mode:4,len:'south',rule:J},st={k:7,honba:0,sticks:0,sc:[27000,26000,24000,23000]};eq(need(g,st,[],1,'tsumo',r=>r==1).han,1);const w=need(g,st,[],1,'tsumo',(r,x)=>r==1&&x>=J.goal);a(apply(st,{type:'tsumo',w:[w]},4,J).st.sc[1]>=30000)}
// 任务麻将：东、西一队，南、北一队
{const g=(rounds,x={})=>({mode:4,len:'south',rule:defRule(4),task:TASK,rounds,...x}),w=(p,yaku,x={})=>({p,han:2,fu:30,yaku,...x}),ron=(l,...ws)=>({type:'ron',loser:l,w:ws,riichi:[]}),E=r=>{const G=g(r),e=tkEnd(G,replay(G));return e&&{s:e.s,why:e.why}},C=r=>replay(g(r)).tk.map(l=>l.map(x=>x.t));
 eq(tkOf(w(0,['三色同顺','断幺九']),TASK),['三色同顺']);eq(tkOf(w(0,['混全带幺九','三色同顺']),TASK),['三色同顺','混全带幺九']);
 eq(tkOf({p:0,han:2,fu:25},TASK),['七对子']);eq(yakuHan({yaku:['七对子'],open:true}),0);eq(tkOf({p:0,han:5,fu:25},TASK),[]);eq(tkOf({p:0,han:3,fu:30,tk:['三暗刻']},TASK),['三暗刻']);
 for(const y of['纯全带幺九','混老头','四暗刻','二杯口'])eq(tkOf(w(0,[y]),TASK),[]); // 上位役不顶替
 eq(tkOf(w(0,['断幺九'],{tk:['三色同顺']}),TASK),[]); // 选过役种就以役种为准
 eq(tkOf(w(0,['大三元'],{han:13,tk:['混全带幺九']}),TASK),['混全带幺九']);
 // 两队各算各的，同一个任务不重复记；队友放铳也算
 eq(C([ron(1,w(0,['三色同顺'])),ron(0,w(2,['三色同顺'])),ron(0,w(1,['三色同顺'])),ron(3,w(1,['七对子'],{fu:25}))]),[['三色同顺'],['三色同顺','七对子']]);
 const five=[ron(1,w(0,['三色同顺','混全带幺九'])),ron(3,w(2,['一气通贯'])),ron(1,w(0,['三暗刻']))];
 eq(E(five),null);eq(E([...five,ron(3,w(2,['七对子'],{fu:25}))]),{s:0,why:'clear'});eq(fin(g(five),replay(g(five))),'');
 // 正好 0 点也算没点了，对面赢
 const adj=d=>({type:'adj',d});eq(E([adj([-25000,25000,0,0])]),{s:1,why:'bust'});eq(E([adj([0,-25100,25100,0])]),{s:0,why:'bust'});eq(E([adj([-24900,24900,0,0])]),null);
 // 过完任务的同时队友没点了，平手；两队同时有人没点了也是平手
 eq(E([...five,adj([0,0,20100-replay(g(five)).st.sc[2]-20100+100,replay(g(five)).st.sc[2]-100]),{type:'tsumo',w:[w(0,['七对子'],{han:3,fu:25})],riichi:[]}]),{s:-1,why:'both'});
 eq(E([adj([-25000,-25000,50000,0])]),{s:-1,why:'both'});
 // 分出胜负后又多记的不改变结果；紧跟着的手动调整算更正
 const won=[...five,ron(3,w(2,['七对子'],{fu:25}))];eq(E([...won,ron(1,w(0,['断幺九'])),adj([-90000,90000,0,0])]),{s:0,why:'clear'});
 eq(replay(g([...won,ron(0,w(1,['一气通贯']))])).tk[1],[]);eq(E([adj([-25000,25000,0,0]),adj([100,-100,0,0])]),null);
 // 没有最后一局：打完南四回到东一，点数接着算
 const k8=[...Array(8)].map(()=>({type:'draw',tenpai:[],nagashi:[],riichi:[]})),R=replay(g(k8));eq([R.st.k,R.st.lap,R.st.honba,fin(g(k8),R)],[0,1,8,'']);
 const s=tkStats([g([...five,ron(3,w(2,['七对子'],{fu:25}))],{seats:['a','b','c','d']})]);eq(s.map(p=>[p.id,p.w,p.l,p.c]),[['a',1,0,3],['c',1,0,2],['b',0,1,0],['d',0,1,0]]);
 a(okTask(null)&&okTask(TASK)&&!okTask(['断幺九'])&&!okTask('x')&&!okTask(['三暗刻','三暗刻']))}
// 点出来的牌：读回来再写还是一样；张数不对、超过四张、乱写的都不认；役、番、符改过就对不上
{const o=tlP('234m44556p88s|6p|kC');eq(o,{h:[1,2,3,12,12,13,13,14,25,25],w:14,m:[{k:'k',t:33}]});eq(tlS(o),'234m44556p88s|6p|kC');
 for(const x of['234m445566p4588s||','234m445566p458s|3s|','','x',null,5,{},'1m','1111m2345678999m|1m','11112345678999m|1m','234m44556p88s|6p|kX','234m44556p88s|6p|s8m','EEE|E|kE kP kF','234m44556p88s|6p|zC','<img>|1m|'])eq(tlP(x),null);
 const w={yaku:['中'],han:1,fu:30,open:true,tl:'234m44556p88s|6p|kC'},f={ts:false,rw:0,sw:1,n:4},R=PRE[4][0];a(tlOk(w,f,R));a(!tlOk({...w,han:2},f,R));a(!tlOk({...w,fu:40},f,R));a(!tlOk({...w,yaku:['发']},f,R));a(!tlOk({...w,open:false},f,R));a(tlOk({...w,dora:2,han:3},f,R));a(!tlOk({...w,tl:'?'},f,R))}
console.log('ok');
