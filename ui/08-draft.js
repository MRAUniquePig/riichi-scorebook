/* ---------- 录到一半：手机把页面收走、刷新、换新版，回来接着录 ---------- */
// 只留在这台设备上，记下或取消就清掉，过了六小时也不再接。S.hand、S.form 的写法变了就把 DV 加一，旧的不接
const DK=LK+'~wip',DV=1;let dLast='',dRaw='',dOff=false;
const dNow=()=>{const h=S.hand,f=S.form,g=h&&!f&&lg();
  if(f)return f.kind=='new'&&!f.note&&(f.date||'')==(f.pre||'')&&f.sc.every(x=>x==='')?'':JSON.stringify({form:f});
  return!g||JSON.stringify(h)==JSON.stringify(nh(h.type,g.mode))?'':JSON.stringify({id:g.id,sig:sig(g),hand:h,ri:S.ri})};
const dSave=()=>{if(DEMO||dOff||auto||S.hand?.sent!=null)return;const s=dNow();if(s===dLast)return;
  try{if(s)localStorage.setItem(DK,dRaw=`{"v":${DV},"t":${Date.now()},"x":${s}}`);else if(localStorage.getItem(DK)==dRaw)localStorage.removeItem(DK);dLast=s}catch{}}; // 存着的是另一个标签页写的，就不替它清
// 手上的内容都存着，刷新不会丢
const dKept=()=>!dOff&&!DEMO&&dNow()===dLast;
// 12-25 上线那版的核对内容少了规则和场次两项，换新版时手上那一手照样要接上
const sigOk=(g,s)=>{const n=sig(g);return s==n||typeof s=='string'&&n.startsWith(s.slice(0,-1)+',')};
function dBack(){if(DEMO||S.hand||S.form)return false;let d;try{d=JSON.parse(localStorage.getItem(DK));localStorage.removeItem(DK)}catch{return false}
  if(d?.v!=DV||!(Math.abs(Date.now()-d.t)<6*36e5)||!d.x)return false;const{form:f,hand:h,id,ri}=d.x,at=i=>games.find(g=>g.id==i);
  if(f){const g=f.id&&at(f.id);if(f.id&&(!g||!sigOk(g,f.sig)||['finish','set'].includes(f.kind)!=(g.status=='live')))return false;
    if(S.live&&S.live!=f.id)return false;S.form={...f,...(g?{sig:sig(g)}:{}),cur:null,seats:f.seats.map(x=>pl(x)?x:'')};if(['finish','set'].includes(f.kind)){S.live=f.id;syncRi()}}
  else{const g=at(id);if(!h||!g||g.status!='live'&&h.at==null||!sigOk(g,d.x.sig)||S.live&&S.live!=id)return false;S.live=id;S.fx=g.status=='live'?'':id;S.hand=h;if(h.at==null)syncRi();else S.ri=ri||[]}
  if(!bkd)toast(f?'刚才填的还在，接着填就行':'刚才录到一半，接着录就行');return true}
