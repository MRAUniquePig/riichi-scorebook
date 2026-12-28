/* ---------- 放到主屏幕：战绩存在浏览器里，放到主屏幕才不容易被清掉 ---------- */
const UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||(!/Android/.test(UA)&&navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1),
  // 认得出名字的几个 App；另外 iPhone 上不带 Safari 字样的、安卓上带 wv 的，也都是 App 里的网页
  INAPP=/MicroMessenger|\bQQ\/|Weibo|DingTalk|\bLine\/|FBA[NV]|Instagram|; wv\)/i.test(UA)||IOS&&!navigator.standalone&&!/Safari\//.test(UA); // 从主屏幕打开的也不带 Safari 字样，那不算
// LINE 认一个参数：带着它的网址会跳到外面的浏览器打开。点过了还停在 LINE 里，就只好说怎么点菜单；到了浏览器里把参数去掉
const LN=/\bLine\//i.test(UA),LN1=/[?&]openExternalBrowser=1/.test(location.search),outB=LN&&!LN1?'<button data-a="outb">用浏览器打开</button>':'',MENU=LN?'点屏幕边上的菜单':'点右上角的“…”';
if(LN1&&!LN)history.replaceState(history.state,'',location.pathname+location.hash);
const homed=()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
// 安卓和电脑上的 Chrome 会给一个安装的机会，先收着，等人点了“安装”再用
let canAdd=null;
addEventListener('beforeinstallprompt',e=>{if(!LS)return;e.preventDefault();canAdd=e;if(players&&games)soft()});
addEventListener('appinstalled',()=>{canAdd=null;if(players&&games)soft()});
// 请浏览器别在空间紧张时清掉战绩。火狐会弹窗问，就不问了
const keepAll=()=>{if(LS&&!DEMO&&games?.some(g=>g.status=='done')&&!/Firefox/.test(UA))navigator.storage?.persist?.().catch(()=>{})};
const tipOff=()=>{try{return!!localStorage.getItem(LK+'~tip')}catch{return true}};
const SHR='<svg class="shr" viewBox="0 0 20 24" role="img" aria-label="分享"><path d="M6 9H3v13h14V9h-3M10 15V2M5.8 6 10 1.8 14.2 6"/></svg>';
const HOW=()=>IOS?`<ol class="hst"><li><span>在 Safari 里点分享 ${SHR}，<nobr>新系统先点“…”</nobr></span></li><li><span>往下找到“添加到主屏幕”</span></li></ol>`:'';
// 开局页的提示。微信里打开的先请他换到浏览器；iPhone 说步骤；能直接安装的给按钮。x 是按钮
function homeTip(){
  if(!LS||DEMO)return'';const C=(h,p,x)=>`<section class="card ht"><img src="icon-192.png" alt="" width="52" height="52"><div><h2>${h}</h2><p>${p}</p></div>${x}</section>`;
  // 战绩只在这台设备上：攒了二十场没备份就提醒一次，说了“以后再说”再等二十场
  const lf=bkLeft(),bt=lf>=20&&done().length-(bkGet().s||0)>=20?C(`有 ${lf} 场还没有备份`,'战绩只存在这台设备的浏览器里。存一份文件，换手机、清过数据都找得回来。','<div class="row"><button class="go" data-a="bk">下载备份</button><button class="tx" data-a="bklt">以后再说</button></div>'):'';
  if(homed())return bt;
  if(INAPP){const b=outB.replace('<button','<button class="go"')+(done().length?'<button data-a="go" data-v="rules-b">把记过的带过去</button>':'');return C('换到浏览器里打开','在这个 App 里记的战绩可能留不住。'+(outB?'':MENU+'，选择用浏览器打开。'),b&&`<div class="row">${b}</div>`)}
  if(tipOff())return bt;const n=games.length,no='<button class="tx" data-a="notip">不用了</button>';
  if(bt&&canAdd)return bt;
  if(canAdd)return C('装到桌面上','像 App 一样打开，断网也能记。',`<div class="row"><button class="go" data-a="addhome">安装</button>${no}</div>`);
  if(!IOS)return bt;
  return C('先放到主屏幕',n?'放在 Safari 里，一周没打开就可能被清掉。主屏幕上是一本新的，先下载备份，再到那边“设置”的“备份”里恢复。':'从主屏幕打开再记，战绩就不会被 Safari 清掉。'+(players.length?'那边是一本新的，名字要重写一次。':''),`${HOW()}<div class="row">${n?'<button data-a="bk">下载备份</button>':''}${no}</div>`)}
const HA={bklt:()=>{try{localStorage.setItem(LK+'~bk',JSON.stringify({...bkGet(),s:done().length}))}catch{}},fresh:()=>(S.hand||S.form)&&!dKept()?toast('先把手上这一局记完，再刷新',['fresh','刷新',''],20000):location.reload(),notip:()=>{try{localStorage.setItem(LK+'~tip','1')}catch{}toast('以后可以在“设置”的“备份”里再看')},addhome:async()=>{const e=canAdd;if(!e)return;canAdd=null;e.prompt();await e.userChoice.catch(()=>{})}};
