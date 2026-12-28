// 多台手机的同步测试：起一个临时的记分服务，前面挡一层可以拖慢、丢回应、断线的代理。/web/ 下面是只存在浏览器里的那一版，测几个标签页、存满、导入和分享链接。
// node test/lab.mjs [端口]，然后打开打印出来的地址，结果在 window.res
import http from 'node:http';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawn} from 'node:child_process';
const PORT=+(process.argv[2]||8945),dir=fs.mkdtempSync(path.join(os.tmpdir(),'rs-lab-')),F={};
// 旧版本可能留下的坏对局：页面要能跳过它
fs.writeFileSync(path.join(dir,'scorebook.json'),JSON.stringify({docs:{'games/bad':{v:1,d:{mode:4,len:'south',rule:{start:25000,ret:30000,uma:[30,10,-10,-30]},seats:['constructor','a','b','c'],rounds:[{type:'ron'}],ts:1,status:'live',note:''}}}}));
const c=spawn('node',[new URL('../dist/server.mjs',import.meta.url).pathname],{env:{...process.env,PORT:'0',DATA_DIR:dir}});let o='';
const up=await new Promise(ok=>c.stdout.on('data',b=>{o+=b;const m=o.match(/http:\/\/localhost:(\d+)(\/t\/[\w-]+\/)/);if(m)ok({port:+m[1],k:m[2]})}));
const wait=ms=>new Promise(z=>setTimeout(z,ms)),live=new Set();
http.createServer(async(q,r)=>{const u=new URL(q.url,'http://x');
  if(u.pathname=='/ctl'){for(const[k,v]of u.searchParams)F[k]=+v;if(F.cut){for(const s of live)s.destroy();live.clear()}return r.end('ok')}
  if(u.pathname=='/'){r.setHeader('content-type','text/html; charset=utf-8');return r.end(fs.readFileSync(new URL('./sync.html',import.meta.url),'utf8').replace('@@K@@',up.k))}
  const W=u.pathname.match(/^\/web\/(index\.html|tiles\.css|demo\.js|[\w-]+\.png|manifest\.webmanifest)?$/);if(W){const f=W[1]||'index.html';r.setHeader('content-type',{html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript'}[f.split('.').pop()]||'application/octet-stream');return r.end(fs.readFileSync(new URL('../docs/'+f,import.meta.url)))}
  if(u.pathname.startsWith('/web/')){r.statusCode=404;return r.end()}
  if(F.cut)return q.socket.destroy();
  // 每台“手机”带着自己的 ?d=编号 打开页面，按编号拖慢或丢回应
  const d=(q.headers.referer||'').match(/[?&]d=(\d)/)?.[1]??u.searchParams.get('d')??'',b=[];for await(const x of q)b.push(x);const post=q.method=='POST',drop=post&&F['drop'+d]>0;if(drop)F['drop'+d]--;
  if(post&&F['req'+d])await wait(F['req'+d]);
  const p=http.request({host:'127.0.0.1',port:up.port,path:q.url,method:q.method,headers:{...q.headers,'x-forwarded-host':q.headers.host}},async s=>{
    const h={...s.headers};delete h['content-security-policy'];delete h['referrer-policy'];if(drop){s.resume();return q.socket.destroy()}
    if(post&&F['res'+d])await wait(F['res'+d]);r.writeHead(s.statusCode,h);s.pipe(r);if(u.pathname.endsWith('/live')){live.add(r.socket);r.on('close',()=>{live.delete(r.socket);p.destroy()})}});
  p.on('error',()=>r.destroy());p.end(Buffer.concat(b))}).listen(PORT,'127.0.0.1',()=>console.log(`http://127.0.0.1:${PORT}/`));
const bye=()=>{c.kill();fs.rmSync(dir,{recursive:true,force:true});process.exit()};process.on('SIGINT',bye);process.on('SIGTERM',bye);
