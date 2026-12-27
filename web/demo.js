// 演示数据：六个朋友打了一个半月。每次打开都一样，只留在内存里，不会存进浏览器
window.demoData=()=>{
  let s=11;const M={},rnd=()=>(s=(s*16807)%2147483647)/2147483647,ri=n=>Math.floor(rnd()*n),pick=a=>a[ri(a.length)];
  const N=['小林','阿哲','老周','Mia','大鹏','南风'],SK=[1.04,1.12,1.05,1,.92,.95],now=Date.now(),D=864e5;N.forEach((name,i)=>M['players/p'+i]={name,ts:i+1});
  // 番数、符数、役种要对得上；第三项为真表示有副露
  const RON=[[1,30,['断幺九'],1],[1,40,['中'],1],[1,40,['立直'],0],[2,30,['立直','平和'],0],[2,25,['七对子'],0],[2,40,['对对和'],1],[2,30,['断幺九'],1,1],[3,30,['立直','平和','断幺九'],0],[3,40,['立直','断幺九'],0,1],[3,30,['混一色','发'],1],[4,30,['立直','平和','三色同顺'],0],[5,30,['混一色','中'],1,2,'45678sNN|6s|kC s1s'],[5,30,['立直','一发','平和','断幺九'],0,1,'234567m345p2267s|8s'],[6,30,['清一色'],1,2,'4555678p|6p|k9p s1p'],[8,30,['立直','平和','清一色'],0,0,'1233455677899m|6m']];
  const TS=[[1,30,['门前清自摸和'],0],[2,30,['立直','门前清自摸和'],0],[2,30,['白'],1,1],[3,20,['立直','门前清自摸和','平和'],0],[3,30,['立直','门前清自摸和','断幺九'],0],[4,20,['立直','门前清自摸和','平和','断幺九'],0],[5,30,['立直','一发','门前清自摸和','断幺九'],0,1,'234m45667p33888s|8p'],[6,20,['立直','门前清自摸和','一气通贯','平和'],0,1,'123456789m34p55s|5p']];
  // 清一色换三种样子；同一种牌型再轮着换花色，看起来不重样
  const QI=[[6,30,['清一色','一气通贯'],1,1,'2344588s|6s|s1s s7s'],[6,30,['清一色','断幺九'],1,1,'3456788m|8m|s2m s4m']],sh=(t,k)=>t&&tlS(tlP(t.replace(/(\d)([mps])/g,(_,d,c)=>d+'mpsmp'['mps'.indexOf(c)+k%3])));
  const mk=(mode,id,ts,seats,len,stop)=>{const rule=defRule(mode),g={mode,len,rule,seats:seats.map(x=>'p'+x),rounds:[],ts,status:'live',note:''};let st=init(mode,rule),hb=0;
    for(let k=0;k<60&&!fin(g,replay(g));k++){if(stop!=null&&st.k>=stop)break;
      if(id=='g20'&&k==5&&Math.min(...st.sc)>=1000){const r={type:'abort',why:'四家立直',riichi:[0,1,2,3],note:''};g.rounds.push(r);st=apply(st,r,mode,rule).st;continue}
      const r={riichi:[],note:''},t=rnd(),wt=seats.map(x=>SK[x]*(.5+rnd())),w=wt.indexOf(Math.max(...wt));for(let p=0;p<mode;p++)if(p!=w&&rnd()<.16&&st.sc[p]>=1000)r.riichi.push(p);
      const ym=id=='g17'&&k==3;if(ym||t<.83){const tsu=!ym&&t>.5,q=pick(tsu?TS:RON),v=+id.slice(1)+k||0,n3=mode==3,[han,fu,yaku,open,dora,tl]=ym?[13,30,['国士无双'],0,0,'19m19p19sESWNPFF|C']:n3&&q[2].includes('三色同顺')?[4,30,['立直','平和','断幺九','一杯口'],0]:!n3&&q[2][0]=='清一色'&&v%3?QI[v%3-1]:q,tm=ym?tl:sh(tl,v+k);if(yaku.includes('立直')){if(st.sc[w]<1000){k--;continue}r.riichi.push(w)}
        const x={p:w,han,fu,yaku,...(tm&&!(n3&&/[2-8]\d*m|s\d/.test(tm))?{tl:tm}:{}),...(open?{open:true}:{}),...(dora?{dora}:{})};if(tsu)Object.assign(r,{type:'tsumo',w:[x]});else{const l=seats.map((x,i)=>i==w?-1:rnd()/SK[x]);Object.assign(r,{type:'ron',w:[x],loser:l.indexOf(Math.max(...l))})}}
      else Object.assign(r,{type:'draw',tenpai:[...new Set([...r.riichi,...seats.map((_,i)=>i).filter(()=>rnd()<.4)])],nagashi:[]});
      r.riichi.sort();g.rounds.push(r);st=apply(st,r,mode,rule).st;hb=Math.max(hb,st.honba)}
    if(stop==null){const sc=[...st.sc];sc[settle(sc,rule).order[0]]+=st.sticks*1000;g.final=sc;g.status='done'}else g.ri=[];M['games/'+id]=g;return hb<4&&g.rounds.length>4};
  const mix=n=>[0,1,2,3,4,5].map(x=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]);
  let i=0;for(const d of[44,40,37,30,26,23,16,12,9,5,2]){const t=new Date(now-d*D);t.setHours(19,40+ri(15),0,0);const c=2+ri(3);for(let j=0;j<c;j++,i++){const a=[d==26?3:4,'g'+i,+t+j*(58+ri(14))*6e4,mix(d==26?3:4),rnd()<.85?'south':'east'];for(let q=0;q<30&&!mk(...a);q++);}}
  for(let q=0;q<80;q++){mk(4,'live',now-35*6e4,[3,2,4,1],'south',5);const g=M['games/live'];let st=init(4,g.rule);for(const r of g.rounds)st=apply(st,r,4,g.rule).st;
    if(st.k==5&&st.honba<2&&!st.sticks&&Math.min(...st.sc)>12000&&Math.max(...st.sc)<44000&&g.rounds.length>5)break}
  // 一场任务麻将
  const T4=(p,han,fu,yaku,open)=>({p,han,fu,yaku,...(open?{open}:{})}),ro=(loser,w,riichi=[])=>({type:'ron',loser,w:[w],riichi,note:''}),zi=(w,riichi=[])=>({type:'tsumo',w:[w],riichi,note:''}),dr=tenpai=>({type:'draw',tenpai,nagashi:[],riichi:[],note:''}),t4=new Date(now-4*D);t4.setHours(20,10,0,0);
  const tg={mode:4,len:'south',task:[...TASK],rule:defRule(4),seats:['p1','p3','p0','p4'],ts:+t4,note:'',status:'done',rounds:[ro(1,T4(2,3,40,['立直','三色同顺']),[2]),ro(0,T4(1,2,25,['七对子'])),dr([0,3]),zi(T4(0,1,30,['一气通贯'],true)),ro(2,T4(3,2,30,['混全带幺九','中'],true)),ro(0,T4(2,1,30,['混全带幺九'],true)),zi({...T4(1,5,30,['立直','一发','门前清自摸和','断幺九']),dora:1},[1]),ro(3,T4(0,3,25,['立直','七对子']),[0]),ro(2,T4(1,4,40,['对对和','三暗刻'],true)),dr([0,1,2]),zi(T4(0,3,50,['三暗刻','白'],true))]};
  tg.final=[...replay(tg).st.sc];M['games/task']=tg;
  return M};
