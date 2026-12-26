"""源流：给每个发现在时空图上找横向位置 → assets/d-yuanliu.js
竖着是时间，横着是学科。连线两端尽量靠近，同一年代的不重叠。"""
from gongyong import *
import numpy as np, subprocess
subprocess.run(['python3', R + '/tools/parse.py'], check=True)
F = json.load(open(R + '/data/faxian.json', encoding='utf8')); n = len(F)
# 学科从左到右：天 — 引力 — 粒子 — 量子 — 物质 — 生命
ORD = ['宇宙', '天体', '引力', '相对论', '场论', '粒子', '核', '原子', '量子', '量子信息', '激光', '光学', '电磁', '测量', '半导体', '固体', '超导', '热学', '统计', '等离子体', '力学', '流体', '混沌', '软物质']
gi = {g: i for i, g in enumerate(ORD)}
def ty(y):   # 年份 → 纵坐标，发现越密的年代给得越高
    K = [(-400, 0), (100, 30), (1500, 60), (1600, 75), (1700, 190), (1800, 320), (1850, 470), (1890, 680), (1910, 910), (1930, 1260), (1950, 1510), (1970, 1820), (1990, 2100), (2010, 2300), (2027, 2460)]
    for (a, u), (b, w) in zip(K, K[1:]):
        if y <= b: return u + (w - u) * (y - a) / (b - a)
    return 2460
Y = np.array([ty(f['y']) for f in F]); W = 3000.; base = np.array([(gi[f['gn']] + .5) / len(ORD) * W for f in F]); X = base + np.random.default_rng(3).normal(0, 20, n)
E = [(i, j) for i, f in enumerate(F) for j in f['c'] + f['b']]; EA = np.array(E)
wd = np.array([len(f['n']) * 6.2 + 15 for f in F])
for it in range(2600):
    t = 1 - it / 2600; f = (base - X) * .035
    d = X[EA[:, 1]] - X[EA[:, 0]]; np.add.at(f, EA[:, 0], d * .012); np.add.at(f, EA[:, 1], -d * .012)
    X += f
    dy = np.abs(Y[:, None] - Y[None]); dx = X[:, None] - X[None]; need = wd[:, None] + wd[None]
    hit = (dy < 15.5) & (np.abs(dx) < need); np.fill_diagonal(hit, False)
    push = np.where(hit, np.sign(dx + 1e-6 * (np.arange(n)[:, None] - np.arange(n))) * (need - np.abs(dx)) * .22, 0).sum(1); X += np.clip(push, -30, 30)
    if it % 4 == 0 and it < 2300:   # 纵向也让一点
        dyy = Y[:, None] - Y[None]; h2 = hit & (np.abs(dyy) < 9); Y += np.clip(np.where(h2, np.sign(dyy + 1e-6 * (np.arange(n)[:, None] - np.arange(n))) * .35, 0).sum(1), -.6, .6)
    Y0 = np.array([ty(f['y']) for f in F]) if it == 0 else Y0; Y += np.clip(Y0 - Y, -3, 3) * .02
X -= X.min() - 60
ov = ((np.abs(Y[:, None] - Y[None]) < 13) & (np.abs(X[:, None] - X[None]) < need * .92)).sum() - n; print('字还叠着的', ov // 2, '宽', X.max(), '纵向挪动最多', np.abs(Y - Y0).max())
# 影响：直接接上的记 1，隔一层 1/2，再隔 1/4
ch = [[] for _ in F]
for i, f in enumerate(F):
    for j in f['c']: ch[j].append(i)
def reach(i, d):
    s, front, tot = {i}, [i], 0
    for k in range(d):
        nx = []
        for a in front:
            for b in ch[a]:
                if b not in s: s.add(b); nx.append(b); tot += .5**k
        front = nx
    return tot
def alls(i, nb): 
    s, st = set(), [i]
    while st:
        for b in nb[st.pop()]:
            if b not in s: s.add(b); st.append(b)
    return s
inf = [round(reach(i, 4), 2) for i in range(n)]; des = [len(alls(i, ch)) for i in range(n)]; anc = [len(alls(i, [f['c'] for f in F])) for i in range(n)]
print('后人最多', [(F[i]['n'], des[i]) for i in np.argsort(des)[::-1][:12]]); print('前人最多', [(F[i]['n'], anc[i]) for i in np.argsort(anc)[::-1][:12]]); print('影响', [(F[i]['n'], inf[i]) for i in np.argsort(inf)[::-1][:16]])
js('d-yuanliu.js', 'YL', dict(g=ORD, f=[dict(n=f['n'], y=f['y'], w=f['w'], k=f['k'], g=gi[f['gn']], nb=f['nb'], t=f['t'], c=f['c'], b=f['b'], X=round(float(X[i]), 1), Y=round(float(Y[i]), 1), s=inf[i], d=des[i], a=anc[i]) for i, f in enumerate(F)], W=round(float(X.max()) + 60), gx=[round(float(np.mean([X[i] for i in range(n) if F[i]['gn'] == g]))) for g in ORD], T=[[y, round(ty(y), 1)] for y in [-400, 100, 1000, 1500, 1600, 1650, 1700, 1750, 1800, 1825, 1850, 1875, 1900, 1910, 1920, 1930, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020, 2026]]), '物理学的几百个发现，按时间和学科排在一张时空图上。tools/yuanliu.py 生成')
