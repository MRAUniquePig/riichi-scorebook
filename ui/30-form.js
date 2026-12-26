/* ---------- 点数表单 ---------- */
// 输入以百点为单位（368 即 36,800）。只要有一格手写的数到了 2000，就当大家写的都是完整点数。程序预填的是数字类型，永远是百点
const pv1=x=>{const s=nz(x).replace(/[,\s]/g,'');if(s===''||s==='-')return null;return/^[+-]?\d*\.?\d+$/.test(s)?Number(s):NaN},fFull=()=>S.form.sc.some(x=>typeof x!='number'&&Math.abs(pv1(x))>=2000),fHun=(x,full=fFull())=>typeof x=='number'||!full;
function fVals(){const f=S.form,n=f.mode,tot=f.rule.start*n,full=fFull(),v=f.sc.map(x=>{const q=pv1(x);return q===null?q:fHun(x,full)?Math.round(q*1e4)/100:q}),e=v.filter(x=>x===null).length,far=x=>Math.abs(x)>999900,bad=v.map((x,i)=>x!==null&&(!Number.isInteger(x)||x%100||far(x))?i:-1).filter(i=>i>=0);
  if(bad.length)return{msg:v.some(far)?'有一格数字太大，看看是不是多打了几位':full?'有一格写了完整点数，这几格也要写完整':'点数要是 100 的整数倍',bad};
  const s=v.reduce((a,b)=>a+(b||0),0);
  if(e>1)return{msg:e==n?`填${n==4?'三':'两'}家就行，最后一家自动补齐`:`还有 ${e} 家，剩一家时自动补齐`};
  if(e==1){const i=v.indexOf(null),a=tot-s;v[i]=a;return{v,auto:i,odd:a<-20000||v.some(x=>x>tot)?`${nm(f.seats[i])||WIND[i]+'家'} 补出来是 ${nf(a)}，请核对前面填的`:''}}
  if(s!=tot){const q=v.map((x,i)=>x>0&&s-2*x==tot?i:-1).filter(i=>i>=0);return{msg:`合计 ${nf(s)}，${s<tot?'少':'多'} ${nf(Math.abs(tot-s))}`,gap:tot-s,raw:v,flip:q.length==1?q[0]:null}}
  return{v,odd:v.some(x=>x>tot)?'有人的点数比全场合计还多，请核对':''}}
// 座位有没有选重、选漏
const fSeat=()=>{const l=S.form.seats,d=l.map((x,i)=>x&&l.indexOf(x)!=l.lastIndexOf(x)?i:-1).filter(i=>i>=0);return{dup:d,miss:l.some(x=>!x)}},fOk=()=>{const q=fSeat();return!!fVals().v&&!q.dup.length&&!q.miss};
const seatSel=(i,v)=>{const l=players.filter(p=>!p.off||p.id==v).sort((a,b)=>a.name.localeCompare(b.name,'zh'));return`<select id="fs${i}" data-c="fs" data-i="${i}" aria-label="${WIND[i]}家"><option value="">选雀士</option>${opts(l.map(p=>[p.id,p.name]),v)}</select>`};
function fOut(){const f=S.form;if(f.kind=='set')return setOut();const o=fVals(),q=fSeat(),s=o.v&&settle(o.v,f.rule),ok=fOk(),full=fFull();
  document.querySelectorAll('.sc>div').forEach((e,i)=>{e.classList.toggle('bad',!!o.bad?.includes(i));e.classList.toggle('dup',q.dup.includes(i));e.classList.toggle('auto',o.auto==i);e.classList.toggle('full',!fHun(f.sc[i],full));
    $('#o'+i).innerHTML=s?`<span class="n ${cls(s.pt[i])}">${sg(s.pt[i])}</span><small>${s.rank[i]}位</small>`:'';$('#sc'+i).placeholder=o.auto==i?String(full?o.v[i]:o.v[i]/100).replace('-','−'):'';$('#sc'+i).setAttribute('aria-invalid',!!o.bad?.includes(i))});
  const m=$('#fm');m.className=o.odd?'no':o.v?'ok':o.raw||o.bad?'no':'';
  m.innerHTML=(q.dup.length?`<b class="neg">${esc(nm(f.seats[q.dup[0]]))} 坐了两家</b>`:'')+(o.odd?`<span>${esc(o.odd)}</span>`:o.v?`<span>合计 ${nf(f.rule.start*f.mode)}，对上了${q.miss?'。还有人没选':''}</span>`:`<span>${o.msg}</span>${o.flip!=null?`<button data-a="minus" data-v="${o.flip}">${esc(nm(f.seats[o.flip]))} 改成 −${nf(o.raw[o.flip])}</button>`:o.gap>0&&o.gap<=5000&&o.gap%1000==0?'<button data-a="gap">供托补给一位</button>':''}`);
  const sv=$('#fsave');sv.disabled=!ok;sv.textContent=o.odd?'核对过了，仍然保存':sv.dataset.t;const k=$('#pad [data-k=next]');if(k){const y=ok&&!o.odd;k.textContent=y?'保存':'下一家';k.classList.toggle('go',y)}dSave()}
