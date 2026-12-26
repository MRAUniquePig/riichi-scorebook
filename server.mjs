#!/usr/bin/env node
// 日麻战绩本的服务端。不需要账号，也不需要安装任何依赖：node server.mjs
// 朋友拿到链接就能看、能记。链接里的一串字符就是钥匙，知道链接的人都能改数据。
//
//   node server.mjs             启动，在终端里显示链接
//   node server.mjs --open      启动并在这台电脑上打开页面
//   node server.mjs --new-link  换一个新链接，旧链接失效，数据不变
//
// 环境变量：PORT（默认 8787）、DATA_DIR（默认本目录下的 data）、
//          PUBLIC_URL（放到公网时填外部网址，例如 https://example.com）
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import {execFile} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 8787);
const DATA = process.env.DATA_DIR || path.join(HERE, 'data');
const PUBLIC = (process.env.PUBLIC_URL || '').replace(/\/+$/, '');
const FILE = path.join(DATA, 'scorebook.json'), KEYF = path.join(DATA, 'link-key.txt'), BAK = path.join(DATA, 'backup'), GONE = path.join(DATA, 'deleted.jsonl');
const MAX_BODY = 64 * 1024, MAX_DOCS = 20000, MAX_CLIENTS = 200, KEEP_BACKUPS = 60, MAX_GONE = 20 * 1024 * 1024;

/* ---------- 数据 ---------- */
fs.mkdirSync(BAK, {recursive: true, mode: 0o700});
const newKey = () => [...crypto.randomBytes(14)].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
let NEWK = ''; // 新钥匙等真正启动以后才写进文件：端口被占用、没启动成的话，旧链接还能用
if (process.argv.includes('--new-link') || !fs.existsSync(KEYF)) NEWK = newKey();
const KEY = NEWK || fs.readFileSync(KEYF, 'utf8').trim(), ROOT = `/t/${KEY}/`;
if (!/^[\w-]{8,64}$/.test(KEY)) throw new Error(`${KEYF} 里的钥匙格式不对，删掉它再启动会生成新的`);

// docs: { 'games/xxx': {v: 版本号, d: 内容} }。文件损坏时直接报错退出，绝不拿空数据盖掉它
let docs = Object.create(null), mark = '';
const stamp = () => { try { const s = fs.statSync(FILE); return [s.ino, s.size, s.mtimeMs].join(); } catch { return ''; } };
function load() {
  const m = stamp(), next = Object.create(null); if (!m) return;
  try {
    const x = JSON.parse(fs.readFileSync(FILE, 'utf8'))?.docs, isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
    if (!isObj(x)) throw new Error('没有 docs 这一项');
    for (const k in x) if (!isObj(x[k]) || !Number.isFinite(x[k].v) || !isObj(x[k].d)) throw new Error(`${k} 这一条不完整`);
    docs = Object.assign(next, x); mark = m;
  } catch (e) { throw new Error(`战绩文件读不出来（${e.message}），没有改动它：\n    ${FILE}\n  每天的备份在 ${BAK}\n  把最近一天的备份复制过来，改名成 scorebook.json，再启动。`); }
}
// 文件被别的程序换过（恢复了备份，或者同一个文件夹开了第二份服务）：先读进来，再接着写
const sync = () => { const m = stamp(); if (m && m !== mark) { load(); cast('all', docs); } };
try { load(); } catch (e) { console.error('\n  ' + e.message + '\n'); process.exit(1); }

const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
function persist(next) {
  const b = path.join(BAK, today() + '.json');
  if (fs.existsSync(FILE) && !fs.existsSync(b)) { // 每天第一次改动前留一份备份
    fs.copyFileSync(FILE, b + '.tmp'); fs.renameSync(b + '.tmp', b);
    for (const f of fs.readdirSync(BAK).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort().slice(0, -KEEP_BACKUPS)) fs.unlinkSync(path.join(BAK, f));
  }
  const tmp = FILE + '.tmp', fd = fs.openSync(tmp, 'w', 0o600);
  try { fs.writeFileSync(fd, JSON.stringify({docs: next})); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tmp, FILE); mark = stamp();
}

