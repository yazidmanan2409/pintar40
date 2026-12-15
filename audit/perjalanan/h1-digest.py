#!/usr/bin/env python3
"""H1 digests: python3 h1-digest.py <before-dir> <after-dir>. Pill digest per (page, lang, width) before vs after; page titles; chrome reachability."""
import json, glob, re, sys, hashlib, os, collections
def load(d):
    o = {}
    for g in glob.glob(os.path.join(d, '**', 'ar-h1.jsonl'), recursive=True):
        l, w = re.search(r'standar-(id|en)-(\d+)', g).groups()
        for ln in open(g):
            r = json.loads(ln)
            if 'pil' in r: o[(r['id'], l, w)] = r
    return o
def dig(r): return hashlib.sha1(json.dumps([(p['kelas'], p['teks'], p['warna'], p['latar'], p['nisbah'], p['ukuran']) for p in r['pil']], sort_keys=True).encode()).hexdigest()[:10]
b, a = load(sys.argv[1]), load(sys.argv[2])
common = sorted(set(a) & set(b)); same = [k for k in common if dig(a[k]) == dig(b[k])]
print(f"## Pill digest: {len(common)} page·language·width records in both; identical {len(same)}; different {len(common)-len(same)}; only in after {len(set(a)-set(b))}; only in before {len(set(b)-set(a))}")
for k in common:
    if dig(a[k]) != dig(b[k]): print(' DIFF', k, [ (p['kelas'][:25],p['teks'][:20]) for p in b[k]['pil']][:3], '→', [(p['kelas'][:25],p['teks'][:20]) for p in a[k]['pil']][:3])
tit = collections.defaultdict(set); mal = []
for (pid, l, w), r in a.items():
    t = r.get('judul')
    if t is None: continue
    tit[(pid, l)].add(t)
    if not t or 'undefined' in t.lower() or 'null' in t.lower() or '· PINTAR' not in t and t.strip() != 'PINTAR': mal.append((pid, l, w, t))
print(f"\n## Titles: {len(tit)} page·language pairs; titles that are empty, hold undefined/null or lack the «· PINTAR» template: {len(mal)}")
for pid, l, w, t in mal[:12]: print(' ', pid, l, w, repr(t))
for (pid, l), ts in sorted(tit.items())[:40]: print(f"  {pid} {l}: {sorted(ts)}")
rj = [(k, r['jangkauan']) for k, r in sorted(a.items()) if 'jangkauan' in r]
bad = [(k, j) for k, j in rj if j['di_luar'] or j['terlalu_kecil'] or j['tak_terfokus'] or j['kontrol'] == 0]
print(f"\n## Reachability (menu opened): {len(rj)} page·language·width records; with a control outside the viewport, under 24px, not focusable, or no control at all: {len(bad)}")
for k, j in bad[:12]: print(' ', k, {x: j[x] for x in ('kontrol', 'di_luar', 'terlalu_kecil', 'tak_terfokus')}, [c['teks'] for c in j['daftar'] if not (c['dalam'] and c['cukup'] and c['fokus'])][:4])
for w in ('1280', '390', '320'):
    ks = [j['kontrol'] for k, j in rj if k[2] == w]
    if ks: print(f"  width {w}: controls per page min {min(ks)} max {max(ks)} over {len(ks)} records")
