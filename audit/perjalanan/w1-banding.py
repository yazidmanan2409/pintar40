#!/usr/bin/env python3
"""BEFORE/AFTER word comparison for W1 (the same walk, the same world, on main and on the W1 sha).
usage: w1-banding.py <before-dir> <after-dir>   (each holds ar-w1/standar-<lang>-1280/ar-w1.jsonl and/or j2/standar-<lang>-1280/langkah.json)
Masks what legitimately differs between two loads of the world: uuids, ISO times, clock times, dates, 4-digit years. Prints every page/step whose visible words differ, with the first difference."""
import json, re, sys, glob, os
MASK = [(r'[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', '<uuid>'), (r'\d{4}-\d{2}-\d{2}T[\d:.]+Z?', '<iso>'),
        (r'\b\d{1,2}[:.]\d{2}\b', '<jam>'), (r'\b\d{1,2} (?:Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Sep|Okt|Nov|Des|May|Aug|Oct|Dec)[a-z]*\.? \d{4}\b', '<tgl>'),
        (r'\b(?:Jan|Feb|Mar|Apr|Mei|Jun|Jul|Agu|Sep|Okt|Nov|Des|May|Aug|Oct|Dec)[a-z]*\.? \d{1,2},? \d{4}\b', '<tgl>'), (r'\b20\d\d\b', '<thn>'),
        (r'\b[A-Z]{2,5}-\d{4}-[A-Z0-9]+\b', '<nomor>'), (r'\b[0-9a-f]{16,}\b', '<hex>')]
def norm(s):
    for p, r in MASK: s = re.sub(p, r, s)
    return re.sub(r'\s+', ' ', s).strip()
def baca(d):
    out = {}
    for f in [p for n in ('ar-w1.jsonl', 'ar-f1.jsonl') for p in glob.glob(os.path.join(d, '**', n), recursive=True)]:
        lang = re.search(r'standar-(id|en)-(\d+)', f)
        if not lang or lang.group(2) != '1280': continue
        for l in open(f):
            r = json.loads(l)
            if 'teks' in r: out[(lang.group(1), r['id'])] = norm(r['teks'])
    for f in glob.glob(os.path.join(d, '**', 'langkah.json'), recursive=True):
        lang = re.search(r'standar-(id|en)-(\d+)', f)
        if not lang or lang.group(2) != '1280': continue
        c = json.load(open(f)); nm = c.get('perjalanan', '?')
        if nm in ('ar-w1', 'ar-f1'): continue
        for s in c['langkah']:
            for k, v in (s.get('data') or {}).items():
                if isinstance(v, str) and len(v) > 12: out[(lang.group(1), f"{nm}:{s['id']}:{k}")] = norm(v)
    return out
a, b = baca(sys.argv[1]), baca(sys.argv[2])
same = diff = 0
for k in sorted(set(a) | set(b)):
    if k not in a or k not in b: print(f"ONLY-IN-{'BEFORE' if k in a else 'AFTER'} {k}"); diff += 1; continue
    if a[k] == b[k]: same += 1; continue
    diff += 1; i = next((i for i, (x, y) in enumerate(zip(a[k], b[k])) if x != y), min(len(a[k]), len(b[k])))
    print(f"DIFF {k}: at {i}\n   before: …{a[k][max(0,i-60):i+90]}\n   after : …{b[k][max(0,i-60):i+90]}")
print(f"SAME {same}  DIFFERENT {diff}")
