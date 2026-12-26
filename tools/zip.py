"""打离线包 → download/wulixue-jiangyu-site.zip"""
import glob, os, zipfile
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R); os.makedirs('download', exist_ok=True)
o = 'download/wulixue-jiangyu-site.zip'; T = '双击 index.html 即可打开，不用联网。\n建议用新一点的 Chrome、Edge、Safari 或 Firefox。\n在线版：https://wanglu2016.github.io/wulixue-jiangyu/\n'
with zipfile.ZipFile(o, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    z.writestr('wulixue-jiangyu/使用说明.txt', T)
    for p in sorted(glob.glob('*.html') + ['README.md', 'LICENSE'] + glob.glob('assets/**', recursive=True)):
        if os.path.isfile(p) and not os.path.basename(p).startswith('preview'): z.write(p, 'wulixue-jiangyu/' + p)
print(os.path.getsize(o) // 1024, 'KB')
