// 模拟数据：6 位雀士、26 场四麻、4 场三麻、1 场进行中
{let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,ri=n=>Math.floor(rnd()*n);
const N=location.search.includes('longnames')?['小林健太郎同学','阿哲','Alexander Wang','Mia','大鹏展翅九万里','南风']:['小林','阿哲','老周','Mia','大鹏','南风'];N.forEach((n,i)=>M['players/p'+i]={name:n,ts:i+1});
const now=Date.now(),D=864e5;
const mk=(mode,i,ts,live)=>{const rule=defRule(mode),len=live||rnd()<.8?'south':'east',seats=[0,1,2,3,4,5].map(x=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).slice(0,mode).map(x=>'p'+x[1]);
 const g={mode,len,rule,seats,rounds:[],ts,status:'live',note:''};let st=init(mode,rule),lim=mode*(len=='east'?1:2);
 for(let k=0;k<30&&st.k<lim&&!st.sc.some(x=>x<0);k++){if(live&&(location.search.includes('last')?st.k>=lim-1:st.k>=4))break;const t=rnd(),r={riichi:[],note:''};for(let p=0;p<mode;p++)if(rnd()<.18&&st.sc[p]>=1000)r.riichi.push(p);
  const han=[1,1,2,2,3,3,3,4,4,5,5,6,8,13][ri(rnd()<.06?14:12)],w=ri(mode);
  if(t<.45){let l=ri(mode);if(l==w)l=(l+1)%mode;Object.assign(r,{type:'ron',w:[{p:w,han,fu:[30,40,30,50][ri(4)],...(han==3?{yaku:['立直','平和','断幺九']}:han==5?{yaku:['混一色','中','发'],open:true}:han==13?{yaku:[['国士无双','四暗刻','大三元'][i%3]]}:han==2?(k%2?{yaku:['七对子']}:{yaku:['断幺九','三色同顺'],open:true}):han==4&&k%2?{yaku:['一气通贯','立直','中']}:{})}],loser:l})}
  else if(t<.8)Object.assign(r,{type:'tsumo',w:[{p:w,han,fu:[30,40][ri(2)],...(han==13?{yaku:['大三元']}:{})}]});
  else Object.assign(r,{type:'draw',tenpai:[...new Set([...r.riichi,...(rnd()<.6?[ri(mode)]:[])])],nagashi:[]});
  g.rounds.push(r);st=apply(st,r,mode,rule).st}
 if(!live){const sc=[...st.sc];sc[settle(sc,rule).order[0]]+=st.sticks*1000;g.final=sc;g.status='done';if(i%4==3)g.rounds=[]}
 M['games/g'+mode+i]=g};
if(!location.search.includes('empty')){for(let i=0;i<26;i++)mk(4,i,+new Date(2026,11,20-(6-Math.floor(i/4))*5,20+i%4,(i*17)%60));for(let i=0;i<4;i++)mk(3,i,now-(9-i)*D);if(!location.search.includes('nolive'))mk(location.search.includes('sanma')?3:4,99,now-36e5,true)}
else for(const k in M)delete M[k]}
