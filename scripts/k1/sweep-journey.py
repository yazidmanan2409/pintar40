#!/usr/bin/env python3
"""K1 sweep: which lines of audit/ read a string K1 changes for an SD learner (Sharon's mechanical form, 16 Dec).
Usage: python3 -I scripts/k1/sweep-journey.py <hle.ts> <ark1-harapan.json> <audit dir>
For each key of the harapan (the 58 SD keys), every run of three or more words of the key's NEUTRAL text (the table's `default`),
lower-cased, placeholders {…} cut, is searched case-insensitively in every .js/.mjs/.cjs/.ts/.json/.md file under the audit directory
(comments included). Runs the SD text keeps are NOT dropped (a kept run can still break a case-sensitive regex). One line per hit:
file:line <- key «run» (+n more runs on the same line) | the line. Reading each hit (is it an SD learner step?) is the human's part.
Inputs: the harapan is lane-daisy-k1-prep docs/coordination/ux/completion-4.1/alat/ark1-harapan.json (dbdd747e); hle.ts and audit/ from the tree under test."""
import json, re, sys, glob, os
hle, harapan, audit = sys.argv[1], sys.argv[2], sys.argv[3]
h = json.load(open(harapan, encoding="utf-8"))
t = open(hle, encoding="utf-8").read()
S = r'"((?:[^"\\]|\\.)*)"'
files = sorted(f for f in glob.glob(os.path.join(audit, "**", "*"), recursive=True) if re.search(r"\.(mjs|js|ts|cjs|json|md)$", f))
src = {f: open(f, encoding="utf-8", errors="ignore").read().split("\n") for f in files}
low = {f: [l.lower() for l in ls] for f, ls in src.items()}
hits = {}
for k in h["kunci"]:
    m = re.search(r'^  "' + re.escape(k) + r'": \{\s*default: ' + S, t, re.M)
    if not m:
        print(f"NO-NEUTRAL-ROW {k}"); continue
    base = re.sub(r"\{[^}]*\}", "|", m.group(1)).lower()
    words = [w for w in re.split(r"\s+", base) if w]
    for n in range(len(words) - 2):
        win = " ".join(words[n:n + 3]).strip(".,|:;")
        if "|" in win or len(win) < 10: continue
        for f, ls in low.items():
            for i, l in enumerate(ls):
                if win in l: hits.setdefault((f, i + 1), set()).add((k, win))
print(f"{len(h['kunci'])} keys, {len(files)} files, {len(hits)} lines hit")
for (f, i), v in sorted(hits.items()):
    k, w = sorted(v)[0]
    print(f"{os.path.relpath(f, audit)}:{i} <- {k} «{w}»" + (f" (+{len(v) - 1})" if len(v) > 1 else "") + " | " + src[f][i - 1].strip()[:110])