// 同一个文件夹开了两份服务时，读和写要排队，不然会互相盖掉。锁里写着是谁：那一份已经不在了，或者 5 秒没动静，就接手
const LOCK = path.join(DATA, 'write.lock'), ME = process.pid + '@' + os.hostname(), nap = new Int32Array(new SharedArrayBuffer(4));
const idle = () => { try {
  const [pid, host] = fs.readFileSync(LOCK, 'utf8').split('@'), old = Date.now() - fs.statSync(LOCK).mtimeMs;
  if (old > 5000) return true; if (host !== os.hostname()) return false;
  try { process.kill(+pid, 0); return false; } catch (e) { return e.code === 'ESRCH'; }
} catch { return false; } };
function locked(f) {
  for (let i = 0; ; i++) try { fs.writeFileSync(LOCK, ME, {flag: 'wx', mode: 0o600}); break; } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    if (idle()) try { fs.unlinkSync(LOCK); } catch {} else if (i > 1200) throw new Error('另一份服务一直占着数据文件'); else Atomics.wait(nap, 0, 0, 5);
  }
  try { return f(); } finally { try { fs.unlinkSync(LOCK); } catch {} }
}
// 最近写成的两千次：手机没收到回应会重发，编号对得上就直接回“存好了”
const past = new Map();
let lastV = 0; const nextV = c => lastV = Math.max(Date.now(), lastV + 1, (c?.v ?? 0) + 1);

/* ---------- 内容检查 ---------- */
const str = (x, n) => typeof x === 'string' && x.length <= n, num = x => typeof x === 'number' && Number.isFinite(x);
const at = (i, n) => Number.isInteger(i) && i >= 0 && i < n, set = (a, n) => a == null || (Array.isArray(a) && new Set(a).size === a.length && a.every(i => at(i, n)));
const small = x => Number.isInteger(x) && x >= 0 && x < 200;
const ruleOk = (r, n) => !!r && num(r.start) && r.start > 0 && num(r.ret) && Array.isArray(r.uma) && r.uma.length === n && r.uma.every(num) && str(r.name ?? '', 60) && str(r.tie ?? '', 20) && typeof (r.kiri ?? false) === 'boolean' && typeof (r.dbl ?? false) === 'boolean' && num(r.goal ?? 0);
const taskOk = t => t == null || (Array.isArray(t) && t.length < 10 && new Set(t).size === t.length && t.every(y => str(y, 19)));
const winOk = (w, r, n) => !!w && at(w.p, n) && (r.type !== 'ron' || w.p !== r.loser) && small(w.han) && w.han > 0 && small(w.fu ?? 0) && small(w.dora ?? 0) && (w.yaku == null || (Array.isArray(w.yaku) && w.yaku.length <= 40 && w.yaku.every(y => str(y, 19)))) && (w.pao == null || (at(w.pao, n) && w.pao !== w.p)) && str(w.tl ?? '', 60) && taskOk(w.tk);
const toOk = (t, n) => t == null || (typeof t === 'object' && at(t.k, 4 * n) && at(t.honba, 100) && at(t.sticks, 100));
const roundOk = (r, n) => !!r && typeof r === 'object' && set(r.riichi, n) && set(r.tenpai, n) && set(r.nagashi, n) && set(r.ri0, n) && str(r.note ?? '', 400) && str(r.why ?? '', 19) && (
  r.type === 'abort' || r.type === 'draw' || (r.type === 'chombo' && at(r.p, n)) || (r.type === 'adj' && Array.isArray(r.d) && r.d.length === n && r.d.every(num) && toOk(r.to, n))
  || ((r.type === 'ron' ? at(r.loser, n) : r.type === 'tsumo' && r.w?.length === 1) && Array.isArray(r.w) && r.w.length > 0 && r.w.length < n && new Set(r.w.map(w => w?.p)).size === r.w.length && r.w.every(w => winOk(w, r, n))));
const SHAPE = {
  players: (d, id) => str(d.name, 40) && d.name.trim() && num(d.ts ?? 0),
  settings: (d, id) => id === 'main' && (d.r4 == null || ruleOk(d.r4, 4)) && (d.r3 == null || ruleOk(d.r3, 3)),
  games: d => (d.mode === 3 || d.mode === 4) && (d.len === 'south' || d.len === 'east') && num(d.ts) && str(d.note ?? '', 400)
    && Array.isArray(d.seats) && d.seats.length === d.mode && d.seats.every(s => str(s, 64)) && set(d.ri, d.mode)
    && Array.isArray(d.rounds) && d.rounds.length <= 200 && d.rounds.every(r => roundOk(r, d.mode))
    && ruleOk(d.rule, d.mode) && taskOk(d.task) && (d.task == null || (d.mode === 4 && d.task.length > 0))
    && (d.status === 'live' || (d.status === 'done' && Array.isArray(d.final) && d.final.length === d.mode && d.final.every(num))),
};

