"""光谱：NIST 手册的一万两千条谱线、VALD 的太阳暗线、HITRAN 的大气吸收 → assets/d-guangpu.js"""
from gongyong import *
import collections, csv
S = RAW + '/slw/data/'
h = json.load(open(S + 'handbook.json'))
E = {z: [] for z in range(1, 100)}
for l in h['lines']:
    if 3800 <= l['wl'] <= 7800 and l['medium'] == 'air' and l['ion'] in ('I', 'II'): E[l['Z']].append([round(l['wl'], 2), l['int'] or 1, 1 if l['ion'] == 'I' else 2])
for z in E: E[z].sort()
n = {z: len(v) for z, v in E.items()}
print('可见光里的谱线', sum(n.values()), '最多', sorted(n.items(), key=lambda a: -a[1])[:8], '没有的', [SYM[z] for z in n if not n[z]])
sun, cnt, dep = [], collections.Counter(), collections.Counter()
for ln in open(RAW + '/vald.txt', encoding='latin1'):
    if ln[0] != "'": continue
    c = ln.split(',')
    if len(c) < 11: continue
    sp = c[0].strip("'").split(); wl = float(c[1]); d = float(c[9])
    if len(sp) != 2 or sp[0] not in SYM: continue
    s2 = (1e4 / wl)**2; air = wl / (1 + 8.34254e-5 + 2.406147e-2 / (130 - s2) + 1.5998e-4 / (38.9 - s2))
    if 3900 <= air <= 7000 and d >= .06 and sp[0] != 'H':
        sun.append([round(air, 2), SYM.index(sp[0]), round(d * 100)])
        if d >= .1: cnt[sp[0]] += 1; dep[sp[0]] += d
print('太阳暗线', len(sun), '深于一成的', sum(cnt.values()), cnt.most_common(12))
tel = []
f = csv.DictReader(x for x in open(S + 'curated/telluric_lines.csv') if x[0] != '#')
k = f.fieldnames; dk = [q for q in k if 'depth' in q.lower()]; wk = [q for q in k if 'air' in q.lower()]; mk = [q for q in k if q.lower() in ('mol', 'molecule', 'species')]
print(k[:20], dk, wk, mk)
for r in f:
    try: w, d = float(r[wk[0]]), float(r[dk[0]])
    except ValueError: continue
    if 3900 <= w <= 7000 and d > .08: tel.append([round(w, 2), 0 if 'O2' in r[mk[0]] else 1, round(d * 100)])
print('大气线', len(tel), tel[:3])
flat = lambda L: [x for l in L for x in l]
js('d-guangpu.js', 'GP', dict(e={z: flat(v) for z, v in E.items()}, s=flat(sun), t=flat(tel), c=cnt.most_common(40), n=n, ys=''.join(YS), sym=SYM), '发射谱线 [波长埃, 相对强度, 电离级]；太阳暗线 [波长, 原子序数, 深度%]；大气线 [波长, 0 氧 1 水, 深度%]。tools/guangpu.py 生成')
