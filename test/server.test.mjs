// 服务端测试：用临时目录和随机端口，不碰真实数据
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import assert from 'node:assert';import http from 'node:http';
const SRC=new URL('../dist/server.mjs',import.meta.url).pathname,dir=fs.mkdtempSync(path.join(os.tmpdir(),'rs-'));
const boot=(args=[],env={})=>new Promise((ok,no)=>{const c=spawn('node',[SRC,...args],{env:{...process.env,PORT:'0',DATA_DIR:dir,...env}});let o='';c.stdout.on('data',b=>{o+=b;const m=o.match(/http:\/\/localhost:\d+\/t\/[\w-]+\//);if(m&&o.includes('数据保存'))ok({c,u:m[0],o})});c.stderr.on('data',b=>o+=b);c.on('exit',()=>no(new Error(o)))});
const stop=s=>new Promise(r=>{s.c.on('exit',r);s.c.kill('SIGTERM')});
let S=await boot();
const post=(k,b,h={})=>fetch(S.u+'api/doc/'+k,{method:'POST',headers:{'content-type':'application/json',...h},body:typeof b=='string'?b:JSON.stringify(b)}).then(async r=>({s:r.status,...await r.json()}));
const listen=()=>{const ev=[],ac=new AbortController;fetch(S.u+'api/live',{signal:ac.signal}).then(async r=>{let b='';for await(const c of r.body){b+=Buffer.from(c).toString();let i;while((i=b.indexOf('\n\n'))>=0){const t=b.slice(0,i);b=b.slice(i+2);const m=t.match(/^event: (\w+)\ndata: (.*)$/s);if(m)ev.push([m[1],JSON.parse(m[2])])}}}).catch(()=>{});return{ev,close:()=>ac.abort()}};
const until=async f=>{for(let i=0;i<200;i++){if(f())return;await new Promise(r=>setTimeout(r,10))}throw Error('等不到：'+f)};
const G={mode:4,len:'south',rule:{start:25000,ret:30000,uma:[30,10,-10,-30]},seats:['a','b','c','d'],rounds:[],ts:1,status:'live',note:''};
try{
  // 页面和错误的链接
  let r=await fetch(S.u);assert.equal(r.status,200);assert.match(await r.text(),/日麻战绩本/);assert.match(r.headers.get('referrer-policy'),/no-referrer/);assert.ok(!/https?:/.test(r.headers.get('content-security-policy'))); // 页面不向外面的网站要任何东西
  assert.equal((await fetch(S.u+'tiles.css',{headers:{'if-none-match':(await fetch(S.u+'tiles.css')).headers.get('etag')}})).status,304);
  const O=new URL(S.u).origin;for(const p of['/','/t/','/t/wrongkey99/','/t/wrongkey99/api/live','/data/scorebook.json','/server.mjs'])assert.equal((await fetch(O+p)).status,404,p);
  for(const p of['server.mjs','data/link-key.txt','..%2fserver.mjs','api/doc/games/x'])assert.equal((await fetch(S.u+p)).status,404,p);
  // 实时推送
  const A=listen(),B=listen();await until(()=>A.ev.some(e=>e[0]=='all')&&B.ev.some(e=>e[0]=='all'));
  await until(()=>A.ev.some(e=>e[0]=='ping'&&e[1]==2));
  let p=await post('players/a',{op:'set',base:0,data:{name:'小林',ts:1}});assert.equal(p.s,200);
  await until(()=>B.ev.some(e=>e[0]=='doc'&&e[1].k=='players/a'&&e[1].d.name=='小林'));
  // 两台手机同时记同一局：只有一个成功，另一个拿到最新内容
  let g=await post('games/g1',{op:'set',base:0,data:G});assert.equal(g.s,200);
  const two=await Promise.all([1,2].map(n=>post('games/g1',{op:'set',base:g.v,data:{...G,rounds:[{type:'abort',n}]}})));
  assert.deepEqual(two.map(x=>x.s).sort(),[200,409]);const lose=two.find(x=>x.s==409),win=two.find(x=>x.s==200);assert.equal(lose.d.rounds.length,1);assert.equal(lose.v,win.v);
  // 30 台同时抢：正好一个成功
  const many=await Promise.all([...Array(30)].map((_,n)=>post('games/g1',{op:'set',base:win.v,data:{...G,rounds:[{type:'abort'},{type:'abort',n}]}})));assert.equal(many.filter(x=>x.s==200).length,1);
  // 回应丢了重发：编号一样就算同一次，哪怕中间别人已经撤销；编号不同照样拒绝
  {const a=await post('games/r1',{op:'set',base:0,data:G,rid:'x1'}),one={...G,rounds:[{type:'abort'}]},b=await post('games/r1',{op:'set',base:a.v,data:one,rid:'x2'});await post('games/r1',{op:'set',base:b.v,data:G,rid:'x3'});
   const c=await post('games/r1',{op:'set',base:a.v,data:one,rid:'x2'});assert.equal(c.s,200);assert.equal(c.v,b.v);assert.equal((await post('games/r1',{op:'set',base:a.v,data:one,rid:'x4'})).s,409);
   await until(()=>A.ev.filter(e=>e[0]=='doc'&&e[1].k=='games/r1').length>2);assert.equal(A.ev.filter(e=>e[0]=='doc'&&e[1].k=='games/r1').at(-1)[1].d.rounds.length,0);
   const last=A.ev.filter(e=>e[0]=='doc'&&e[1].k=='games/r1').at(-1)[1].v,d=await post('games/r1',{op:'delete',base:last,rid:'x5'});assert.equal(d.s,200);assert.equal((await post('games/r1',{op:'delete',base:last,rid:'x5'})).s,200);
   await until(()=>A.ev.some(e=>e[0]=='doc'&&e[1].k=='games/r1'&&!e[1].d));const g=A.ev.find(e=>e[0]=='doc'&&e[1].k=='games/r1'&&!e[1].d)[1];assert.ok(g.v>last);const e=await post('games/r1',{op:'set',base:0,data:G,rid:'x6'});assert.ok(e.v>g.v);await post('games/r1',{op:'delete',base:e.v})}
  // 立直标记的局部更新不会丢掉已记的局
  let v=many.find(x=>x.s==200).v,q=await post('games/g1',{op:'update',base:v,data:{ri:[2]}});assert.equal(q.s,200);
  await until(()=>A.ev.some(e=>e[0]=='doc'&&e[1].v==q.v&&e[1].d.ri[0]==2&&e[1].d.rounds.length==2));
  // 坏内容
  for(const[k,b]of[['games/x',{op:'set',base:0,data:{...G,mode:5}}],['games/x',{op:'set',base:0,data:{...G,seats:['a']}}],['games/x',{op:'set',base:0,data:{...G,status:'done'}}],['players/x',{op:'set',base:0,data:{name:''}}],['players/x',{op:'set',base:0,data:[]}],['settings/zz',{op:'set',base:0,data:{}}],['players/x',{op:'nope',base:0,data:{name:'a'}}],['players/x','{坏']])assert.equal((await post(k,b)).s,400,JSON.stringify(b).slice(0,60));
  const W={type:'ron',riichi:[0],loser:1,w:[{p:0,han:3,fu:40,yaku:['立直'],dora:1}],note:''},one=r=>({op:'set',base:0,data:{...G,rounds:[r]}});
  // 雀魂规则加的几项：途中流局的种类、包牌、必要点数、两倍役满
  {const P={type:'ron',riichi:[],loser:1,w:[{p:0,han:13,fu:30,yaku:['大三元'],open:true,pao:2}],note:''},ru={start:25000,ret:25000,goal:30000,uma:[15,5,-5,-15],tie:'seat',kiri:false,dbl:true};
   const j=await post('games/j1',{op:'set',base:0,data:{...G,rule:ru,rounds:[{type:'abort',why:'四家立直',riichi:[0,1,2,3],note:''},P]}});assert.equal(j.s,200);
   let i=0;for(const r of[{type:'abort',why:4},{...P,w:[{...P.w[0],pao:0}]},{...P,w:[{...P.w[0],pao:4}]}])assert.equal((await post('games/k'+i++,one(r))).s,400);
   for(const x of[{goal:'x'},{dbl:1}])assert.equal((await post('games/k'+i++,{op:'set',base:0,data:{...G,rule:{...ru,...x}}})).s,400);
   assert.equal((await post('games/j1',{op:'delete',base:j.v})).s,200)}
  for(const r of[{type:'adj',d:[0,0,0,0],to:{k:99,honba:0,sticks:0}},{type:'adj',d:[0,0,0,0],to:{k:1,honba:'<b>',sticks:0}},{type:'adj',d:[0,0,0,0],to:[]},{type:'ron'},{...W,loser:0},{...W,loser:9},{...W,riichi:[7]},{...W,w:[{p:0,han:'3',fu:40}]},{...W,w:[{p:0,han:3,fu:'<img src=x>'}]},{...W,w:[{p:0,han:3,fu:30,dora:'<b>'}]},{...W,w:[{p:0,han:3,fu:30,yaku:[{}]}]},{type:'adj',d:[1,2]},{type:'adj',d:['1','0','0','-1']},{type:'chombo'},{type:'zzz'},null])assert.equal((await post('games/bad',one(r))).s,400,JSON.stringify(r));
  // 任务麻将：名单、点过的任务都要收得下，写坏的不收
  {const T=['三色同顺','七对子'],w=tk=>({...G,task:T,rounds:[{type:'tsumo',w:[{p:0,han:3,fu:30,tk}]}]});assert.equal((await post('games/tk',{op:'set',base:0,data:w(['三色同顺'])})).s,200);
   let i=0;for(const d of[{...G,task:[]},{...G,task:'x'},{...G,task:[1]},{...G,task:['a','a']},w('x'),w([{}]),{...G,mode:3,seats:['a','b','c'],rule:{start:35000,ret:40000,uma:[15,0,-15]},task:T}])assert.equal((await post('games/tk'+i++,{op:'set',base:0,data:d})).s,400,JSON.stringify(d))}
  assert.equal((await post('games/x',{op:'set',base:0,data:{...G,ri:[9]}})).s,400);assert.equal((await post('settings/main',{op:'set',base:0,data:{r4:{uma:null}}})).s,400);
  for(const[i,r]of[W,{type:'tsumo',riichi:[],w:[{p:2,han:13,fu:30}],note:'x'},{type:'draw',riichi:[1],tenpai:[1,2],nagashi:[]},{type:'adj',riichi:[],d:[1000,-1000,0,0],to:{k:5,honba:1,sticks:0}},{type:'abort',riichi:[]},{type:'chombo',riichi:[],p:3,ri0:[1]},{type:'adj',riichi:[],d:[1000,-1000,0,0]}].entries())assert.equal((await post('games/ok'+i,one(r))).s,200,JSON.stringify(r));
  assert.equal((await post('players/x','null')).s,400);assert.equal((await post('players/x',{op:'set',base:0,data:{name:'a'}},{origin:'null'})).s,403);
  assert.equal(await new Promise((ok,no)=>{const u=new URL(S.u);http.get({host:u.hostname,port:u.port,path:'//'},r=>{r.resume();ok(r.statusCode)}).on('error',no)}),404);
  assert.equal((await post('nope/x',{op:'set',data:{}})).s,404);assert.equal((await post('players/__proto__',{op:'set',base:0,data:{name:'p',ts:1}})).s,200);assert.equal((await post('players/x',{op:'set',base:0,data:{name:'a'}},{origin:'https://evil.example'})).s,403);
  assert.equal((await post('players/x',{op:'set',base:0,data:{name:'a'}},{'content-type':'text/plain'})).s,415);
  await post('players/x',{op:'set',base:0,data:{name:'a',z:'x'.repeat(70000)}}).then(x=>assert.equal(x.s,413));
  // 删除留底
  const used=await post('players/a',{op:'delete',base:p.v});assert.equal(used.s,409);assert.equal(used.d.name,'小林'); // 已经坐进对局里的人删不掉
  const u=await post('players/u',{op:'set',base:0,data:{name:'小林'}}),d=await post('players/u',{op:'delete',base:u.v});assert.equal(d.s,200);assert.match(fs.readFileSync(path.join(dir,'deleted.jsonl'),'utf8'),/小林/);
  const F=path.join(dir,'scorebook.json'),disk=()=>JSON.parse(fs.readFileSync(F,'utf8')).docs,all=async s=>{const o=S;S=s||S;const L=listen();await until(()=>L.ev.some(e=>e[0]=='all'));L.close();S=o;return L.ev.find(e=>e[0]=='all')[1]},on=async(s,...a)=>{const o=S;S=s;const p=post(...a);S=o;return p};
  // 磁盘写不进去：要报错，内存里也不能变，不然手机会以为存上了
  fs.chmodSync(dir,0o500);assert.equal((await post('games/ro',{op:'set',base:0,data:G})).s,500);fs.chmodSync(dir,0o700);assert.ok(!(await all())['games/ro']);
  // 同一个文件夹开了两份服务，轮流记也不会互相盖掉；拿着旧版本的改动照样被拒绝
  {const S2=await boot(),a=await post('games/m1',{op:'set',base:0,data:G}),b=await on(S2,'games/m2',{op:'set',base:0,data:G});assert.equal(b.s,200);
   const c=await post('games/m1',{op:'set',base:a.v,data:{...G,rounds:[{type:'abort'}]}});assert.equal(c.s,200);const st=await on(S2,'games/m1',{op:'set',base:a.v,data:G});assert.equal(st.s,409);assert.equal(st.d.rounds.length,1);
   assert.ok(disk()['games/m1'].d.rounds.length==1&&disk()['games/m2']);
   // 两份同时猛写，一条都不能少
   const l=(await Promise.all([...Array(60)].map((_,i)=>on(i%2?S2:S,'games/n'+i,{op:'set',base:0,data:G})))).filter(x=>x.s!=200);assert.equal(l.length,0);const z=disk();assert.ok([...Array(60).keys()].every(i=>z['games/n'+i]),'两份服务互相盖掉了');assert.ok(!fs.existsSync(path.join(dir,'write.lock')));await stop(S2)}
  // 开着的时候把备份复制回来：读进来接着写，不会被内存里的旧内容盖掉
  {const x=disk();x['games/back']={v:5,d:{...G,note:'从备份回来的'}};fs.writeFileSync(F,JSON.stringify({docs:x}));assert.equal((await post('players/n',{op:'set',base:0,data:{name:'新'}})).s,200);assert.equal(disk()['games/back'].d.note,'从备份回来的');assert.ok((await all())['games/back'])}
  // 写到一半被强行关掉：说过存上的都在，文件是完整的，剩下的半个临时文件不碍事
  {const okd=[];let go=true;const w=(async()=>{for(let i=0;go;i++)try{if((await post('games/kill'+i,{op:'set',base:0,data:{...G,ts:i+1}})).s==200)okd.push(i)}catch{return}})();await until(()=>okd.length>40);S.c.kill('SIGKILL');go=false;await w;
   fs.writeFileSync(F+'.tmp','{"docs":{"games');S=await boot();const x=await all();assert.ok(okd.every(i=>x['games/kill'+i]?.d.ts==i+1));assert.ok(x['games/g1'])}
  // 重启后数据还在、链接不变；换链接后旧的失效、数据还在
  const old=S.u;A.close();B.close();await stop(S);S=await boot();assert.equal(new URL(S.u).pathname,new URL(old).pathname);
  let C=listen();await until(()=>C.ev.some(e=>e[0]=='all'));assert.equal(C.ev.find(e=>e[0]=='all')[1]['games/g1'].d.rounds.length,2);C.close();await stop(S);
  S=await boot(['--new-link']);assert.notEqual(new URL(S.u).pathname,new URL(old).pathname);assert.equal((await fetch(new URL(new URL(old).pathname,S.u))).status,404);
  C=listen();await until(()=>C.ev.some(e=>e[0]=='all'));assert.ok(C.ev.find(e=>e[0]=='all')[1]['games/g1']);C.close();await stop(S);
  // 填了 PUBLIC_URL：转发时没带原来的网址，也认得是自己人；别的网站还是不行
  S=await boot([],{PUBLIC_URL:'https://mj.example.com/'});assert.equal((await post('players/pu',{op:'set',base:0,data:{name:'远'}},{origin:'https://mj.example.com'})).s,200);assert.equal((await post('players/pv',{op:'set',base:0,data:{name:'远'}},{origin:'https://evil.example'})).s,403);
  // 端口被占用、没启动成的 --new-link 不能把正在用的链接换掉
  {const k=fs.readFileSync(path.join(dir,'link-key.txt'),'utf8');await assert.rejects(boot(['--new-link'],{PORT:new URL(S.u).port}),/已经被占用/);assert.equal(fs.readFileSync(path.join(dir,'link-key.txt'),'utf8'),k);await stop(S)}
  // 数据文件坏了要拒绝启动，不能覆盖
  for(const t of['{坏','','{}','{"docs":[]}','{"docs":{"games/a":{"v":1}}}']){fs.writeFileSync(F,t);await assert.rejects(boot(),e=>/战绩文件读不出来/.test(e.message)&&e.message.includes(path.join(dir,'backup')));assert.equal(fs.readFileSync(F,'utf8'),t)}
  console.log('server ok');
}catch(e){console.error(e);process.exitCode=1}finally{try{S.c.kill('SIGKILL')}catch{}fs.rmSync(dir,{recursive:true,force:true})}