/* ---------- 实时推送 ---------- */
const clients = new Set();
const send = (res, ev, data) => res.write(`event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`);
const cast = (ev, data) => { for (const c of clients) send(c, ev, data); };
setInterval(() => { // 连着但一分钟收不下数据的（多半已经断了），关掉它，免得积压占内存
  for (const c of clients) if (!c.writableNeedDrain) c.stuck = 0; else if ((c.stuck = (c.stuck || 0) + 1) > 4) c.destroy();
  try { sync(); } catch (e) { console.error(e.message); }
  cast('ping', clients.size);
}, 15000).unref();

/* ---------- 网页文件 ---------- */
const HEAD = {
  'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src data:; img-src 'self' data: blob:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};
const TYPES = {'index.html': 'text/html; charset=utf-8', 'tiles.css': 'text/css; charset=utf-8'}, cache = {};
function page(req, res, name) {
  const f = path.join(HERE, name), m = fs.statSync(f).mtimeMs;
  if (cache[name]?.m !== m) { const raw = fs.readFileSync(f); cache[name] = {m, raw, gz: zlib.gzipSync(raw), tag: '"' + crypto.createHash('sha256').update(raw).digest('base64url').slice(0, 20) + '"'}; }
  const c = cache[name], h = {...HEAD, 'Content-Type': TYPES[name], 'Cache-Control': 'no-cache', ETag: c.tag, Vary: 'Accept-Encoding'};
  if (req.headers['if-none-match'] === c.tag) return res.writeHead(304, h).end();
  const gz = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  res.writeHead(200, gz ? {...h, 'Content-Encoding': 'gzip'} : h).end(req.method === 'HEAD' ? undefined : gz ? c.gz : c.raw);
}

/* ---------- 链接 ---------- */
// 朋友能访问的局域网地址；跳过代理和虚拟机的虚拟网卡
const lan = () => Object.entries(os.networkInterfaces()).filter(([n]) => !/^(utun|tun|tap|docker|veth|vmnet|awdl|llw)/.test(n)).flatMap(([n, l]) => l.filter(a => a.family === 'IPv4' && !a.internal && !/^(169\.254|198\.1[89])\./.test(a.address)).map(a => [n, a.address]))
  .sort(([a], [b]) => /^(en|eth|wl)/.test(b) - /^(en|eth|wl)/.test(a)).map(([, a]) => a);
const port = () => server.address().port;
const links = () => PUBLIC ? [PUBLIC + ROOT] : lan().map(a => `http://${a}:${port()}${ROOT}`);

/* ---------- 请求 ---------- */
const json = (res, code, x) => res.writeHead(code, {...HEAD, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}).end(JSON.stringify(x));
const body = req => new Promise((ok, no) => { let n = 0; const b = []; req.on('data', c => { n += c.length; if (n <= MAX_BODY) b.push(c); else if (n > 64 * MAX_BODY) req.destroy(); else { b.length = 0; no(Object.assign(new Error('too large'), {code: 413})); } }); req.on('end', () => ok(Buffer.concat(b).toString('utf8'))); req.on('error', no); });

// 返回 [状态码, 内容]。全程不等待别的事，读文件、比版本、写文件一口气做完
function write(kind, id, k, op, base, data, rid) {
  sync(); const cur = docs[k];
  if (rid && past.has(rid)) return [200, {v: past.get(rid)}];
  if ((base ?? 0) !== (cur?.v ?? 0)) return [409, {error: 'conflict', v: cur?.v ?? 0, d: cur?.d ?? null}];
  const v = nextV(cur), next = Object.assign(Object.create(null), docs);
  const ok = out => { if (rid) { past.set(rid, out); if (past.size > 2000) past.delete(past.keys().next().value); } return [200, {v: out}]; };
  if (op === 'delete') {
    if (!cur) return ok(0);
    // 另一台手机刚让他坐下开了一桌：不能删，不然那一场里没有名字
    if (kind === 'players' && Object.keys(docs).some(q => q.startsWith('games/') && docs[q].d.seats?.includes?.(id))) return [409, {error: 'conflict', v: cur.v, d: cur.d}];
    if (fs.existsSync(GONE) && fs.statSync(GONE).size > MAX_GONE) fs.renameSync(GONE, GONE.replace('.jsonl', '.old.jsonl'));
    fs.appendFileSync(GONE, JSON.stringify({at: new Date().toISOString(), k, d: cur.d}) + '\n', {mode: 0o600}); // 删掉的留底，可以找回
    delete next[k]; persist(next); docs = next; cast('doc', {k, v, d: null}); // v 告诉手机是哪一刻删的，更早的内容不能再回来
    return ok(0);
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return [400, {error: 'invalid'}];
  if (op === 'update' && !cur) return [409, {error: 'conflict', v: 0, d: null}];
  const d = op === 'update' ? {...cur.d, ...data} : data;
  if (!SHAPE[kind](d, id)) return [400, {error: 'invalid'}];
  if (!cur && Object.keys(docs).length >= MAX_DOCS) return [507, {error: 'full'}];
  next[k] = {v, d}; persist(next); docs = next; cast('doc', {k, v, d});
  return ok(v);
}
const PUB = (() => { try { return new URL(PUBLIC).host; } catch { return ''; } })();

const server = http.createServer(async (req, res) => {
  try {
    const p = req.url.split('?')[0];
    if (!p.startsWith(ROOT)) return res.writeHead(404, {...HEAD, 'Content-Type': 'text/plain; charset=utf-8'}).end('链接不对，或者已经换了新链接。请找记分的朋友再要一次。');
    const r = p.slice(ROOT.length), get = req.method === 'GET' || req.method === 'HEAD';
    if (get && (r === '' || r === 'index.html')) return page(req, res, 'index.html');
    if (get && r === 'tiles.css') return page(req, res, 'tiles.css');
    if (get && r === 'api/links') return json(res, 200, {links: links(), lan: !PUBLIC});
    if (get && r === 'api/live') {
      if (clients.size >= MAX_CLIENTS) return json(res, 503, {error: 'busy'});
      res.writeHead(200, {...HEAD, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no'});
      try { sync(); } catch (e) { console.error(e.message); }
      clients.add(res); send(res, 'all', docs); cast('ping', clients.size);
      return void res.on('close', () => { clients.delete(res); cast('ping', clients.size); });
    }
    const m = r.match(/^api\/doc\/(players|games|settings)\/([\w-]{1,64})$/);
    if (!m || req.method !== 'POST') return json(res, 404, {error: 'not_found'});
    const from = req.headers.origin?.replace(/^https?:\/\//, ''); // 转发服务不一定带上原来的网址，填了 PUBLIC_URL 就也认它
    if (from && from !== (req.headers['x-forwarded-host'] || req.headers.host) && from !== PUB) return json(res, 403, {error: 'origin'});
    if (!/^application\/json\b/.test(req.headers['content-type'] || '')) return json(res, 415, {error: 'type'});

    // {op:'set'|'update'|'delete', base:改动所依据的版本, data, rid:这次写入的编号}。版本对不上说明别人先改了，拒绝并给出最新内容
    const {op, base, data, rid} = JSON.parse(await body(req)) ?? {}, k = m[1] + '/' + m[2];
    if (!['set', 'update', 'delete'].includes(op)) return json(res, 400, {error: 'invalid'});
    const [code, out] = locked(() => write(m[1], m[2], k, op, base, data, str(rid, 60) && rid ? k + ' ' + rid : ''));
    return json(res, code, out);
  } catch (e) {
    if (res.headersSent || res.destroyed) return void res.destroy();
    const code = e.code === 413 ? 413 : e instanceof SyntaxError ? 400 : ['ENOSPC', 'EDQUOT'].includes(e.code) ? 507 : 500;
    if (code >= 500) console.error(new Date().toLocaleString(), code === 507 ? '这台电脑的硬盘满了，刚才的改动没有存上。腾出空间后再记。' : e.message);
    json(res, code, {error: code === 507 ? 'full' : code === 500 ? 'server' : 'invalid'});
  }
});
server.on('error', async e => {
  // 已经开着就直接打开页面，不再启动第二份
  if (e.code === 'EADDRINUSE' && process.argv.includes('--open')) try { const u = `http://localhost:${PORT}${ROOT}`; if ((await fetch(u + 'api/links')).ok) { console.log('战绩本已经在运行，直接打开页面。'); return void execFile('open', [u], () => process.exit(0)); } } catch {}
  console.error(e.code === 'EADDRINUSE' ? `端口 ${PORT} 已经被占用，可能战绩本已经开着了。也可以换个端口：PORT=8788 node server.mjs` : e.message); process.exit(1);
});
server.listen(PORT, () => {
  if (NEWK) fs.writeFileSync(KEYF, NEWK + '\n', {mode: 0o600});
  const local = `http://localhost:${port()}${ROOT}`, l = links();
  console.log(`\n  日麻战绩本已启动\n\n  这台电脑：${local}\n${l.map(u => '  朋友手机：' + u).join('\n') || '  没有连上网络，朋友暂时打不开'}\n\n  ${PUBLIC ? '' : '朋友要和这台电脑连同一个 Wi-Fi。'}页面里点“邀请朋友”有二维码。\n  关掉这个窗口就会停止，数据保存在 ${DATA}\n`);
  if (process.argv.includes('--open') && process.platform === 'darwin') execFile('open', [local], () => {});
});
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { for (const c of clients) c.end(); server.close(); process.exit(0); });
