"""疆域：万物的质量和大小 → assets/d-jiangyu.js、data/wanwu.csv"""
from gongyong import *
import csv, pandas as pd, pyreadr
from mendeleev.fetch import fetch_table
L = lambda x: round(math.log10(x), 3)
O = []
for ln in open(R + '/data/wanwu.txt', encoding='utf8'):
    if ln[0] == '#' or not ln.strip(): continue
    k, n, m, s, y, t = ln.rstrip('\n').split('|'); m = float(m)
    r = HBAR / m / C if s == 'C' else 2 * G * m / C**2 if s == 'S' else float(s) / 2
    O.append([k, n, L(m), L(r), int(y), t, s if s in 'CS' else ''])
B = {}
nb = [x for x in nubase() if x['me'] is not None and x['y'] and x['Z'] > 0]
B['核'] = [[SYM[x['Z']] + str(x['A']), L((x['A'] * 931494.1 + x['me']) / 931494.1 * U), L(1.2e-15 * x['A']**(1/3)), x['y']] for x in nb]
el = fetch_table('elements')
at = []
for _, e in el.iterrows():
    r = e.atomic_radius_rahm if e.atomic_radius_rahm == e.atomic_radius_rahm else None
    if r: at.append([YS[e.atomic_number - 1] + '原子', L(e.atomic_weight * U), L(r * 1e-12), int(e.discovery_year) if e.discovery_year == e.discovery_year else -3000])
B['原'] = at
p = pyreadr.read_r(RAW + '/trait/pantheria.rda')['pantheria']
p = p[['Genus', 'Species', 'AdultBodyMass_g', 'AdultHeadBodyLen_mm']].dropna()
B['兽'] = [[f'{a} {b}', L(float(m) / 1e3), L(float(l) / 2e3), -3000] for a, b, m, l in p.values if float(m) > 0 and float(l) > 0]
x = pd.read_csv(RAW + '/oec/comma_separated/open_exoplanet_catalogue.txt')
q = x[(x.list.str.contains('Confirmed')) & x.mass.notna() & x.radius.notna() & (x.mass > 0) & (x.radius > 0)]
# 目录里有一批行星的质量或半径不是量的，是按“质量—半径经验式”（Chen & Kipping 2017）推算的，全都落在同一条曲线上。去掉它们，只留凌星的
import numpy as np
qm, qr = np.log10(q.mass * 317.83), np.log10(q.radius * 10.973); b1, b2 = np.log10(2.04), np.log10(131.6); c0 = np.log10(1.008); y1 = c0 + .279 * b1; y2 = y1 + .589 * (b2 - b1)
d = qr - np.where(qm < b1, c0 + .279 * qm, np.where(qm < b2, y1 + .589 * (qm - b1), y2 - .044 * (qm - b2)))
q = q[(q.discoverymethod == 'transit') & ~((d > -.0127) & (d < -.0063))]
B['行'] = [[n, L(m * 1.898e27), L(r * 6.9911e7), int(y) if y == y else 2010] for n, m, r, y in q[['name', 'mass', 'radius', 'discoveryyear']].values]
s = x[x.hoststar_mass.notna() & x.hoststar_radius.notna() & (x.hoststar_radius > .05)].copy()
s['h'] = s.name.str.replace(r'\s+[a-z]$', '', regex=True); s = s.drop_duplicates('h')
B['星'] = [[n, L(m * MSUN), L(r * RSUN), int(y) if y == y else 2010, int(t) if t == t else 0] for n, m, r, y, t in s[['h', 'hoststar_mass', 'hoststar_radius', 'discoveryyear', 'hoststar_temperature']].values if m > 0]
g = []
for f in ['gc_harris', 'gc_mw_new', 'gc_dwarf_hosted', 'gc_other']:
    d = pd.read_csv(f'{RAW}/lvdb/data/{f}.csv')
    for n, m, r in d[['name', 'mass_stellar', 'rhalf_physical']].dropna().values: g.append([n, L(10**m * MSUN), L(r * PC), 1900])
B['团'] = g
d = pd.read_csv(RAW + '/lvdb/data/dwarf_all.csv')
B['系'] = [[n, L(m if m > 1e3 else 10**m * MSUN), L(r * PC), 1980] for n, m, r in d[['name', 'mass_dynamical_wolf', 'rhalf_physical']].dropna().values]
for k, v in B.items(): print(k, len(v), min(a[1] for a in v), max(a[1] for a in v), min(a[2] for a in v), max(a[2] for a in v))
js('d-jiangyu.js', 'WAN', dict(o=O, b={k: dict(n='|'.join(a[0] for a in v), m=[a[1] for a in v], r=[a[2] for a in v], y=[a[3] for a in v], **({'t': [a[4] for a in v]} if len(v[0]) > 4 else {})) for k, v in B.items()}), '万物的质量与半径（以 10 为底的对数，千克、米）。tools/jiangyu.py 生成')
KN = dict(粒='粒子', 核='原子核', 原='原子', 分='分子', 微='微生物', 生='生物', 物='人造与日常', 地='行星、卫星、小天体', 星='恒星', 骸='致密星', 洞='黑洞', 团='星云与星团', 系='星系', 宇='星系团以上', 兽='哺乳动物', 行='系外行星')
with open(R + '/data/wanwu.csv', 'w', encoding='utf-8-sig', newline='') as h:
    w = csv.writer(h); w.writerow(['类', '名称', '质量_千克', '半径_米', '年份', '说明'])
    for o in O: w.writerow([KN[o[0]], o[1], f'{10**o[2]:.4g}', f'{10**o[3]:.4g}', o[4], o[5]])
    for k, v in B.items():
        for a in v: w.writerow([KN[k], a[0], f'{10**a[1]:.4g}', f'{10**a[2]:.4g}', a[3], ''])
print(len(O), '样有名字，一共', len(O) + sum(map(len, B.values())))
