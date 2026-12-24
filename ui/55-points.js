/* ---------- 算分速查（放在图鉴的“算分”里） ---------- */
function vPts(){
  const R=rule(mode()),n=mode(),q=!!S.yd,c=x=>nf(c100(x)),mg=b=>b>=2000;
  // 自摸：子家和牌写“子 / 庄”，庄家和牌写每家
  const cell=(h,f)=>{const ro=fuOk(h,f,false),ts=fuOk(h,f,true),b=base(h,f,R.kiri);if(!ro&&!ts)return'<td></td>';const w={p:q?0:1,han:h,fu:f};
    return`<td class="${mg(b)?'mg':''}">${ro?`<b class="n">${payTxt(w,'ron',0,n,R)}</b>`:'<b class="n na">—</b>'}<small class="n">${ts?payTxt(w,'tsumo',0,n,R).replace('每家 ','').replace(' / ','/'):'—'}</small></td>`};
  const tb=l=>`<table class="fu"><thead><tr><th></th>${[1,2,3,4].map(h=>`<th>${h}番</th>`).join('')}</tr></thead><tbody>${l.map(f=>`<tr><th scope="row"><b class="n">${f}</b> 符</th>${[1,2,3,4].map(h=>cell(h,f)).join('')}</tr>`).join('')}</tbody></table>`;
  const lim=HAN.filter(x=>x[0]>4&&x[0]<(R.dbl?27:14)).map(([h,t],i,a)=>{const w={p:q?0:1,han:h,fu:30},to=a[i+1]?.[0]-1;return`<tr><td><b class="lm">${t}</b><small>${h==5?'5番，或表里的色块':h>13?'大四喜、四暗刻单骑等':h>12?'13番以上':h==to?h+' 番':`${h}–${to}番`}</small></td><td><b class="n">${payTxt(w,'ron',0,n,R)}</b></td><td class="n">${payTxt(w,'tsumo',0,n,R).replace('每家 ','').replace(' / ','/')}</td></tr>`}).join('');
  const set=(k,t)=>`<span class="xh s">${k.map(xT).join('')}</span><span>${t}</span>`,B='<span class="tl bk"></span>';
  return`<div class="cols"><section class="card"><div class="h"><h2>番符点数</h2><div class="row">${chip('yd','','子家',!q)}${chip('yd',1,'庄家',q)}</div></div>
  <p class="dim sm">大字是荣和，小字是自摸时${q?'每家付的点':n==4?'子家/庄家各付的点':'子家/庄家各付的点（自摸损）'}。色块是满贯${R.kiri?'，30符4番、60符3番按切上满贯算':'，现在的规则不切上'}。</p>
  ${tb(FU.filter(f=>f<80))}<details><summary>80符以上</summary>${tb(FU.filter(f=>f>70))}</details></section>
  <div><section class="card"><h2>满贯以上</h2><table class="fu li"><thead><tr><th></th><th>荣和</th><th>自摸${q?'，每家':''}</th></tr></thead><tbody>${lim}</tbody></table><p class="dim sm">每本场：荣和加 ${(n-1)*100}，自摸每家加 100。现在按${n==4?'四麻':'三麻'}规则，在<a class="ln" href="#rules-${n}">设置</a>里改。</p></section>
  <section class="card"><h2>怎么数符</h2><ul class="fs"><li><b class="n">20</b>底符，每副牌都有</li><li><b class="n">+10</b>门清荣和</li><li><b class="n">+2</b>自摸（平和自摸不加，固定 20符）</li><li><b class="n">+2</b>嵌张、边张、单骑听牌</li><li><b class="n">+2</b>雀头是役牌；又是场风又是自风的算 +4</li><li><b class="n">25</b>七对子固定，不再加</li></ul>
  <table class="ks"><thead><tr><th>刻子和杠子</th><th>2 到 8</th><th>1、9、字牌</th></tr></thead><tbody>${[[[['5p',0],['5p',1],['5p',0]],'碰',2,4],[[['5p',0],['5p',0],['5p',0]],'暗刻',4,8],[[['5p',0],['5p',1],['5p',0],['5p',0]],'明杠',8,16],[null,'暗杠',16,32]].map(([k,t,a,b])=>`<tr><td>${k?set(k,t):`<span class="xh s">${B+T('5p')+T('5p')+B}</span><span>${t}</span>`}</td><td class="n">+${a}</td><td class="n">+${b}</td></tr>`).join('')}</tbody></table>
  <p class="dim sm">加起来个位进到整十。荣和凑成的刻子按碰算；吃碰过又一符没加的，荣和按 30符。</p></section></div></div>`}
const dexA={yd:v=>S.yd=v};
