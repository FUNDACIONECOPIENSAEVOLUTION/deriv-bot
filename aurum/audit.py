"""Auditoría local del Excel DEMO. No envía datos a terceros."""
from collections import Counter, defaultdict
from math import sqrt
import sys
import openpyxl

def audit(path):
    sheet = openpyxl.load_workbook(path, read_only=True, data_only=True)['Operaciones']
    rows = list(sheet.values)[3:]
    print(dict(Counter(r[3] for r in rows)))
    groups = defaultdict(list)
    for r in rows:
        if r[3] != 'SETTLED':
            continue
        assert r[9] > 0 and isinstance(r[10], (float, int))
        for key in ['Total', f'{r[7]} / {r[5]}', f'v{r[1]}']:
            groups[key].append((r[9], r[10]))
    for key, pairs in groups.items():
        n = len(pairs)
        won = sum(v > 0 for _, v in pairs)
        total = sum(x for x, _ in pairs)
        net = sum(x for _, x in pairs)
        p, z = won/n, 1.96
        mid = (p + z*z/(2*n))/(1+z*z/n)
        half = z*sqrt(p*(1-p)/n+z*z/(4*n*n))/(1+z*z/n)
        print(f'{key} {won}/{n} {p:.2%} Wilson 95% [{mid-half:.2%}, {mid+half:.2%}] apostado {total:.2f} neto {net:.2f} ROI {net/total:.2%}')

if __name__ == '__main__':
    audit(sys.argv[1])