function vForm(){const f=S.form;if(f.kind=='set')return vSet(f);const fix=f.kind=='finish',c=f.cur,tc=isTouch(),lv=fix&&games.find(g=>g.id==f.id),sk=lv?replay(lv).st.sticks:0;
  if(f.kind=='new'&&c===undefined)queueMicrotask(()=>{$('#sc0')?.focus({preventScroll:true});if(S.form&&S.form.cur==null)padAt(0)});
  return[`<div class="hd"><div><h2>${f.kind=='edit'?'修改对局':fix?'结算':'录入结果'}</h2><p>${kind(f)}，${f.mode==4?'四':'三'}家合计 ${nf(f.rule.start*f.mode)} 点${f.kind=='new'&&f.pre&&f.date==f.pre?`<span id="fpre"><br>先记在 ${dn(day(+new Date(f.pre)))} ${hm(+new Date(f.pre))}，下面能改时间</span>`:''}</p></div></div>`,
  `<section class="card frm"><div class="sc">${f.sc.map((x,i)=>`<div class="${c==i?'cur':''}">${wind(i)}${fix?`<b>${esc(nm(f.seats[i]))}</b>`:seatSel(i,f.seats[i])}<div class="pin"><input id="sc${i}" data-c="sc" data-i="${i}" inputmode="${tc?'none':'text'}" enterkeyhint="next" autocomplete="off" value="${esc(x)}" aria-label="${WIND[i]}家点数，以百点为单位"><span>00</span></div><output id="o${i}"></output></div>`).join('')}</div>
  <p id="fm" role="status"></p>${sk?`<p class="sm">剩余供托 ${nf(sk*1000)} ${(a=>a.length>1?`由同分的 ${a.join('、')} 平分，已经加好了`:`归一位，已经加在 ${a[0]} 的点数里`)(endSc(lv).flatMap((x,i)=>x>replay(lv).st.sc[i]?[esc(nm(f.seats[i]))]:[]))}。</p>`:''}
  <label class="f">时间（留空就是现在）<input type="datetime-local" id="fdate" data-c="date" value="${esc(f.date)}"></label><label class="f">备注<input id="fnote" data-c="note" maxlength="100" value="${esc(f.note)}"></label>
  <div class="two"><button data-a="cancelform">取消</button><button class="go" id="fsave" data-t="${fix?'确认终局':'保存'}" data-a="saveform">${fix?'确认终局':'保存'}</button></div>${f.kind=='new'?'<p class="dim sm">要补很多场？<a class="ln" href="#old">从表格、备忘录里贴进来</a></p>':''}</section>
  <div class="pad" id="pad" ${c==null||!tc?'hidden':''}>${[...'123<456-789'].map(k=>k=='<'?'<button data-k="<" class="fn" aria-label="删一位">删</button>':k=='-'?'<button data-k="-" class="fn" aria-label="正负切换">±</button>':`<button data-k="${k}">${k}</button>`).join('')}<button data-k="next" class="nxt">下一家</button><button data-k="hide" class="fn">收起</button><button data-k="0" class="zero">0</button></div>`]}
