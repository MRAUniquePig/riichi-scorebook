#!/usr/bin/env python3
"""拼出 dist/index.html（正式页）和 dist/t/index.html（带模拟数据的测试页），然后跑算分测试。用法：python3 build.py"""
import glob,os,re,shutil,subprocess,time
D=os.path.dirname(os.path.abspath(__file__));os.chdir(D);r=lambda f:open(f).read().rstrip('\n')
J=lambda g:'\n'.join(r(f) for f in sorted(glob.glob(g)))
# 发给浏览器的那份不带注释，小一成多；源码里照留。只去整行的，和行尾带汉字的，字符串里的碰不到
CJ='[\u3400-\u9fff]'
def lean(s):s=re.sub(r'(?m)^[ \t]*//.*\n','',s);s=re.sub(r'(?ms)^[ \t]*/\*.*?\*/[ \t]*\n','',s);return re.sub(r'(?m)(?<=[;,{}()\]]) //(?= ?\S)[^\'"`\n]*'+CJ+r'[^\'"`\n]*$','',s)
lcss=lambda s:re.sub(r'(?m)^\n','',re.sub(r'(?s)/\*.*?\*/','',s))
tiles=r('tiles.css')+'\n'+r('web/fonts.css')+'\n' # 字体并进贴图，一起缓存，断网也在
h0=r('page.html').replace('@@CSS@@',lcss(J('css/*.css'))).replace('@@CORE@@',lean(r('core.js')+'\n').rstrip('\n')).replace('@@UI@@',lean(J('ui/*.js')+'\n').rstrip('\n'))+'\n';h=h0.replace('@@HEAD@@','<link rel="stylesheet" href="tiles.css">')
os.makedirs('dist/t',exist_ok=True);open('dist/index.html','w').write(h)
shutil.copy('server.mjs','dist/')
# 变量里写了旧浏览器不认的单位，用到它的宽高会整个失效，前面写的退路也不管用（iOS 15 上例牌全不见，就是这样来的）
m=re.search(r'--(?!cq:)[\w-]+:[^;{}]*\d(?:cqw|cqi|dvh|svh|lvh)\b[^;}]*',lcss(J('css/*.css')));assert not m,'变量里不能直接用新单位：'+m[0]
i=h.index('</script>',h.index('<script id="core">'))+9
open('dist/t/index.html','w').write(h[:i]+r('test/mock.html')+f'<script src="seed.js?{time.time()}"></script>'+h[i:])
for f in('test/seed.js','test/sweep.html'):open('dist/t/'+f[5:],'w').write(r(f).replace('@@KAI@@',r('web/fonts.txt').strip()))
js=[m for m in re.findall(r'<script(?: id="core")?>(.*?)</script>',h,re.S)];open('dist/check.js','w').write('\n'.join(js));subprocess.run(['node','--check','dist/check.js'],check=True)
subprocess.run(['node','test/score.js'],check=True);subprocess.run(['node','test/yaku.js'],check=True);subprocess.run(['node','test/old.js'],check=True);subprocess.run(['node','test/hand.js'],check=True);subprocess.run(['node','test/stat.js'],check=True);print(len(h.encode()),'字节')
# GitHub Pages 版：多了图标、离线和演示数据
import hashlib;W='docs/';os.makedirs(W,exist_ok=True);H=lambda b:hashlib.sha256(b).hexdigest()[:10];rb=lambda f:open(f,'rb').read()
# 贴图拆成三份：一打开就用得上的留在 tiles.css；书法字和名次、首页要用的几张牌放 more.css，紧接着下；其余的牌面和底纹放 rest.css，最后下。页面不等后两份
KEEP='1m 1p E S W N C'.split();NEAR='2m 3m 4m F P'.split()
def late(l):m=re.match(r'\.t(\d[mps]|[A-Z])\{',l);return m and m[1] not in KEEP or l.startswith((':root{--felt','@font-face{font-family:"Ma Shan Zheng"'))
near=lambda l:l.startswith('@font-face') or re.match(r'\.t(\d[mps]|[A-Z])\{',l) and re.match(r'\.t(\d[mps]|[A-Z])\{',l)[1] in NEAR
L=tiles.split('\n');core='\n'.join(l for l in L if not late(l)).rstrip()+'\nhtml{--felt:none;--paper:none}\n';more='\n'.join(l for l in L if late(l) and near(l))+'\n';rest='\n'.join(l for l in L if late(l) and not near(l))+'\n';assert core.count('{')+more.count('{')+rest.count('{')==tiles.count('{')+1 and 1.5e5<len(more)<2.6e5<len(rest),(len(core),len(more),len(rest))
tv=H(core.encode());mv=H(more.encode());sv=H(rest.encode());site=os.environ.get('SITE','https://mrauniquepig.github.io/riichi-scorebook').rstrip('/');w=re.sub(r'<meta name="claude:search"[^>]*>\n','',h0).replace('@@HEAD@@',r('web/head.html').replace('@@TV@@',tv).replace('@@MV@@',mv).replace('@@SV@@',sv).replace('@@SITE@@',site+'/' if site else ''))
# 网慢时先看到名字和“正在打开”：样式和脚本都挪到这一小块后面，边下边等
a=w.index('<link rel="stylesheet" href="tiles.css');b=r('web/splash.html').split('\n---\n');w=w[:a]+b[0]+'\n</head>\n<body>\n'+b[1]+'\n'+w[a:].replace('</head>\n<body>\n','',1);assert w.count('<body>')==w.count('</head>')==1
ver=H(w.encode()+rb('web/demo.js')+rb('web/sw.js'));open(W+'index.html','w').write(w.replace('@@VER@@',ver))
for f in('demo.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-mask.png','apple-touch-icon.png','cover.jpg','fonts-license.txt'):
    if os.path.exists('web/'+f):shutil.copy('web/'+f,W)
for d in('dist/','dist/t/'):open(d+'tiles.css','w').write(tiles)
open(W+'tiles.css','w').write(core);open(W+'more.css','w').write(more);open(W+'rest.css','w').write(rest)
open(W+'sw.js','w').write(r('web/sw.js').replace('@@VER@@',ver).replace('@@TV@@',tv).replace('@@MV@@',mv).replace('@@SV@@',sv)+'\n');open(W+'.nojekyll','w').close()
for f in('web/demo.js','docs/sw.js'):subprocess.run(['node','--check',f],check=True)
