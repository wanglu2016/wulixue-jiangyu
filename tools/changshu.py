"""常数：历次测量与今天的值比 → assets/d-changshu.js、data/celiang.csv
误差棒诚实吗：粒子数据组收录的每一次带误差的测量，离今天的值几个“自己的误差”。只取今天的值比它准三倍以上的，免得自己跟自己比。"""
from gongyong import *
import sqlite3, pdg, csv, collections, statistics as st
c = sqlite3.connect(pdg.__path__[0] + '/pdg.sqlite')
now = {}
for pid, vt, val, ep, en, u, summ in c.execute("select pdgid,value_type,value,error_positive,error_negative,unit_text,in_summary_table from pdgdata where limit_type is null and value is not null and error_positive is not null and error_negative is not null order by sort"):
    if ep > 0 and en > 0 and pid not in now: now[pid] = (val, ep, en, u, vt)
desc = dict(c.execute('select pdgid,description from pdgid')); typ = dict(c.execute('select pdgid,data_type from pdgid'))
M = []
for pid, y, v, ep, en, u, col, avg, fit, pub, tech in c.execute("""select m.pdgid,r.publication_year,v.value,v.error_positive,v.error_negative,v.unit_text,v.column_name,v.used_in_average,v.used_in_fit,r.publication_name,m.technique
   from pdgmeasurement m join pdgreference r on r.id=m.pdgreference_id join pdgmeasurement_values v on v.pdgmeasurement_id=m.id where v.limit_type is null and v.value is not null and v.error_positive>0 and v.error_negative>0 and v.column_name like 'VALUE%'"""):
    if pid not in now or not y: continue
    V, Ep, En, U0, vt = now[pid]
    if U0 != u: continue
    M.append((pid, y, v, ep, en, V, Ep, En, avg or fit or 0, pub, tech))
print('带误差的测量', len(M), '涉及的量', len({m[0] for m in M}))
Z = []
SKIP = {'S067DM1', 'S067P23'}      # 中微子质量差、混合角分两种排序，新旧不能直接比
for pid, y, v, ep, en, V, Ep, En, used, pub, tech in M:
    if v == 0 or V == 0 or pid in SKIP: continue
    if pid == 'S017AMU' and y == 1987: continue   # 库里把 1.008664904 误录成 1.008665904
    s, S = (en, Ep) if v > V else (ep, En)     # 朝着今天的值那一侧的误差
    if S > s / 3: continue
    if not (0.05 < abs(v / V) < 20): continue  # 单位或定义改过的
    Z.append((pid, y, (v - V) / math.hypot(s, S), used, pub, s / abs(v)))
print('能比的', len(Z), '量', len({z[0] for z in Z}))
def tail(zs): n = len(zs); return [n] + [round(100 * sum(abs(z) > k for z in zs) / n, 2) for k in (1, 2, 3, 5)]
S = dict(all=tail([z[2] for z in Z]), used=tail([z[2] for z in Z if z[3]]), un=tail([z[2] for z in Z if not z[3]]), dec=[])
for a, b in [(1950, 1969), (1970, 1979), (1980, 1989), (1990, 1999), (2000, 2009), (2010, 2019), (2020, 2026)]: S['dec'].append([a, b] + tail([z[2] for z in Z if a <= z[1] <= b]))
print(S); ids = sorted({z[0] for z in Z}); ix = {k: i for i, k in enumerate(ids)}
for z in sorted(Z, key=lambda z: -abs(z[2]))[:12]: print(z[0], desc[z[0]], z[1], round(z[2], 1), z[4], z[3])
# 几条历史曲线
X, cur = [], None
for ln in open(R + '/data/changshu.txt', encoding='utf8'):
    ln = ln.rstrip('\n')
    if not ln or ln[0] == '#': continue
    if ln[0] == '@': n, u, v, e, sc, t = ln[1:].split('|'); cur = dict(n=n, u=u, v=float(v), e=float(e), log=sc == '对', t=t, p=[]); X.append(cur); continue
    y, v, a, b, w = ln.split('|'); cur['p'].append([float(y), float(v), float(a or 0), float(b or 0), w])
def ser(pid, n, u, t, k=1, lo=0, hi=1e99):
    V, a, b = [q * k for q in now[pid][:3]]
    P = sorted([[m[1], round(m[2] * k, 8), round(m[3] * k, 8), round(m[4] * k, 8), m[9] + (' ' + m[10] if m[10] else '')] for m in M if m[0] == pid and lo < m[2] * k < hi])
    X.append(dict(n=n, u=u, v=V, e=(a + b) / 2, log=False, t=t, p=P, pdg=1)); print(n, V, a, len(P))
ser('S017T', '中子的寿命', '秒', '把中子关在瓶子里数，和看着一束中子数它变出的质子，差了八九秒。二十年了，不知道谁错。', lo=800)
ser('S016CR', '质子的半径', '飞米', '2010 年用缪子一量，忽然小了百分之四。后来大家认了小的。')
ser('S043M', 'W 粒子的质量', '吉电子伏', '2022 年费米实验室的那一点又高又细，跟谁都合不来。')
ser('Q007TP', '顶夸克的质量', '吉电子伏', '一百来次测量，从正负十几走到正负零点三。')
ser('S126M', '希格斯粒子的质量', '吉电子伏', '')
ser('S018T', 'Λ 粒子的寿命', '10⁻¹⁰ 秒', '六十年代在气泡室里一条条量出来的。', 1e10)
ser('S035M', '陶子的质量', '兆电子伏', '', lo=1700)
js('d-changshu.js', 'CS', dict(x=X, z=[[z[1], round(z[2], 2), ix[z[0]], 1 if z[3] else 0] for z in sorted(Z)], q=[desc[k] for k in ids], s=S), '历次测量。粒子数据组 2026 年版与手工整理。tools/changshu.py 生成')
with open(R + '/data/celiang.csv', 'w', encoding='utf-8-sig', newline='') as h:
    w = csv.writer(h); w.writerow(['粒子数据组编号', '量', '发表年份', '出处', '离今天的值几个误差', '是否进入今天的平均'])
    for z in sorted(Z): w.writerow([z[0], desc[z[0]], z[1], z[4], round(z[2], 3), '是' if z[3] else '否'])
