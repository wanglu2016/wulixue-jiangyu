"""读图：从各页的数据里算出来的数 → assets/d-dutu.js"""
from gongyong import *
import re, statistics as st, numpy as np, collections
def load(f): return json.loads(re.sub(r'^(//.*\n)?window\.\w+=', '', open(f'{R}/assets/{f}', encoding='utf8').read()).rstrip().rstrip(';'))
W, H, L, C, Y, GP = [load(f'd-{k}.js') for k in ('jiangyu', 'hesu', 'lizi', 'changshu', 'yuanliu', 'guangpu')]
D = {}
# 一 疆域有多空
P = [(o[2], o[3]) for o in W['o'] if o[1] != '可观测宇宙'] + [(m, r) for b in W['b'].values() for m, r in zip(b['m'], b['r'])]
KW = math.log10(HBAR / 299792458); GW = math.log10(2 * G / 299792458**2); top = math.log10(4.4e26)
cells = {(math.floor(m), math.floor(r)) for m, r in P}; tot = sum(1 for m in range(-75, 60) for r in range(-36, 27) if r + .5 > KW - (m + .5) and r + .5 > GW + m + .5 and r + .5 < top)
D['kong'] = dict(cells=len(cells), tot=tot, pct=round(100 * len(cells) / tot, 1), c=sorted(cells)); print('疆域格子', len(cells), tot, D['kong']['pct'])
D['zhong'] = dict(m=round(math.sqrt(1.6726e-27 * 1.9885e30), 1), l=math.sqrt(1.616e-35 * 8.8e26)); print(D['zhong'])
# 二 固体一条线
S_ = [(o[2], o[3]) for o in W['o'] if (o[0] in '原分微生物' or (o[0] == '地' and o[2] < 24.9)) and o[1] not in ('电子偶素', '里德堡铷原子', '氦二聚体', '一号染色体的双螺旋', '肥皂泡', '一平方米石墨烯', '一根头发', '颤杨林潘多', '俄勒冈蜜环菌', '地球的大气', '土星环', '肌联蛋白')]
x, y = np.array(S_).T; k, b = np.polyfit(x, y, 1); D['xian'] = dict(k=round(k, 3), n=len(S_), span=round(x.max() - x.min())); print('固体斜率', D['xian'])
x, y = np.array(W['b']['兽']['m']), np.array(W['b']['兽']['r']); k2 = np.polyfit(y, x, 1)[0]; print('兽：质量随体长的几次方', round(k2, 2), len(x)); D['shou'] = round(k2, 2)
# 三 行星
m = np.array(W['b']['行']['m']) - math.log10(5.972e24); r = np.array(W['b']['行']['r']) - math.log10(6.371e6)
a = m < math.log10(100); s1, s2 = np.polyfit(m[a], r[a], 1)[0], np.polyfit(m[~a], r[~a], 1)[0]; big = 10**r[~a]; print('行星', round(s1, 2), round(s2, 3), a.sum(), (~a).sum(), '大的半径中位(木星)', np.median(big) / 10.97)
D['xing'] = dict(s1=round(s1, 2), s2=round(s2, 2), n1=int(a.sum()), n2=int((~a).sum()), p=[[round(float(i), 2), round(float(j), 2)] for i, j in zip(m, r)])
# 四 核素
K = [d for d in H['d'] if d[3]]; T = [d[2] for d in K]; un = [t for t in T if t != 99]; md = 10**st.median(un); print('会衰变的', len(un), '半衰期中位', md, '秒')
lo = lambda t: sum(q >= t for q in T); D['hp'] = [[t, lo(t)] for t in (-9, 0, math.log10(86400), math.log10(80 * 3.156e7), math.log10(4.57e9 * 3.156e7))]; D['he'] = dict(n=len(K), st=sum(t == 99 for t in T), md=round(md, 2), q=[[t / 2, lo(t / 2)] for t in range(-44, 52)], day=lo(math.log10(86400)), yr=lo(math.log10(3.156e7)), sun=lo(math.log10(4.57e9 * 3.156e7))); print({k: v for k, v in D['he'].items() if k != 'q'})
yc = collections.Counter(d[3] for d in K); D['hey'] = [[y, yc.get(y, 0)] for y in range(1896, 2021)]; print('发现最多的年', yc.most_common(5), '1940-45', sum(yc.get(y, 0) for y in range(1940, 1946)), '1934-39', sum(yc.get(y, 0) for y in range(1934, 1940)))
ev = sum(1 for d in K if d[2] == 99 and d[0] % 2 == 0 and d[1] % 2 == 0); od = [f"{H['sym'][d[0]]}{d[0]+d[1]}" for d in K if d[2] == 99 and d[0] % 2 and d[1] % 2]; print('稳定里双偶', ev, '双奇', od); D['ou'] = [ev, len(od)]
# 五 粒子
t = [p[3] for p in L['p'] if p[3] < 90 and p[2] > 0]; D['li'] = dict(n=len(t), h=t, gap=[sum(-23.9 < q < -21.2 or q <= -23.9 for q in t), sum(-21.2 <= q < -15 for q in t), sum(q >= -15 for q in t)]); print('粒子', D['li']['n'], D['li']['gap'], sorted(t)[-6:])
# 六 诚实
D['z'] = C['s']; print(C['s']['all'])
# 七 诺奖
F = Y['f']; nb = [(f['nb'], f['nb'] - f['y'], f['n']) for f in F if f['nb'] and f['nb'] >= f['y']]; D['nb'] = [[a, b, n] for a, b, n in nb]
for a, b in [(1901, 1930), (1931, 1960), (1961, 1990), (1991, 2026)]: q = [w for y, w, _ in nb if a <= y <= b]; print('诺奖等', a, b, len(q), round(st.mean(q), 1), st.median(q)); D.setdefault('nbm', []).append([a, b, len(q), round(st.mean(q), 1)])
print('最久', sorted(nb, key=lambda q: -q[1])[:5])
# 八 预言到看见
E = {f['n']: f for f in F}; PR = [('反物质预言', '正电子'), ('贝尔不等式', '贝尔实验'), ('电弱统一', 'W 与 Z 粒子'), ('麦克斯韦方程', '电磁波'), ('中微子假说', '中微子现身'), ('中子星预言', '脉冲星'), ('受激辐射', '激光'), ('希格斯机制', '希格斯粒子'), ('兰道尔原理', '单分子擦除实验'), ('玻色统计', '玻色–爱因斯坦凝聚'), ('宇宙学常数', '宇宙加速膨胀'), ('引力波预言', '引力波'), ('史瓦西解', '黑洞照片')]
D['yu'] = [[a, b, E[a]['y'], E[b]['y']] for a, b in PR]; print([(a, b, z - y) for a, b, y, z in D['yu']])
# 九 太阳、谱线
n = GP['n']; D['pu'] = dict(sun=GP['c'][:9], tot=sum(c for _, c in GP['c'])); print(D['pu'])
w = [l for z in GP['e'].values() for l in z[::3]]; hh = np.histogram(w, bins=np.arange(3800, 7801, 200))[0]; print('谱线每 20 纳米', hh.tolist()); D['pu']['h'] = hh.tolist(); D['pu']['all'] = len(w); D['pu']['vio'] = round(100 * sum(q < 4500 for q in w) / len(w))
# 十 图上的枢纽
D['shu'] = [[f['n'], f['y'], f['s'], f['d']] for f in sorted(F, key=lambda f: -f['s'])[:12]]
dep = [0] * len(F)
for i in sorted(range(len(F)), key=lambda i: F[i]['y']): dep[i] = 1 + max([dep[j] for j in F[i]['c']] or [0])
i = max(range(len(F)), key=lambda i: dep[i]); ch = [i]
while F[ch[-1]]['c']: ch.append(max(F[ch[-1]]['c'], key=lambda j: dep[j]))
D['lian'] = [[F[j]['n'], F[j]['y']] for j in ch[::-1]]; print('最长的链', len(ch), [F[j]['n'] for j in ch[::-1]])
kd = collections.Counter((min(2020, f['y'] // 20 * 20), f['k']) for f in F if f['y'] >= 1800); print({y: [kd[(y, k)] for k in '见理器'] for y in range(1800, 2021, 20)})
js('d-dutu.js', 'DT', D, '从各页数据里算出来的数。tools/dutu.py 生成')
