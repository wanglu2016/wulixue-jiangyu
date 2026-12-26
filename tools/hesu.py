"""核素：NUBASE2020 → assets/d-hesu.js、data/hesu.csv"""
from gongyong import *
import csv
P = [x for x in nubase() if x['me'] is not None]
MH, MN = 7288.971064, 8071.3181   # 氢原子、中子的质量过剩 keV
D, modes = [], {}
for x in P:
    be = (x['Z'] * MH + x['N'] * MN - x['me']) / x['A'] / 1e3
    ms = []
    for k, p in x['m'][:6]:
        if k in ('IS',): continue
        modes.setdefault(k, len(modes)); ms += [modes[k], p]
    T = 99 if x['T'] == math.inf else (-99 if x['T'] is None else round(math.log10(x['T']), 4))
    D.append([x['Z'], x['N'], T, x['y'], round(be, 3), x['ab'] or 0, 1 if x['est'] else 0, ms])
print(len(D), modes)
kn = [x for x in P if x['y']]
print('有发现年份的', len(kn), '稳定', sum(x['T'] == math.inf for x in kn))
for t in [1e-3, 1, 60, 3600, 86400, 3.156e7, 80 * 3.156e7, 1e6 * 3.156e7, 4.568e9 * 3.156e7]: print(t, sum((x['T'] or 0) >= t for x in kn))
js('d-hesu.js', 'HE', dict(m=list(modes), d=D, ys=''.join(YS), sym=SYM), '核素：[Z, N, lg 半衰期(秒；99 稳定；-99 不详), 发现年, 每核子结合能 MeV, 天然丰度 %, 是否估计值, 衰变方式]。NUBASE2020。tools/hesu.py 生成')
with open(R + '/data/hesu.csv', 'w', encoding='utf-8-sig', newline='') as h:
    w = csv.writer(h); w.writerow(['核素', '质子数', '中子数', '半衰期_秒', '发现年份', '每核子结合能_MeV', '天然丰度_%', '衰变方式与百分比'])
    for x, d in zip(P, D): w.writerow([SYM[x['Z']] + str(x['A']), x['Z'], x['N'], '稳定' if x['T'] == math.inf else ('' if x['T'] is None else f"{x['T']:.4g}"), x['y'] or '', d[4], x['ab'] or '', ' '.join(f'{k} {p:g}' if p else k for k, p in x['m'])])
