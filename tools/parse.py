"""data/faxian/*.txt → 校验引用与年份次序 → data/faxian.json、data/faxian.csv"""
import glob, json, csv, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIND = dict(见='实验与观测', 理='理论', 器='仪器与技术', 错='后来被推翻', 法='方法')
F, E, bad = [], {}, []
for fi, p in enumerate(sorted(glob.glob(R + '/data/faxian/*.txt'))):
    guo = os.path.basename(p)[3:-4]
    for ln in open(p, encoding='utf8'):
        ln = ln.strip()
        if not ln: continue
        c = ln.split('|')
        if len(c) != 7: bad.append(f'{guo} 列数 {len(c)}: {ln[:50]}'); continue
        n, y, who, k, nb, dep, txt = c
        if n in E: bad.append(f'重名 {n}')
        if k not in KIND: bad.append(f'{n} 类别 {k}')
        E[n] = len(F); F.append(dict(n=n, y=int(y), w=who, k=k, g=fi, gn=guo, nb=int(nb) if nb else 0, d=dep, t=txt))
for f in F:
    f['c'], f['b'] = [], []
    for d in filter(None, f['d'].split(',')):
        neg = d[0] == '!'; d = d.lstrip('!')
        if d not in E: bad.append(f"{f['n']} → 没有“{d}”"); continue
        if F[E[d]]['y'] > f['y']: bad.append(f"{f['n']} {f['y']} 早于 {d} {F[E[d]]['y']}")
        (f['b'] if neg else f['c']).append(E[d])
if bad: print('\n'.join(bad)); print(len(bad), '处要改')
json.dump([{k: v for k, v in f.items() if k != 'd'} for f in F], open(R + '/data/faxian.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
with open(R + '/data/faxian.csv', 'w', encoding='utf-8-sig', newline='') as h:
    w = csv.writer(h); w.writerow('名称 年份 人物 类别 学科 诺奖年 承自 驳倒 说明'.split())
    for f in F: w.writerow([f['n'], f['y'], f['w'], KIND[f['k']], f['gn'], f['nb'] or '', '、'.join(F[i]['n'] for i in f['c']), '、'.join(F[i]['n'] for i in f['b']), f['t']])
print(len(F), '项', sum(len(f['c']) + len(f['b']) for f in F), '条线')
