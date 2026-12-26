"""预览图 → assets/preview*.jpg。先在仓库根目录跑 python3 -m http.server 8123"""
from playwright.sync_api import sync_playwright
J = [('', 'index.html', '', 900), ('-yuanliu', 'yuanliu.html', "__v.v.fly(520-1400*.4,430-1330*.4,.4,0);__v.go(__v.F.find(f=>f.n==='量子假说'),0)", 700),
     ('-hesu', 'hesu.html?pian=zheng', '__v.setSea(__v.s2u(17.16))', 1500), ('-lizi', 'lizi.html', '', 900), ('-guangpu', 'guangpu.html', "__v.tab('b')", 1200),
     ('-changshu', 'changshu.html', "__v.setM('b')", 900), ('-tuiyan', 'tuiyan.html?pian=zheng', "__v.open_('黑洞')", 5000), ('-dutu', 'dutu.html', '', 700)]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for n, u, js, w in J:
        g = b.new_page(viewport=dict(width=1440, height=900)); g.on('pageerror', lambda e: print('错误', n, e)); g.goto('http://localhost:8123/' + u); g.wait_for_timeout(900)
        if js: g.evaluate(js)
        g.wait_for_timeout(w); g.screenshot(path=f'assets/preview{n}.jpg', type='jpeg', quality=86); g.close()
