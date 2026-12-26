"""各脚本公用。RAW 是放原始数据的目录，见 tools/README.md。"""
import os, json, math, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.environ.get('RAW', os.path.join(os.path.dirname(R), 'raw'))
YS = list(open(R + '/data/yuansu.txt', encoding='utf8').read().strip())
SYM = '''n H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'''.split()
U = 1.66053906892e-27; C = 299792458.; HBAR = 1.054571817e-34; G = 6.67430e-11; MSUN = 1.98841e30; RSUN = 6.957e8; PC = 3.0856775814914e16
UNIT = dict(ys=1e-24, zs=1e-21, **{'as': 1e-18}, fs=1e-15, ps=1e-12, ns=1e-9, us=1e-6, ms=1e-3, s=1., m=60., h=3600., d=86400., y=3.15576e7, ky=3.15576e10, My=3.15576e13, Gy=3.15576e16, Ty=3.15576e19, Py=3.15576e22, Ey=3.15576e25, Zy=3.15576e28, Yy=3.15576e31)
def js(name, var, obj, note=''):
    p = f'{R}/assets/{name}'
    open(p, 'w', encoding='utf8').write((f'// {note}\n' if note else '') + f'window.{var}=' + json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(name, os.path.getsize(p) // 1024, 'KB')

def nubase():
    """基态核素：Z N A 质量过剩keV 半衰期秒(稳定=inf,不知道=None) 发现年 衰变[(方式,%)] 丰度% 估计值?"""
    out = []
    for ln in open(f'{RAW}/pynch/data/2020/nubase_1.mas20', encoding='latin1'):
        if ln[0] == '#' or ln[7] != '0': continue
        A, Z = int(ln[0:3]), int(ln[4:7])
        me = ln[18:31].strip(); est = '#' in me
        t, u = ln[69:78].strip(), ln[78:80].strip()
        yr = ln[114:118].strip(); br = ln[119:209].strip()
        if t == 'stbl': T = math.inf
        else:
            m = re.search(r'[\d.]+(?:[eE][+-]?\d+)?', t.replace('#', ''))
            T = float(m[0]) * UNIT[u] if m and u in UNIT else None
        modes, ab = [], None
        for p in br.split(';'):
            p = p.strip()
            m = re.match(r'(IS)=\s*([\d.]+)', p)
            if m: ab = float(m[2]); continue
            m = re.match(r'([^=~<>? ]+)\s*([=~<>]?)\s*([\d.]+(?:e-?\d+)?)?', p)
            if m and m[1] and (m[3] or '?' in p): modes.append((m[1], float(m[3]) if m[3] and m[2] in '=~' else 0.))
        out.append(dict(Z=Z, N=A - Z, A=A, me=float(me.replace('#', '')) if me else None, est=est, T=T, y=int(yr) if yr else 0, m=modes, ab=ab, lim=t[:1] in '<>'))
    return out
