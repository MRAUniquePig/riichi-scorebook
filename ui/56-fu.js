/* ---------- 数符：点几下刻子、杠子、雀头、听牌形，得出几符 ---------- */
// fc 是正在数的这一手：k 见 core.js 的 fuSum；o 有没有副露，没说就是 null；w 是面板上那一家，从“番符”页打开时没有
let fc=null;
const FKP=[['碰',[0,1,0]],['暗刻',[0,0,0]],['明杠',[0,1,0,0]],['暗杠',null]].map(([t,l])=>`<span class="xh s">${l?l.map(s=>xT(['5p',s])).join(''):'<span class="tl bk"></span>'+T('5p')+T('5p')+'<span class="tl bk"></span>'}</span><span>${t}</span>`);
// 已经知道的：立直、选过门清才有的役，就是门清；标过副露，就是副露；开了明杠或碰了两组，也是副露（荣和凑成的那一组算碰，门清也会有）
const fcLock=()=>fc.w?fc.w.open?true:shut(fc.w)?false:null:null,
  fcOpen=()=>fcLock()??(fc.k[4]+fc.k[5]||fc.k[0]+fc.k[1]>(fc.ts?0:1)?true:fc.o);
// 门清还是副露没说，但两种算出来一样，就不用问
function fcSum(){const o=fcOpen(),a=fuSum({...fc,open:!!o});return o==null&&a.f!=fuSum({...fc,open:true}).f?{ask:1,...a}:a}
// 和选过的役对不上：平和、七对子的符是固定的，别的役有最少几符
const fcBad=f=>{const w=fc.w,x=w?.yaku?.length&&fuFix(w),m=w?.yaku?.length?fuMin(w):0;return x?f!=x&&`选了${x==25?'七对子':'平和'}，固定 ${x}符`:f<m&&`选的役至少有 ${m}符，看看是不是漏了一组`};
function fcDraw(){
  if(fc.w&&(!lg()||!S.hand||curW()!==fc.w))return $('#dlg').close(); // 开着的时候，这一桌在别处被作废或者结算了
  const d=$('#dlg'),a=document.activeElement,at=d.contains(a)&&a.dataset.a=='fc'?a.dataset.v:'',{k,pr,wt,ts,w}=fc,lk=fcLock(),o=fcOpen(),N=k.reduce((x,y)=>x+y),R=fcSum(),bad=!R.ask&&fcBad(R.f),forced=lk==null&&fc.o!==true&&o===true;
  const cell=i=>{const n=k[i],no=!n&&(N>3||lk===false&&(i==4||i==5||i<2&&(ts||k[0]+k[1]>0)));return`<td><button data-a="fc" data-v="k,${i}" aria-pressed="${n>0}" ${no?'disabled':''} aria-label="${['碰','暗刻','明杠','暗杠'][i>>1]}，${i%2?'幺九和字牌':'2 到 8'}，每组 ${FUK[i]} 符，现在 ${n} 组">${n?`<small>${n} 组</small> +${n*FUK[i]}`:'+'+FUK[i]}</button></td>`};
  d.setAttribute('aria-label','数符');
  d.innerHTML=`<div class="fcd"><div class="h"><h2>数符</h2><span class="dim sm">${[w?`${esc(nm(lg().seats[w.p]))} ${ts?'自摸':'荣和'}`:'',ts?'':'刚荣和凑成的刻子算碰'].filter(Boolean).join('，')}</span></div>
  <div class="wrap fct">${chip('fc','o,0','门清',o===false,lk!=null&&o||forced?'disabled':'')}${chip('fc','o,1','有副露',o===true,lk===false?'disabled':'')}${w?'':`<i></i>${chip('fc','ts,0','荣和',!ts)}${chip('fc','ts,1','自摸',ts)}`}</div>
  <table class="ks fck"><thead><tr><th>有几组，点几下</th><th>2 到 8</th><th>1、9、字牌</th></tr></thead><tbody>${FKP.map((t,i)=>`<tr><td>${t}</td>${cell(i*2)}${cell(i*2+1)}</tr>`).join('')}</tbody></table>
  <div class="fcr"><span>雀头</span><div class="wrap">${chip('fc','pr,2','役牌 +2',pr==2)}${chip('fc','pr,4','场风兼自风 +4',pr==4)}</div></div>
  <div class="fcr"><span>听牌</span><div class="wrap">${chip('fc','wt,1','嵌张、边张、单骑 +2',!!wt)}</div></div>
  <div class="fcf"><p>${R.ask?'先选门清还是有副露':`<small>${bad?bad+'。':''}${R.l.map(([t,x],i)=>`${i?'+\u00a0':''}${t}\u00a0${x}`).join(' ')}${R.l.length>1?` =\u00a0${R.n}`:''}</small><b class="n">${R.f}</b>符`}</p><div class="row">${w?`<button class="go" data-a="fcg" ${R.ask||bad?'disabled':''}>${R.ask?'用这个符数':`用 ${R.f}符`}</button>`:''}<button data-a="fc" data-v="z,0" ${N+pr+(wt?1:0)?'':'disabled'}>清零</button><button data-a="dx">${w?'取消':'关闭'}</button></div></div></div>`;
  if(at)d.querySelector(`[data-v="${at}"]`)?.focus()}
const CA={
  // v 是 p：从“番符”页打开，自己选荣和还是自摸
  fco:v=>{const w=v?null:curW(),ts=w?S.hand.type=='tsumo':fc&&!fc.w?fc.ts:false;if(!v&&!w)return;
    if(!fc||fc.w!==w||fc.ts!=ts)fc={k:Array(8).fill(0),pr:0,wt:0,o:null,w,ts};
    // 数完又标了立直：明杠、碰出来的刻子就不成立了，这几格清掉重数
    if(fcLock()===false){const k=fc.k;k[4]=k[5]=0;if(k[0]+k[1]>(ts?0:1))k[0]=k[1]=0}
    fcDraw();const d=$('#dlg');if(!d.open)d.showModal();hSync()},
  fc:v=>{const[a,x]=v.split(','),n=+x;if(a=='k'){const N=fc.k.reduce((p,q)=>p+q),i=n,one=fcLock()===false&&i<2;fc.k[i]=fc.k[i]&&(N>3||one)?0:fc.k[i]+1} // 满四组以后，再点就从零开始
    else if(a=='z')fc={...fc,k:Array(8).fill(0),pr:0,wt:0,o:null};else if(a=='pr'||a=='wt')fc[a]=fc[a]==n?0:n;else if(a=='o'){if(fcLock()==null)fc.o=!!n}else fc.ts=!!n;fcDraw()},
  fcg:()=>{const{w}=fc,f=fcSum().f,h=S.hand,ts=fc.ts;if(!h||curW()!==w)return $('#dlg').close();$('#dlg').close();w.fu=f;w.fs=w.fq=true;if(w.han&&w.han<5&&(!fuOk(w.han,f,ts)||tkBad(w,w.han,f)))w.han=0;if(!cmf(h).includes(f))h.mf=true;offY(w)}};
