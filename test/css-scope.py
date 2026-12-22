# 找重名的样式类：某个分区的样式文件里写了类名，而别的分区的页面也在用
import re,glob
own={'20-table.css':['20-table.js','25-fx.js'],'40-ends.css':['10-start.js','30-form.js','40-log.js','45-ends.js','80-poster.js'],'50-dex.css':['50-rank.js','55-points.js','55-style.js','55-yaku.js','60-settings.js','70-chart.js']}
use={}
for f in glob.glob('ui/*.js'):
    s=open(f,encoding='utf8').read();c=set()
    for m in re.findall(r'class(?:Name)?=\\?["`]([^"`]*)',s):
        c|=set(re.findall(r'[A-Za-z][\w-]*',re.sub(r'\$\{.*?\}',lambda k:' '.join(re.findall(r"'([\w -]+)'",k.group(0))),m)))
    use[f[3:]]=c
for css,mine in own.items():
    s=re.sub(r'/\*.*?\*/','',open('css/'+css,encoding='utf8').read(),flags=re.S);s=re.sub(r'url\("[^"]*"\)','',s)
    for sel in re.findall(r'([^{}]+)\{',s):
        for part in re.split(r',(?![^(]*\))',sel):
            part=part.strip()
            if part.startswith('@') or not part: continue
            cl=re.findall(r'\.([A-Za-z][\w-]*)',part)
            if not cl: continue
            # 一个选择器里所有类都被同一个别的文件用到，就可能串味
            for f,u in use.items():
                if f not in mine and all(c in u or c=='n' for c in cl) : print(css,'|',part,'|',f)
