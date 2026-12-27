/* ---------- 打到一半改这一场：坐错了、半庄东风选错了、规则不对 ---------- */
// 旧座位到新座位。人还在桌上的跟着人走；换下去的人，他的位置由顶上来的人接着
function setTo(f){const to=f.s0.map(p=>f.seats.indexOf(p)),free=()=>[...to.keys()].filter(j=>!to.includes(j));to.forEach((j,i)=>{if(j<0&&free().includes(i))to[i]=i});to.forEach((j,i)=>{if(j<0)to[i]=free()[0]});return to}
const setMv=f=>f.seats.some((p,i)=>p!=f.s0[i]&&f.s0.includes(p)); // 有没有人换了位子
const setR=f=>f.rv=='k'?f.rule:f.rv=='c'?rule(f.mode):{...PRE[f.mode][+f.rv]};
// 哪几局的场风自风变了、照牌重算过，存完说一声
const chT=({g,ch})=>{const h=ch.length&&replay(g).h,k=m=>ch.filter(c=>c[1]==m).map(c=>stT(h[c[0]].b,g.mode)).join('、');return[['w','换了风，照那手牌重算了'],['r','按新规则重算了番数'],['n','换了风，那手牌没有役了。番符还没动，点“修改”改一下']].filter(([m])=>k(m)).map(([m,t])=>k(m)+t).join('。')};
const setF=(f,g)=>{const to=f.by=='s'?[...f.s0.keys()]:setTo(f);return tlFix(g,{...g,seats:[...f.seats],len:f.len,rule:setR(f),rounds:(g.rounds||[]).map(r=>reseat(r,to)),ri:(g.ri||[]).map(i=>to[i])})},setG=(f,g)=>setF(f,g).g;
function setOut(){const f=S.form,g=games.find(x=>x.id==f.id),q=fSeat(),e=$('#fm');if(!g||!e)return;$('#fsave').disabled=q.miss||!!q.dup.length;const k=(g.rounds||[]).length,mv=k&&setMv(f);$('#setby').hidden=!mv;
  const sv=$('#fsave');sv.innerHTML='保存';if(q.miss)return e.textContent='还有人没选';const a=setG(f,g),st=replay(a).st,nw=f.seats.filter(p=>!f.s0.includes(p)),same0=JSON.stringify(canon([a.seats,a.rule,a.len]))==JSON.stringify(canon([g.seats,g.rule,g.len]));if(k&&!same0)sv.innerHTML=`<span>保存</span><small>改完是${stT(st,g.mode)}</small>`;
  e.innerHTML=!k?'还没记过，直接改就行。':same0?`已经记了 ${k} 局。`:`<span>改完是${stT(st,g.mode)}，${a.seats.map((p,i)=>`<span class="nb">${esc(nm(p))} <b class="n">${nf(st.sc[i])}</b>${i<g.mode-1?'，':nw.length?'。':''}</span>`).join('')}${nw.length?`<span class="nb">前面 ${k} 局也算 ${nw.map(p=>esc(nm(p))).join('、')} 的</span>`:''}</span>`;dSave()}
function vSet(f){const g=games.find(x=>x.id==f.id),n=f.mode,cu=rule(n),name=f.rule.name||'自定义',L=[['k','不改（'+name+'）'],...PRE[n].map((p,i)=>[i,p.name]).filter(([i])=>i!=preOf(n,f.rule)),...(preOf(n,cu)<0?[['c','设置里的自定义规则']]:[])];
  return[`<div class="hd"><div><h2>改这一场</h2><p>${kind(f)}，打到${stT(replay(g).st,n)}</p></div></div>`,`<section class="card frm set"><h2>${n==3?'三':'四'}家</h2><p class="dim sm">按东一局时的座位。选到已经坐下的人，两个人就对调。</p><div class="sts">${f.seats.map((p,i)=>`<label><span>${wind(i)}${i?WIND[i]+'家':'起家'}</span>${seatSel(i,p)}</label>`).join('')}</div>
  <div id="setby" hidden><p>已经记的几局，和牌、放铳算谁的</p><div class="wrap">${chip('setby','p','跟着人走',f.by!='s')}${chip('setby','s','跟着座位走',f.by=='s')}</div></div>
  <div class="row"><input id="nw" data-c="nw" class="grow" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="名单里没有？写新名字" aria-label="新雀士的名字" value="${esc(S.nw)}"><button data-a="addp">添加</button></div>
  ${f.task?'':`<div class="fr"><span>局数</span><div class="wrap">${chip('setlen','south','半庄',f.len!='east')}${chip('setlen','east','东风',f.len=='east')}</div></div><label class="fr"><span>规则</span><select id="setrv" data-c="setrv">${opts(L,f.rv)}</select></label>`}
  <p id="fm" role="status"></p><div class="two"><button data-a="cancelform">取消</button><button class="go" id="fsave" data-a="saveset">保存</button></div></section>`]}
