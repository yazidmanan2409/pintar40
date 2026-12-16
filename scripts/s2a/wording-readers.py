#!/usr/bin/env python3
"""S1 step 0: which selftest, audit and script lines read Studio wording (case-insensitive, both languages).
Keys: every copy-table key beginning studio. or galat.ai_ (the Studio-facing sets). For each key the ID and EN text is taken from
src/lib/hle.ts; a text is searched in selftest/, audit/ and scripts/ as its first 28 characters up to the first {placeholder}
(a text is searched only when its head is at least 14 characters and holds a space (shorter or single-word heads match function and table names)) and also the key name itself. Prints file:line:key per hit.
Run from the repository root: python3 scripts/s1/wording-readers.py > out.txt"""
import re, os, sys
root = os.getcwd()
PREF = "|".join(re.escape(x) for x in (sys.argv[1:] or ["config.", "pindah.", "galat.transfer", "kenaikan."]))
hle = open('src/lib/hle.ts', encoding='utf8').read()
ent = re.findall(r'^  "((?:' + PREF + r')[a-z_0-9.]+)": \{ default: "((?:[^"\\]|\\.)*)", en: "((?:[^"\\]|\\.)*)"', hle, re.M)
needles = []
for k, idt, en in ent:
    needles.append((k, k))
    for t in (idt, en):
        t = t.replace('\\"', '"').replace("\\n", " ")
        head = re.split(r'\{', t)[0].strip()[:28].strip()
        if len(head) >= 14 and " " in head:
            needles.append((k, head))
files = []
for d in ('selftest', 'audit', 'scripts'):
    for dp, dn, fn in os.walk(d):
        if '/node_modules' in dp or dp.startswith('scripts/s1') or dp.startswith('scripts/s2a'): continue
        for f in fn:
            if f.endswith(('.ts', '.mjs', '.js', '.py', '.sql', '.json')) and f not in ('manifest.json',):
                files.append(os.path.join(dp, f))
hits = {}
for f in sorted(files):
    try: lines = open(f, encoding='utf8', errors='ignore').read().split('\n')
    except Exception: continue
    low = [l.lower() for l in lines]
    for k, n in needles:
        nl = n.lower()
        for i, l in enumerate(low):
            if nl in l:
                hits.setdefault(f, []).append((i + 1, k))
print(f"# keys searched: {len(ent)}; needles: {len(needles)}; files scanned: {len(files)}")
for f in sorted(hits, key=lambda x: -len(set(hits[x]))):
    hs = sorted(set(hits[f]))
    print(f"{f}\t{len(hs)} hit(s)\t" + "; ".join(f"{ln}:{k}" for ln, k in hs[:12]) + (" …" if len(hs) > 12 else ""))
