"""把页面、脚本、数据里出现的字找出来，按用字裁剪字体。FONTS 指向放原字体的目录"""
import glob, os, subprocess, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F = os.environ['FONTS']
s = ''.join(open(p, encoding='utf8').read() for p in glob.glob(R + '/*.html') + glob.glob(R + '/assets/*.js') + glob.glob(R + '/assets/*.css'))
cs = {c for c in s if ord(c) > 31} | set(map(chr, range(32, 127))) | set('αβγδεζηθικλμνξοπρστυφχψωΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻₀₁₂₃₄₅₆₇₈₉·×−–—…、。，；：？！“”‘’（）《》〈〉ħℏ')
t = '/tmp/yongzi.txt'; open(t, 'w', encoding='utf8').write(''.join(sorted(cs)))
for src, out in [('marker.ttf', 'bi'), ('sans-Regular.otf', 'hei-400'), ('sans-Bold.otf', 'hei-700')]:
    o = f'{R}/assets/fonts/{out}.woff2'
    subprocess.run(['pyftsubset', f'{F}/{src}', f'--text-file={t}', '--flavor=woff2', '--layout-features=*', f'--output-file={o}'], check=True)
    print(out, os.path.getsize(o) // 1024, 'KB')
