// 离线脚本测试：用假的 caches / fetch 跑 sw.js，看联网取新、断网用旧、换版清旧
// node test/sw.mjs 网页版所在的文件夹
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import assert from 'node:assert/strict';
const dir = process.argv[2] || 'docs', O = 'https://x.github.io', B = O + '/riichi/';
const store = new Map(), key = q => new URL(typeof q == 'string' ? q : q.url, B).href;
class Cache { constructor() { this.m = new Map() } async match(q) { return this.m.get(key(q))?.clone() } async put(q, r) { this.m.set(key(q), r) } async addAll(l) { for (const f of l) { if (f.cache != 'reload') throw new Error('装新版时要绕过浏览器缓存'); const r = await net(f.url); if (!r.ok) throw new Error('装不上 ' + f.url); this.m.set(key(f), r) } } }
const caches = { async open(n) { if (!store.has(n)) store.set(n, new Cache()); return store.get(n) }, async keys() { return [...store.keys()] }, async delete(n) { return store.delete(n) }, async match(q) { for (const c of store.values()) { const r = await c.match(q); if (r) return r } } };
let online = true, tag = '', hits = [];
const net = async q => { const u = new URL(key(q)); hits.push(u.href); if (!online) throw new TypeError('断网'); if (u.origin != O) return new Response('字体'); const f = path.join(dir, u.pathname.slice('/riichi/'.length) || 'index.html'); return fs.existsSync(f) ? new Response(fs.readFileSync(f).toString('latin1') + tag) : new Response('', { status: 404 }) };
const load = src => { const on = {}, self = { addEventListener: (k, f) => on[k] = f, skipWaiting: async () => {}, clients: { claim: async () => {} } }; vm.runInNewContext(src, { self, caches, fetch: net, location: new URL(B + 'sw.js'), URL, Request, Promise, setTimeout, console }); return on };
const wait = async (f, e = {}) => { let p; f({ ...e, waitUntil: x => p = x, respondWith: x => p = x }); return p };
const get = (on, u, mode = 'no-cors', method = 'GET') => wait(on.fetch, { request: { url: new URL(u, B).href, mode, method } });

const src = fs.readFileSync(path.join(dir, 'sw.js'), 'utf8'), html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), css = html.match(/tiles\.css\?v=\w+/)[0], more = html.match(/more\.css\?v=\w+/)[0], rest = html.match(/rest\.css\?v=\w+/)[0], cssOf = f => fs.readFileSync(path.join(dir, f), 'utf8');
assert(!/@@/.test(src + html), '还有没换掉的占位符'); assert(!/googleapis|gstatic/.test(src + html), '字体应该在贴图文件里'); assert(/@font-face\{font-family:"Barlow/.test(cssOf('tiles.css')) && /@font-face\{font-family:"Ma Shan Zheng/.test(cssOf('more.css')), '两种字体都要有'); assert(cssOf('tiles.css').length < 2e5, '首屏要等的贴图太大');
for (const t of [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].flatMap(n => [n + 'm', n + 'p', n + 's']).concat([...'ESWNFC'])) assert.equal((cssOf('tiles.css') + cssOf('more.css') + cssOf('rest.css')).split(`.t${t}{`).length, 2, '牌面 ' + t);
assert(src.includes(css) && src.includes(more) && src.includes(rest), '离线清单里的贴图版本要和页面一致');
let on = load(src); await wait(on.install); await wait(on.activate); assert.equal(store.size, 1);
// 联网：页面取最新的，贴图走缓存
tag = '<!--新-->'; assert.match(await (await get(on, './?demo', 'navigate')).text(), /<!--新-->$/);
hits = []; assert.equal((await get(on, css)).status, 200); assert.equal(hits.length, 0, '贴图不该再下载');
assert(hits.every(u => u.startsWith(O)), '页面不应连别的网站：' + hits.find(u => !u.startsWith(O)));
// 断网：页面、贴图（含字体）、演示都还在，页面和贴图是同一套
online = false; assert.doesNotMatch(await (await get(on, './', 'navigate')).text(), /<!--新-->$/); assert.match(await (await get(on, './?demo', 'navigate')).text(), /日麻|æ/);
for (const f of [css, more, rest, 'demo.js', 'manifest.webmanifest', 'icon-192.png']) assert.equal((await get(on, f)).status, 200, f);
// 提交类请求不拦
assert.equal(await get(on, './', 'cors', 'POST'), undefined);
// 换版：旧缓存清掉，以前单独存字体的那份也清掉
store.set('riichi-scorebook-fonts', new Cache()); online = true; on = load(src.replace(/P\+'\w+', FILES/, "P+'next', FILES")); hits = []; await wait(on.install); assert(!hits.some(u => u.includes('?v=')), '换版时没变的贴图不该再下载'); await wait(on.activate); assert.deepEqual([...store.keys()].sort(), ['riichi-scorebook-next']); online = false; assert.equal((await get(on, more)).status, 200); online = true;
// 缓存一直不回应：三秒后改去网上取；断网而缓存只是慢，仍然等到缓存
const real = caches.match; let slow = 1e9; caches.match = q => new Promise(r => { const t = setTimeout(() => r(real(q)), slow); if (slow > 1e8) t.unref() });
const w0 = Date.now(), [a, b] = await Promise.all([get(on, more), (async () => { slow = 3600; online = true; const p = get(on, css); await new Promise(r => setTimeout(r, 2500)); online = false; return p })()]);
assert.equal(a.status, 200); assert.equal(b.status, 200); assert(Date.now() - w0 < 9000, '等太久'); caches.match = real; online = true;
for (const f of JSON.parse(fs.readFileSync(path.join(dir, 'manifest.webmanifest'), 'utf8')).icons.map(i => i.src).concat('apple-touch-icon.png', 'cover.jpg', '.nojekyll')) assert(fs.existsSync(path.join(dir, f)), '缺 ' + f);
console.log('离线 ok：联网取新，断网可开，换版清旧');
