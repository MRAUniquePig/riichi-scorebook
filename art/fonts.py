#!/usr/bin/env python3
"""把页面用的两种字体取回来，只留用到的字，写成 web/fonts.css，拼页面时并进 tiles.css。
标题里用了新字：加进 web/fonts.txt，再跑 python3 art/fonts.py（要联网，只在这时连一次 Google Fonts）"""
import base64,os,re,urllib.parse,urllib.request
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15' # 报成普通浏览器，才会给 woff2
get=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=30).read()
css=lambda q:get('https://fonts.googleapis.com/css2?family='+q).decode()
face=lambda n,w,b:'@font-face{font-family:"%s";font-weight:%d;font-display:block;src:url(data:font/woff2;base64,%s) format("woff2")}'%(n,w,base64.b64encode(b).decode())
url=lambda c:re.search(r"url\((https://fonts\.gstatic\.com/[^)]+)\) format\('woff2'\)",c).group(1)
t=''.join(sorted(set(open('web/fonts.txt',encoding='utf8').read())-set('\n')))
kai=get(url(css('Ma+Shan+Zheng&text='+urllib.parse.quote(t))))
num=get(url(css('Barlow+Semi+Condensed:wght@600').split('/* latin */')[1]))
for b in(kai,num):assert b[:4]==b'wOF2','取回来的不是字体'
open('web/fonts.css','w').write('/* Ma Shan Zheng、Barlow Semi Condensed：SIL Open Font License 1.1，全文见 fonts-license.txt */\n'+face('Ma Shan Zheng',400,kai)+'\n'+face('Barlow Semi Condensed',600,num)+'\n')
print(len(t),'个字，书法',len(kai)//1024,'KB，数字',len(num)//1024,'KB')