const SA={setg:()=>{const g=lg();S.form={kind:'set',id:g.id,sig:sig(g),mode:g.mode,task:g.task,len:g.len,rule:g.rule,seats:[...g.seats],s0:[...g.seats],by:'p',rv:'k'};S.hand=null;scrollTo(0,0)},
  setby:v=>{S.form.by=v},setlen:v=>{S.form.len=v},
  saveset:async()=>{const f=S.form;let ch='';if(!seatsOk(f.seats,f.mode))return;if(await save('games/'+f.id,()=>{const c=games.find(g=>g.id==f.id);return!c||c.status!='live'||sig(c)!=f.sig?null:(q=>(ch=chT(q),q.g))(setF(f,strip(c)))},'已改好')){if(ch)toast('已改好。'+ch,null,8000);S.form=null;S.seats=[...f.seats];S.len=f.len;unTo(undone.filter(q=>q.id!=f.id));syncRi();scrollTo(0,0)}}};
/* ---------- 结算以后改某一局 ---------- */
// S.fx 是正在改的那一场。改完、取消都回到成绩单
const unfix=()=>{const id=S.fx;S.fx='';if(id&&id==S.live){S.live='';location.hash='g-'+id}};
// 终局点数跟着重算；当时手动改过的差额照旧留着
const reFin=(g,rounds)=>{const a=endSc(g),b=endSc({...g,rounds});return g.final.map((x,i)=>x-a[i]+b[i])};
const FA={how:v=>{S.why=S.why==v?'':v},fixh:v=>{S.fix=S.fix==v?'':v},edd:v=>{const[id,i]=v.split('/');S.live=S.fx=id;S.ri=[];S.fix='';S.hand=null;A.edr(i);location.hash='play'}};
/* ---------- 删错了、同一个人写了两个名字 ---------- */
let gone=null; // 刚删掉的那一场，或者刚合并掉的那位，只在提示条还在的时候能恢复
const MA={undel:async()=>{const g=gone;if(!g?.x)return;if(await save('games/'+g.id,()=>games.some(q=>q.id==g.id)?null:g.x,'已恢复')){gone=null;if(g.x.status=='live')EA.table(g.id);else location.hash='g-'+g.id}},
  mgx:()=>{S.mg=null},rnp:v=>{S.rn=v;S.mg=null;location.hash='rules-p';setTimeout(()=>$('#rn')?.focus(),80)},
  mgo:async()=>{const{a,b}=S.mg,p=pl(a),l=games.filter(g=>g.seats.includes(a));S.mg=null;S.rn='';if(await moveP(l.map(g=>[g.id,g.seats.indexOf(a)]),a,b)&&await save('players/'+a,null)){players=players.filter(q=>q.id!=a);const to=l=>l.map(x=>x==a?b:x).map((x,i,l)=>l.indexOf(x)<i?'':x);S.seats=to(S.seats);if(S.off0)S.off0=to(S.off0);if(S.fp==a)S.fp=b;const gp=S.gp,fg=S.fg;S.gp=to(gp).filter(Boolean);if(fg&&fg!='pick')S.fg=to(fg.split(',')).filter(Boolean).sort().join();gone={a,b,gp,fg,p:strip(p),l:l.map(g=>[g.id,g.seats.indexOf(a)])};toast(`已合并，${l.length} 场都算到 ${nm(b)} 名下`,['unmg','恢复',''],15000)}},
  unmg:async()=>{const g=gone;if(!g?.p)return;if(await save('players/'+g.a,g.p)){if(!pl(g.a))players=[...players,{...g.p,id:g.a}];if(await moveP(g.l,g.b,g.a)){S.gp=g.gp;S.fg=g.fg;gone=null;toast('已恢复成两个人')}}}};
// l 每项是 [对局, 座位]，把那个座位从 a 换成 b。中途有一场没存上就停下来，再点一次会接着换
async function moveP(l,a,b){const run=async()=>{for(const[id,i]of l){const c=games.find(g=>g.id==id);if(!c||c.seats[i]!=a)continue;if(!await save('games/'+id,()=>{const c=games.find(g=>g.id==id);return c&&c.seats[i]==a?{...strip(c),seats:c.seats.map((x,j)=>j==i?b:x)}:null}))return false}return true};return db.hold?db.hold(run):run()}
