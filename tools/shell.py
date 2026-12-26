"""tools/pages/*.html 套上页头 → 根目录的网页。每个片段头几行写 title: / desc: / pian: / js:"""
import glob, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); U = 'https://wanglu2016.github.io/wulixue-jiangyu/'
for p in glob.glob(R + '/tools/pages/*.html'):
    s = open(p, encoding='utf8').read(); head, body = s.split('\n---\n', 1); h = dict(l.split(':', 1) for l in head.split('\n')); h = {k.strip(): v.strip() for k, v in h.items()}
    n = os.path.basename(p)[:-5]; title = '物理学疆域图' if n == 'index' else h['title'] + '｜物理学疆域图'
    js = ''.join(f'<script src="assets/{j}"></script>\n' for j in ['site.js'] + h['js'].split())
    img = U + 'assets/preview' + ('' if n == 'index' else '-' + n) + '.jpg'
    open(f'{R}/{n}.html', 'w', encoding='utf8').write(f'''<!DOCTYPE html>
<html lang="zh-CN" class="{h.get('pian', 'fu')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{h['desc']}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{h['desc']}"><meta property="og:image" content="{img}">
<link rel="icon" href="assets/icon.svg">
<link rel="stylesheet" href="assets/fonts/fonts.css"><link rel="stylesheet" href="assets/site.css">
</head>
<body data-p="{n}" data-pian="{h.get('pian', 'fu')}">
{body.strip()}
{js}</body>
</html>
''')
    print(n)
