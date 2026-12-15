#!/usr/bin/env python3
"""Summarise the H1 baseline: python3 h1-ringkas.py <dir holding ar-h1-<tag>-<lang> folders>. Prints markdown."""
import json, glob, os, re, sys, collections
d = sys.argv[1]
pil = collections.defaultdict(lambda: collections.Counter()); tanpa_teks = collections.defaultdict(set); hanya = collections.defaultdict(set)
halaman = set(); gulir = set(); kosong_list = collections.Counter(); regio_tanpa_nama = collections.Counter(); chrome = {}
for f in glob.glob(os.path.join(d, '**', 'ar-h1.jsonl'), recursive=True):
    m = re.search(r'standar-(id|en)-(\d+)', f); lang, w = m.group(1), m.group(2)
    for l in open(f):
        r = json.loads(l)
        if 'pil' not in r: continue
        key = (r['id'], w, lang); halaman.add(r['id'])
        for p in r['pil']:
            cls = ' '.join(c for c in p['kelas'].split() if re.search('pill|lencana|chip|badge', c, re.I)) or p['kelas']
            pil[cls][p['punya_teks']] += 1
            if not p['punya_teks'] and not p['nama_akses']: tanpa_teks[cls].add(r['id'])
        for h in r.get('hanya_warna', []): hanya[(h['kelas'] or h['tag'])].add(r['id'])
        if r.get('gulir_datar'): gulir.add(key)
        chrome[r['id']] = (r['landmark'], r['tautan_lewati'], r['tombol_bahasa'], r['saat_ini'])
arbo = glob.glob(os.path.join(d, '**', '*.aria.yml'), recursive=True)
for a in arbo:
    t = open(a).read().splitlines(); page = os.path.basename(a)[:-9]
    for i, ln in enumerate(t):
        s = ln.strip()
        if re.match(r'- list(:|$)', s) and (i + 1 >= len(t) or len(t[i+1]) - len(t[i+1].lstrip()) <= len(ln) - len(ln.lstrip())) and not s.endswith(':') or s == '- list:' and (i + 1 >= len(t) or len(t[i+1]) - len(t[i+1].lstrip()) <= len(ln) - len(ln.lstrip())): kosong_list[page] += 1
        if re.match(r'- (region|navigation|complementary)\s*:?$', s): regio_tanpa_nama[page] += 1
print(f"# H1 BEFORE baseline: summary\n\nPages recorded: {len(halaman)} (each in ID and EN at 1280/390/320). Horizontal scroll at any width: {len(gulir)} page-width-language combination(s).\n")
print("## Pills (class → drawn with text / without text)\n\n| class | with text | without text | pages with a text-less pill and no accessible name |\n|---|---|---|---|")
for c, n in sorted(pil.items()): print(f"| `{c[:70]}` | {n[True]} | {n[False]} | {', '.join(sorted(tanpa_teks[c]))[:120] or '—'} |")
print("\n## Colour-only candidates (small filled element, no text, no accessible name)\n")
for c, p in sorted(hanya.items()): print(f"- `{c[:70]}` on {len(p)} page(s): {', '.join(sorted(p))[:160]}")
if not hanya: print("- none")
print("\n## Accessibility trees (per page, summed over languages and widths where saved)\n\n| page | empty `list` nodes | unnamed region/navigation/complementary |\n|---|---|---|")
for p in sorted(set(kosong_list) | set(regio_tanpa_nama)): print(f"| {p} | {kosong_list[p]} | {regio_tanpa_nama[p]} |")
print(f"\n{len(arbo)} trees scanned; empty lists found: {sum(kosong_list.values())}; unnamed region/navigation/complementary found: {sum(regio_tanpa_nama.values())}.")
