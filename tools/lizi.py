"""粒子：粒子数据组 2026 → assets/d-lizi.js、data/lizi.csv"""
from gongyong import *
import warnings, csv; warnings.filterwarnings('ignore')
import pdg
api = pdg.connect(); A = [p for l in api.get_particles() for p in l]
def g(p, a):
    try: return getattr(p, a)
    except Exception: return None
rows = {}
for p in A:
    m = g(p, 'mass'); mc = g(p, 'mcid')
    if m is None or mc is None: continue
    t = g(p, 'lifetime') if p.has_lifetime_entry else None; w = g(p, 'width') if p.has_width_entry else None
    if t is None and w: t = 6.582119569e-25 / w
    rows[mc] = dict(n=p.name, m=m, t=t, q=g(p, 'charge') or 0, k='轻子' if p.is_lepton else '重子' if p.is_baryon else '介子' if p.is_meson else '夸克' if p.is_quark else '玻色子', b=p.baseid)
print(len(rows), sum(r['t'] is not None for r in rows.values()))
# 气泡室里要用的：独占衰变道
LIVE = [13, 15, 111, 211, 221, 223, 113, 213, 331, 333, 310, 130, 321, 313, 323, 2112, 3122, 3222, 3212, 3112, 3322, 3312, 3334, 2224, 2214, 2114, 1114, 3224, 3214, 3114, 3324, 3314, 411, 421, 431, 443, 511, 521, 531, 4122, 5122, 553, 100443, 23, 24, 25]
name2id = {}
for p in A:
    if g(p, 'mcid') is not None: name2id.setdefault(p.name, p.mcid)
AL = {'pi': None, 'gamma': 22, 'e+': -11, 'e-': 11, 'mu-': 13, 'mu+': -13, 'nu_e': 12, 'nubar_e': -12, 'nu_mu': 14, 'nubar_mu': -14, 'nu_tau': 16, 'nubar_tau': -16, 'pi+': 211, 'pi-': -211, 'pi0': 111, 'K+': 321, 'K-': -321, 'K(S)0': 310, 'K(L)0': 130, 'K0': 311, 'Kbar0': -311, 'p': 2212, 'pbar': -2212, 'n': 2112, 'eta': 221, 'Lambda': 3122, 'eta^\'(958)': 331, 'omega(782)': 223, 'phi(1020)': 333}
D = {}
for i in LIVE:
    p = [x for x in A if g(x, 'mcid') == i]
    if not p: print('没有', i); continue
    p = p[0]; out = []
    try: bfs = list(p.exclusive_branching_fractions())
    except Exception as e: print(i, e); continue
    for b in bfs:
        v = g(b, 'value')
        if not v or v < 2e-4 or getattr(b, 'is_limit', False): continue
        ids, ok = [], True
        for d in b.decay_products:
            nm = d.item.name; k = AL.get(nm, name2id.get(nm))
            if k is None or d.subdecay is not None: ok = False; break
            ids += [k] * d.multiplier
        if ok and len(ids) >= 2: out.append([round(v, 5), ids])
        elif v > .02: print('  略过', i, p.name, b.description, v)
    D[i] = out; print(i, p.name, len(out), round(sum(x[0] for x in out), 3))
json.dump(dict(rows=rows, D=D), open('/tmp/lizi.json', 'w'), ensure_ascii=False)
G = {'pi': 'π', 'eta': 'η', 'rho': 'ρ', 'omega': 'ω', 'phi': 'φ', 'Lambda': 'Λ', 'Sigma': 'Σ', 'Xi': 'Ξ', 'Omega': 'Ω', 'Delta': 'Δ', 'mu': 'μ', 'tau': 'τ', 'nu': 'ν', 'psi': 'ψ', 'chi': 'χ', 'Upsilon': 'Υ', 'gamma': 'γ'}
def nice(s):
    m = re.match(r'(.*?)([+\-0]*)$', s); a, c = m[1], m[2]
    a = a.replace('()', '').replace('^', '').replace("'", '′')
    bar = 'bar' in a; a = a.replace('bar', '')
    a = re.sub(r'[A-Za-z]+', lambda q: G.get(q[0], q[0]), a, count=1) if not a.startswith('J/') else a.replace('psi', 'ψ')
    a = re.sub(r'_\{?([A-Za-z0-9,]+)\}?', r'\1', a)
    if bar: a = a[0] + '\u0304' + a[1:]
    return a + c.replace('+', '⁺').replace('-', '⁻').replace('0', '⁰')
out = []
for mc, r in rows.items():
    out.append([mc, nice(r['n']), round(r['m'], 6), round(math.log10(r['t']), 3) if r['t'] else (99 if abs(mc) in (11, 2212, 22, 12, 14, 16) else 98), r['q'], r['k']])
k0 = rows[311]['m']
for mc, nm_ in ((310, 'K(S)0'), (130, 'K(L)0')):
    q = [p for p in A if g(p, 'mcid') == mc][0]; out.append([mc, 'KS⁰' if mc == 310 else 'KL⁰', round(k0, 6), round(math.log10(q.lifetime), 3), 0, '介子'])
out.sort(key=lambda a: a[2]); print(len(out), [o[1] for o in out[:60]]); print([o for o in out if o[3] == 99][:20])
dd = {k: [[v, i] for v, i in D[k]] for k in (111, 211, 310, 321, 3122, 3222, 3112, 3322, 3312, 3334, 331, 223, 130, 333) if k in D}
js('d-lizi.js', 'LZ', dict(p=out, d=dd), '粒子 [编号, 名称, 质量 GeV, lg 寿命秒（99 不衰变或不详）, 电荷, 类]；衰变道 [分支比, [产物编号]]。粒子数据组 2026。tools/lizi.py 生成')
with open(R + '/data/lizi.csv', 'w', encoding='utf-8-sig', newline='') as h:
    w = csv.writer(h); w.writerow(['编号', '名称', '质量_GeV', '寿命_秒', '电荷', '类']); [w.writerow([a, b, c, f'{10**d:.4g}' if d < 90 else '', e, f]) for a, b, c, d, e, f in out]
for k in dd: print(k, [(v, i) for v, i in dd[k] if v > .001])
