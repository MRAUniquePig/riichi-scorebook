/* ---------- 返回键 ---------- */
// 牌桌、录入面板、表单、弹窗各算一层。每开一层多记一步历史，按返回（安卓的返回手势、浏览器的后退）只关最上面那层，不会一下退出去。
// 用按钮关掉的层，历史里会剩下空步，返回时碰到就接着往回退。state 里的 d 是这一步开着几层；没有 state 的是新点开的页
let hd=0,hu='',hx=false,bkd='';
const lay=()=>{let n=$('#dlg').open?1:0;if(view()=='play'&&players&&games){const g=lg();if(g&&!S.fx)n++;if(S.form?S.form.kind!='edit':g&&S.hand)n++}return n};
function hSync(){if(!LS&&!NET||!players||!games)return;try{let d=history.state?.d;if(d==null)history.replaceState({d:d=0},'');for(const n=lay();d<n;)history.pushState({d:++d},'');hd=d;hu=location.href}catch{}}
const shutTop=()=>{const d=$('#dlg');if(d.open)return d.close();if(S.form)return A.cancelform();if(S.hand)return endHand();A.leave()};
function fold(n){const d=dNow();for(let i=0;i<4&&lay()>n;i++)shutTop();render();scrollTo(0,0);if(d){bkd=d;toast('刚才的没有记下',['unbk','接着录',''],10000)}}
// 电脑上按 Esc 收起面板或表单
document.addEventListener('keydown',e=>{if(e.key!='Escape'||e.isComposing||$('#dlg').open||view()!='play'||S.hand?.sent!=null||!(S.hand||S.form&&S.form.kind!='edit'))return;e.preventDefault();fold(lay()-1)});
addEventListener('popstate',e=>{const n=e.state?.d,o=hd;if(n==null||!players||!games)return;if(hu!=location.href||n>o)hx=true;hu=location.href;hd=n;const k=lay();
  if(n>k)return history.back();
  if(hx){hx=false;return}
  if(k==n)return o>n&&history.back();
  if($('#dlg').open&&k==n+1)return $('#dlg').close();
  if(S.hand?.sent!=null)return render();
  // 返回容易误碰：手上有填了的内容，收起来时留一个“接着录”
  fold(n)});
